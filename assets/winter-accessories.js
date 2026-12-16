if (!customElements.get('winter-accessories')) {
  customElements.define('winter-accessories', class extends HTMLElement {
    connectedCallback() {
      this.viewport = this.querySelector('[data-viewport]');
      this.slides = [...this.querySelectorAll('.swiper-slide')];
      this.prev = this.querySelector('[data-prev]');
      this.next = this.querySelector('[data-next]');
      this.dots = this.querySelector('[data-dots]');
      this.mobile = window.matchMedia('(max-width: 767px)');
      this.tablet = window.matchMedia('(max-width: 1199px)');
      this.controller = new AbortController();
      const { signal } = this.controller;

      const sync = () => this.sync();
      this.mobile.addEventListener('change', sync, { signal });
      this.tablet.addEventListener('change', sync, { signal });
      window.addEventListener('load', sync, { once: true, signal });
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
      if (!window.Swiper || !this.slides.length) return;
      const mobile = this.mobile.matches;
      const visible = mobile ? 2 : this.tablet.matches ? 3 : 4;
      const group = mobile && this.slides.length !== 3 ? 2 : 1;
      const loop = this.slides.length >= visible + group;
      const mode = `${visible}-${group}-${loop}`;
      if (this.mode === mode && this.slider) return;
      this.slider?.destroy(true, true);
      this.mode = mode;
      this.group = group;

      if (this.prev) this.prev.hidden = mobile || this.slides.length <= visible;
      if (this.next) this.next.hidden = mobile || this.slides.length <= visible;
      this.renderDots(mobile ? Math.ceil(this.slides.length / group) : 0);

      this.slider = new window.Swiper(this.viewport, {
        slidesPerView: visible,
        slidesPerGroup: group,
        spaceBetween: mobile ? 4 : 10,
        loop,
        speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
        on: { slideChange: () => this.updateDots() }
      });
      this.updateDots();
    }

    renderDots(count) {
      if (!this.dots) return;
      this.dots.replaceChildren();
      if (count < 2) return;
      for (let index = 0; index < count; index += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'winter-accessories__dot';
        dot.dataset.page = String(index);
        dot.setAttribute('aria-label', `Product page ${index + 1}`);
        dot.setAttribute('aria-current', String(index === 0));
        this.dots.append(dot);
      }
    }

    updateDots() {
      if (!this.slider || !this.dots) return;
      const page = Math.floor(this.slider.realIndex / this.group);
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
