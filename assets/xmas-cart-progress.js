if (!customElements.get('xmas-cart-progress')) {
  customElements.define('xmas-cart-progress', class extends HTMLElement {
    connectedCallback() {
      if (this.controller) return;
      this.controller = new AbortController();
      const { signal } = this.controller;
      this.version = 0;

      const snapshot = this.closest('#popup-cart')?.querySelector('[data-cart-snapshot]');
      if (snapshot) {
        try {
          const cart = JSON.parse(snapshot.textContent);
          if (Number.isFinite(cart.total_price)) this.render(cart);
        } catch (error) {
          // The cart:updated event and the refresh below can still recover.
        }
      }

      document.addEventListener('cart:updated', (event) => {
        if (!event.detail || !Number.isFinite(event.detail.total_price)) return;
        // A confirmed cart event wins over any older refresh still in flight.
        ++this.version;
        this.render(event.detail);
      }, { signal });
      window.addEventListener('pageshow', (event) => { if (event.persisted) this.refresh(); }, { signal });
      window.addEventListener('focus', () => this.refresh(), { signal });
      this.refresh();
    }

    async refresh() {
      const version = ++this.version;
      try {
        const root = (window.Shopify?.routes?.root || '/').replace(/\/?$/, '/');
        const response = await fetch(`${root}cart.js`, { credentials: 'same-origin', cache: 'no-store', signal: this.controller.signal });
        if (!response.ok) return;
        const cart = await response.json();
        if (version === this.version && this.isConnected && Number.isFinite(cart.total_price)) this.render(cart);
      } catch (error) {
        // Retain the last confirmed cart if a refresh fails or the section unloads.
      }
    }

    calculate(cart) {
      const total = Math.max(0, Math.round(Number(cart.total_price) || 0));
      // Keep in sync with the Shopify discount title that grants the extra $30.
      const discountTitle = 'extra $30 off $300+';
      const matches = application => String(application?.title || '').trim().toLowerCase() === discountTitle;
      let discount = 0;
      (cart.cart_level_discount_applications || []).forEach(application => {
        if (matches(application)) discount += Math.max(0, Math.round(Number(application.total_allocated_amount) || 0));
      });
      // Line-level allocations exclude cart-level discounts, avoiding double counting.
      (cart.items || []).forEach(item => {
        (item.line_level_discount_allocations || []).forEach(allocation => {
          if (matches(allocation.discount_application)) discount += Math.max(0, Math.round(Number(allocation.amount) || 0));
        });
      });
      const subtotal = total + discount;
      const empty = Number(cart.item_count) === 0 || (Array.isArray(cart.items) && cart.items.length === 0);
      return {
        total,
        subtotal,
        remaining: Math.max(0, 30000 - subtotal),
        percent: Math.min(100, (subtotal / 30000) * 100),
        state: empty ? 'empty' : subtotal >= 30000 ? 'unlocked' : 'partial'
      };
    }

    render(cart) {
      const result = this.calculate(cart);
      const currency = cart.currency || 'USD';
      const money = cents => new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(cents / 100);

      this.dataset.state = result.state;
      this.querySelectorAll('[data-state-content]').forEach(element => {
        element.hidden = element.dataset.stateContent !== result.state;
      });

      const remaining = this.querySelector('[data-remaining]');
      if (remaining) remaining.textContent = money(result.remaining);
      const percent = this.querySelector('[data-percent]');
      if (percent) percent.textContent = String(Math.min(99, Math.floor(result.percent)));
      const fill = this.querySelector('[data-fill]');
      if (fill) fill.style.width = `${result.percent}%`;

      const progress = this.querySelector('[role="progressbar"]');
      if (progress) {
        progress.setAttribute('aria-valuenow', String(Math.round(result.percent)));
        progress.setAttribute('aria-valuetext', `${money(result.subtotal)} in cart; $300 target`);
      }
    }

    disconnectedCallback() {
      ++this.version;
      this.controller?.abort();
      this.controller = null;
    }
  });
}
