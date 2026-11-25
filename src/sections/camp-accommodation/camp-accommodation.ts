import Swiper from 'swiper';

const slider = document.querySelector<HTMLElement>('[data-camp-accommodation-slider]');
const wrapper = slider?.querySelector<HTMLElement>('.swiper-wrapper');

if (slider && wrapper) {
  const slides = Array.from(wrapper.children);
  const mobile = window.matchMedia('(max-width: 600px)');
  const loop = slides.length > 1;
  let swiper: Swiper | undefined;

  const syncSlider = () => {
    if (mobile.matches && !swiper) {
      // Swiper needs extra slides to keep both neighbors visible at the loop boundary.
      while (loop && wrapper.children.length < 5) {
        slides.forEach((slide) => {
          const copy = slide.cloneNode(true) as HTMLElement;
          const button = copy.querySelector('button');
          if (button) button.tabIndex = -1;
          wrapper.append(copy);
        });
      }

      swiper = new Swiper(slider, {
        slidesPerView: 'auto',
        spaceBetween: 10,
        centeredSlides: true,
        initialSlide: loop ? 1 : 0,
        loop,
      });
    } else if (!mobile.matches && swiper) {
      swiper.destroy(true, true);
      swiper = undefined;
      wrapper.replaceChildren(...slides);
    }
  };

  syncSlider();
  mobile.addEventListener('change', syncSlider);
}
