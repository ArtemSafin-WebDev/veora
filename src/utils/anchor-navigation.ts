export const anchorNavigationEvent = 'veora:anchor-navigation';

function findAnchorTarget(hash: string) {
  let name = hash.slice(1);
  try {
    name = decodeURIComponent(name);
  } catch {
    // A literal percent sign can be part of an element ID.
  }

  return document.getElementById(name)
    ?? Array.from(document.getElementsByName(name)).find((element) => element instanceof HTMLAnchorElement);
}

export function initAnchorNavigation() {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;

    const link = event.target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement) || !link.hash || link.hash.startsWith('#/') || link.hash.includes(':~:')) return;

    const { origin, pathname, search, hash } = window.location;
    if (link.origin !== origin || link.pathname !== pathname || link.search !== search) return;

    const linkTarget = link.target || document.querySelector<HTMLBaseElement>('base[target]')?.target;
    if (linkTarget && linkTarget.toLowerCase() !== '_self') return;

    const destination = findAnchorTarget(link.hash);
    if (!destination?.getClientRects().length) return;

    // Bitrix assumes offsetTop is relative to the document and reloads on popstate.
    event.stopImmediatePropagation();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download')) return;

    event.preventDefault();
    link.dispatchEvent(new Event(anchorNavigationEvent, { bubbles: true }));
    if (hash !== link.hash) window.history.pushState(null, '', link.href);

    if (destination.tabIndex < 0 && !destination.hasAttribute('tabindex')) {
      destination.tabIndex = -1;
      destination.addEventListener('blur', () => destination.removeAttribute('tabindex'), { once: true });
    }
    destination.focus({ preventScroll: true });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // An instant jump lets scroll anchoring compensate for layout shifts during loading.
    const animate = document.readyState === 'complete' && !reduceMotion;
    destination.scrollIntoView({ behavior: animate ? 'smooth' : 'instant' });
  }, { capture: true });
}
