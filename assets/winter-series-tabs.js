if (!customElements.get('winter-series-tabs')) {
  customElements.define('winter-series-tabs', class extends HTMLElement {
    connectedCallback() {
      this.tabs = [...this.querySelectorAll('[role="tab"]')];
      this.panels = [...this.querySelectorAll('[role="tabpanel"]')];
      this.controller = new AbortController();
      const { signal } = this.controller;
      this.mobile = window.matchMedia('(max-width: 767px)');
      this.activeIndex = Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
      this.syncPanels();
      this.mobile.addEventListener('change', () => this.syncPanels(), { signal });

      this.addEventListener('click', (event) => {
        const tab = event.target.closest('[role="tab"]');
        const index = this.tabs.indexOf(tab);
        if (index !== -1) this.selectTab(index);
      }, { signal });

      this.addEventListener('keydown', (event) => {
        const index = this.tabs.indexOf(event.target);
        if (index === -1) return;
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % this.tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + this.tabs.length) % this.tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = this.tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        this.selectTab(next);
        this.tabs[next].focus();
      }, { signal });

      document.addEventListener('shopify:block:select', (event) => {
        if (!this.contains(event.target)) return;
        const index = this.tabs.findIndex(tab => tab.dataset.blockId === event.detail.blockId);
        if (index !== -1) this.selectTab(index);
      }, { signal });
    }

    selectTab(index) {
      this.activeIndex = index;
      this.tabs.forEach((tab, tabIndex) => {
        const selected = index === tabIndex;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      this.syncPanels();
    }

    syncPanels() {
      this.panels.forEach((panel, index) => {
        if (this.mobile.matches) {
          panel.hidden = false;
          panel.setAttribute('role', 'region');
          panel.removeAttribute('aria-labelledby');
          panel.setAttribute('aria-label', this.tabs[index].textContent.trim());
        } else {
          panel.hidden = index !== this.activeIndex;
          panel.setAttribute('role', 'tabpanel');
          panel.removeAttribute('aria-label');
          panel.setAttribute('aria-labelledby', this.tabs[index].id);
        }
      });
    }

    disconnectedCallback() {
      this.controller?.abort();
    }
  });
}
