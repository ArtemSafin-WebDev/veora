document.querySelectorAll<HTMLElement>('[data-infinite-gallery]').forEach((gallery) => {
  const track = gallery.querySelector<HTMLElement>('[data-infinite-gallery-track]');
  const group = gallery.querySelector<HTMLElement>('[data-infinite-gallery-group]');
  if (!track || !group) return;

  const mobile = window.matchMedia('(max-width: 600px)');
  const desktopMarquee = gallery.hasAttribute('data-infinite-gallery-desktop');
  const isScrollable = () => mobile.matches || desktopMarquee;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let cycle = 0;
  let frame = 0;
  let lastTime = 0;
  let pendingDistance = 0;
  let resumeAt = 0;
  let inView = false;
  let pointerId: number | null = null;
  let lastX = 0;
  let pointerDrag = false;
  let viewportWidth = 0;
  const copies: HTMLElement[] = [];

  const addCopies = () => {
    if (!cycle) return;
    // Keep enough repeats to fill the viewport past the wrap point on wide screens.
    const count = Math.ceil(gallery.clientWidth / cycle) + 1;
    while (copies.length < count) {
      const copy = group.cloneNode(true) as HTMLElement;
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('img').forEach((img) => { img.alt = ''; });
      track.append(copy);
      copies.push(copy);
    }
    while (copies.length > count) copies.pop()?.remove();
  };

  const wrap = () => {
    if (!cycle) return;
    // Keep the viewport in the middle copy, preserving the exact visible position.
    if (gallery.scrollLeft < cycle || gallery.scrollLeft >= cycle * 2) {
      gallery.scrollLeft = cycle + ((gallery.scrollLeft % cycle) + cycle) % cycle;
    }
  };

  const tick = (time: number) => {
    if (lastTime && inView && !document.hidden && !reducedMotion.matches && pointerId === null && time > resumeAt) {
      // Browsers may round scrollLeft to whole pixels. Accumulate subpixel travel
      // so the slow marquee keeps moving at high refresh rates as well.
      pendingDistance += Math.min(time - lastTime, 64) * .028;
      const distance = Math.floor(pendingDistance);
      if (distance) {
        gallery.scrollLeft += distance;
        pendingDistance -= distance;
        wrap();
      }
    }
    lastTime = time;
    frame = requestAnimationFrame(tick);
  };

  const sync = () => {
    cancelAnimationFrame(frame);
    copies.forEach((copy) => copy.remove());
    copies.length = 0;
    cycle = 0;
    lastTime = 0;
    pendingDistance = 0;
    pointerId = null;
    pointerDrag = false;
    gallery.classList.remove('infinite-gallery--dragging');
    viewportWidth = gallery.clientWidth;
    if (!isScrollable()) {
      gallery.scrollLeft = 0;
      gallery.removeAttribute('tabindex');
      return;
    }
    gallery.tabIndex = 0;
    cycle = group.getBoundingClientRect().width;
    addCopies();
    if (mobile.matches) {
      const visible = Array.from(group.children)
        .map((slide) => slide.getBoundingClientRect())
        .filter((rect) => rect.width)
        .sort((first, second) => first.left - second.left);
      const second = visible[1] ?? visible[0];
      gallery.scrollLeft = second ? cycle + second.left - group.getBoundingClientRect().left - (viewportWidth - second.width) / 2 : cycle;
    } else {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const start = parseFloat(getComputedStyle(gallery).getPropertyValue('--infinite-gallery-desktop-start'));
      gallery.scrollLeft = cycle + (start || 0) * rem;
    }
    wrap();
    frame = requestAnimationFrame(tick);
  };

  gallery.addEventListener('pointerdown', (event) => {
    if (!isScrollable() || !event.isPrimary || event.button !== 0) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    pointerDrag = desktopMarquee || event.pointerType === 'mouse';
    if (pointerDrag) {
      gallery.setPointerCapture(event.pointerId);
      gallery.classList.add('infinite-gallery--dragging');
      if (event.pointerType === 'mouse') event.preventDefault();
    }
  });
  gallery.addEventListener('pointermove', (event) => {
    if (pointerId !== event.pointerId || !pointerDrag) return;
    gallery.scrollLeft += lastX - event.clientX;
    lastX = event.clientX;
    wrap();
  });
  const release = (event: PointerEvent) => {
    if (pointerId !== event.pointerId) return;
    pointerId = null;
    pointerDrag = false;
    resumeAt = performance.now() + 1400;
    gallery.classList.remove('infinite-gallery--dragging');
  };
  gallery.addEventListener('pointerup', release);
  gallery.addEventListener('pointercancel', release);
  gallery.addEventListener('lostpointercapture', release);
  gallery.addEventListener('scroll', wrap, { passive: true });
  gallery.addEventListener('wheel', () => { resumeAt = performance.now() + 1400; }, { passive: true });
  gallery.addEventListener('keydown', (event) => {
    if (!isScrollable() || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    gallery.scrollLeft += (group.getBoundingClientRect().width / group.children.length) * (event.key === 'ArrowLeft' ? -1 : 1);
    resumeAt = performance.now() + 1400;
    wrap();
  });
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(gallery);
  new ResizeObserver(() => {
    if (!cycle || gallery.clientWidth === viewportWidth) return;
    viewportWidth = gallery.clientWidth;
    const progress = gallery.scrollLeft / cycle;
    cycle = group.getBoundingClientRect().width;
    addCopies();
    gallery.scrollLeft = progress * cycle;
    wrap();
  }).observe(gallery);
  mobile.addEventListener('change', sync);
  sync();
});
