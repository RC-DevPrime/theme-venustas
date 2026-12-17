if (!customElements.get('winter-apres-ski')) {
  customElements.define('winter-apres-ski', class extends HTMLElement {
    connectedCallback() {
      this.viewport = this.querySelector('[data-viewport]');
      this.slides = [...this.querySelectorAll('.winter-apres__slide')];
      this.prev = this.querySelector('[data-prev]');
      this.next = this.querySelector('[data-next]');
      this.dots = [...this.querySelectorAll('[data-page]')];
      this.mobile = window.matchMedia('(max-width: 767px)');
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.mobile.addEventListener('change', () => this.sync(), { signal });
      window.addEventListener('load', () => this.sync(), { once: true, signal });
      this.prev?.addEventListener('click', () => this.slider?.slidePrev(), { signal });
      this.next?.addEventListener('click', () => this.slider?.slideNext(), { signal });
      this.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-page]');
        if (dot && this.slider) this.slider.slideTo(Number(dot.dataset.page) * 2);
      }, { signal });
      this.sync();
    }

    sync() {
      const mobile = this.mobile.matches;
      const shouldSlide = this.slides.length > 3 || (mobile && this.slides.length === 3);
      if (!shouldSlide) {
        this.slider?.destroy(true, true);
        this.slider = null;
        if (this.prev) this.prev.hidden = true;
        if (this.next) this.next.hidden = true;
        return;
      }
      if (!window.Swiper || (this.slider && this.sliderMobile === mobile)) return;
      this.slider?.destroy(true, true);
      this.sliderMobile = mobile;
      this.slider = new window.Swiper(this.viewport, {
        slidesPerView: mobile ? 2 : 3,
        slidesPerGroup: this.slides.length === 3 ? 2 : 1,
        spaceBetween: mobile ? 4 : 10,
        loop: this.slides.length > 3,
        speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        on: { slideChange: () => this.updateDots() }
      });
      if (this.prev) this.prev.hidden = false;
      if (this.next) this.next.hidden = false;
      this.updateDots();
    }

    updateDots() {
      const page = this.slider?.snapIndex || 0;
      this.dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === page)));
    }

    disconnectedCallback() {
      this.controller?.abort();
      this.slider?.destroy(true, true);
      this.slider = null;
    }
  });
}
