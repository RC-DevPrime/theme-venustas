if (!customElements.get('winter-apres-ski')) {
  customElements.define('winter-apres-ski', class extends HTMLElement {
    connectedCallback() {
      this.viewport = this.querySelector('[data-viewport]');
      this.dots = [...this.querySelectorAll('[data-page]')];
      this.mobile = window.matchMedia('(max-width: 767px)');
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.mobile.addEventListener('change', () => this.sync(), { signal });
      window.addEventListener('load', () => this.sync(), { once: true, signal });
      this.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-page]');
        if (dot && this.slider) this.slider.slideTo(Number(dot.dataset.page) * 2);
      }, { signal });
      this.sync();
    }

    sync() {
      if (!this.mobile.matches) {
        this.slider?.destroy(true, true);
        this.slider = null;
        return;
      }
      if (this.slider || !window.Swiper || !this.viewport?.querySelector('.swiper-slide')) return;
      this.slider = new window.Swiper(this.viewport, {
        slidesPerView: 2,
        slidesPerGroup: 2,
        spaceBetween: 4,
        speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        on: { slideChange: () => this.updateDots() }
      });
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
