if (!customElements.get('winter-apres-ski')) {
  customElements.define('winter-apres-ski', class extends HTMLElement {
    connectedCallback() {
      this.viewport = this.querySelector('[data-viewport]');
      this.slides = [...this.querySelectorAll('.winter-apres__slide')];
      this.prev = this.querySelector('[data-prev]');
      this.next = this.querySelector('[data-next]');
      this.dots = this.querySelector('[data-dots]');
      this.mobile = window.matchMedia('(max-width: 767px)');
      this.controller = new AbortController();
      const { signal } = this.controller;

      this.mobile.addEventListener('change', () => this.sync(), { signal });
      window.addEventListener('load', () => this.sync(), { once: true, signal });
      this.prev?.addEventListener('click', () => this.slider?.slidePrev(), { signal });
      this.next?.addEventListener('click', () => this.slider?.slideNext(), { signal });
      this.dots?.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-page]');
        if (!dot || !this.slider) return;
        const index = Number(dot.dataset.page) * this.group;
        if (this.slider.params.loop) this.slider.slideToLoop(index);
        else this.slider.slideTo(index);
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
        this.renderDots(0);
        return;
      }
      if (!window.Swiper || (this.slider && this.sliderMobile === mobile)) return;
      this.slider?.destroy(true, true);
      this.sliderMobile = mobile;
      this.group = mobile && this.slides.length === 3 ? 2 : 1;
      this.slider = new window.Swiper(this.viewport, {
        slidesPerView: mobile ? 2 : 'auto',
        slidesPerGroup: this.group,
        spaceBetween: mobile ? 4 : 10,
        loop: this.slides.length > 3,
        speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        on: { slideChange: () => this.updateDots() }
      });
      if (this.prev) this.prev.hidden = mobile;
      if (this.next) this.next.hidden = mobile;
      this.renderDots(mobile ? Math.ceil(this.slides.length / this.group) : 0);
      this.updateDots();
    }

    renderDots(count) {
      if (!this.dots) return;
      this.dots.replaceChildren();
      if (count < 2) return;
      for (let index = 0; index < count; index += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'winter-apres__dot';
        dot.dataset.page = String(index);
        dot.setAttribute('aria-label', `Product page ${index + 1}`);
        dot.setAttribute('aria-current', String(index === 0));
        this.dots.append(dot);
      }
    }

    updateDots() {
      if (!this.slider || !this.dots) return;
      const page = this.slider.params.loop ? Math.floor(this.slider.realIndex / this.group) : this.slider.snapIndex;
      this.dots.querySelectorAll('[data-page]').forEach((dot, index) => {
        dot.setAttribute('aria-current', String(index === page));
      });
    }

    disconnectedCallback() {
      this.controller?.abort();
      this.slider?.destroy(true, true);
      this.slider = null;
    }
  });
}
