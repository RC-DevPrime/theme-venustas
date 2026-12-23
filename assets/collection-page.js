/*
 * Collection page controller: category tabs, filter panel, price brackets and
 * partial section refresh. The URL is the single source of truth; every local
 * update rebuilds it and requests the main-collection section.
 */
(() => {
  'use strict';

  const MOBILE_QUERY = '(max-width: 899px)';
  const PAGE_SELECTOR = '[data-collection-page]';
  const SECTION_PARAM = 'section_id';

  const getPage = () => document.querySelector(PAGE_SELECTOR);
  const mobileMedia = window.matchMedia(MOBILE_QUERY);
  const isMobile = () => mobileMedia.matches;

  let activeController = null;
  let activeRequestId = 0;
  let resizeFrame = 0;
  let filterScrollbarTimer = 0;
  let filterScrollbarSuppressUntil = 0;

  function buildUrl(updater) {
    const url = new URL(window.location.href);
    updater(url);
    return url;
  }

  function removeFilterParams(url) {
    for (const key of Array.from(url.searchParams.keys())) {
      if (key.indexOf('filter.') === 0) url.searchParams.delete(key);
    }
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(value);
    return String(value).replace(/(["\\])/g, '\\$1');
  }

  /* ---------------------------------------------------------------------
   * Requests + DOM swap
   * ------------------------------------------------------------------ */

  async function fetchDocument(url, controller) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Collection request failed');
    const html = await response.text();
    return new DOMParser().parseFromString(html, 'text/html');
  }

  async function requestDocument(url, controller, page) {
    const sectionId = page.getAttribute('data-section-id') || '';
    if (sectionId) {
      const sectionUrl = new URL(url);
      sectionUrl.searchParams.set(SECTION_PARAM, sectionId);
      try {
        const sectionDoc = await fetchDocument(sectionUrl.toString(), controller);
        if (sectionDoc.querySelector('[data-collection-results]')) return sectionDoc;
      } catch (error) {
        if (error && error.name === 'AbortError') throw error;
      }
    }

    const pageUrl = new URL(url);
    pageUrl.searchParams.delete(SECTION_PARAM);
    const pageDoc = await fetchDocument(pageUrl.toString(), controller);
    return pageDoc.querySelector('[data-collection-results]') ? pageDoc : null;
  }

  function syncOpenGroups(panel, openGroups) {
    const open = new Set(openGroups || []);
    panel.querySelectorAll('.accordion-collapse').forEach((collapse) => {
      const shouldOpen = open.has(collapse.id);
      collapse.classList.toggle('show', shouldOpen);
      const button = panel.querySelector(`[data-bs-target="#${cssEscape(collapse.id)}"]`);
      if (!button) return;
      button.classList.toggle('collapsed', !shouldOpen);
      button.setAttribute('aria-expanded', String(shouldOpen));
    });
  }

  function swapDocument(page, doc) {
    const currentResults = page.querySelector('[data-collection-results]');
    const nextResults = doc.querySelector('[data-collection-results]');
    if (currentResults && nextResults) currentResults.innerHTML = nextResults.innerHTML;

    const currentPanel = page.querySelector('[data-collection-filters]');
    const nextPanel = doc.querySelector('[data-collection-filters]');
    if (currentPanel && nextPanel) {
      currentPanel.innerHTML = nextPanel.innerHTML;
      expandFilterGroups(page);
      bindFilterScrollbar(page);
    }

    const currentTabs = page.querySelector('[data-collection-tabs]');
    const nextTabs = doc.querySelector('[data-collection-tabs]');
    if (currentTabs && nextTabs) {
      currentTabs.innerHTML = nextTabs.innerHTML;
      currentTabs.hidden = nextTabs.hidden;
    } else if (currentTabs && !nextTabs) {
      currentTabs.hidden = true;
    }
  }

  function revealCategoryTab(tab) {
    const tabs = tab.closest('[data-collection-tabs]');
    if (!tabs || tabs.scrollWidth <= tabs.clientWidth) return;
    const left = tabs.scrollLeft + tab.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
    tabs.scrollTo({
      left: Math.max(0, Math.min(left, tabs.scrollWidth - tabs.clientWidth)),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  function restoreFocus(page, focusId, focusTabType) {
    if (focusTabType !== undefined && focusTabType !== null) {
      const target = Array.from(page.querySelectorAll('[data-collection-tab]'))
        .find((tab) => (tab.getAttribute('data-product-type') || '') === focusTabType);
      if (target) {
        target.focus({ preventScroll: true });
        revealCategoryTab(target);
        return;
      }
    }
    if (!focusId) return;
    const target = page.querySelector(`#${cssEscape(focusId)}`);
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
  }

  function restoreFilterViewport(page, fallbackScrollTop, anchorId, anchorOffset) {
    const content = page ? page.querySelector('.collection-filter-panel__content') : null;
    if (!content) return;

    if (anchorId && anchorOffset !== null) {
      const anchor = content.querySelector(`#${cssEscape(anchorId)}`);
      if (anchor) {
        const currentOffset = anchor.getBoundingClientRect().top - content.getBoundingClientRect().top;
        content.scrollTop += currentOffset - anchorOffset;
        return;
      }
    }

    if (fallbackScrollTop > 0) content.scrollTop = fallbackScrollTop;
  }

  function applyUrl(url, options) {
    const settings = options || {};
    const page = getPage();
    if (!page) {
      window.location.assign(url.toString());
      return;
    }

    if (activeController) activeController.abort();
    const controller = new AbortController();
    activeController = controller;
    const requestId = ++activeRequestId;
    const focusId = settings.focusId
      || (document.activeElement && document.activeElement.id)
      || '';
    const panelContent = page.querySelector('.collection-filter-panel__content');
    const panelScrollTop = panelContent ? panelContent.scrollTop : 0;
    const anchor = focusId ? document.getElementById(focusId) : null;
    const anchorOffset = anchor && panelContent
      ? anchor.getBoundingClientRect().top - panelContent.getBoundingClientRect().top
      : null;

    page.setAttribute('aria-busy', 'true');
    page.classList.add('is-loading');

    requestDocument(url.toString(), controller, page)
      .then((doc) => {
        if (requestId !== activeRequestId) return;
        if (!doc) {
          window.location.assign(url.toString());
          return;
        }

        filterScrollbarSuppressUntil = Date.now() + 400;
        swapDocument(page, doc);
        restoreFilterViewport(page, panelScrollTop, focusId, anchorOffset);
        restoreFocus(page, focusId, settings.focusTabType);
        restoreFilterViewport(page, panelScrollTop, focusId, anchorOffset);

        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', url.pathname + url.search);
        }
        if (window.applySwatchFallbacks) {
          window.applySwatchFallbacks(page.querySelector('[data-collection-results]') || page);
        }
        document.dispatchEvent(new CustomEvent('filters:refreshed'));
        document.dispatchEvent(new CustomEvent('swym:collections-loaded'));

        window.requestAnimationFrame(() => {
          restoreFilterViewport(page, panelScrollTop, focusId, anchorOffset);
        });
      })
      .catch((error) => {
        if (!error || error.name === 'AbortError') return;
        if (requestId !== activeRequestId) return;
        window.location.assign(url.toString());
      })
      .finally(() => {
        if (requestId !== activeRequestId) return;
        activeController = null;
        page.removeAttribute('aria-busy');
        page.classList.remove('is-loading');
      });
  }

  /* ---------------------------------------------------------------------
   * Filter state helpers
   * ------------------------------------------------------------------ */

  function syncPriceBuckets(input) {
    const priceFilter = input.closest('[data-price-filter]');
    if (!priceFilter) return;

    const buckets = Array.from(priceFilter.querySelectorAll('[data-price-bucket]'));
    if (input.checked) {
      buckets.forEach((bucket) => {
        if (bucket !== input) bucket.checked = false;
      });
    }

    const selected = buckets.find((bucket) => bucket.checked);
    const gte = priceFilter.querySelector('[data-price-gte]');
    const lte = priceFilter.querySelector('[data-price-lte]');
    if (!gte || !lte) return;

    if (!selected) {
      gte.disabled = true;
      gte.removeAttribute('value');
      lte.disabled = true;
      lte.removeAttribute('value');
      return;
    }

    gte.disabled = false;
    gte.value = selected.getAttribute('data-price-min') || '';
    const max = selected.getAttribute('data-price-max');
    if (max) {
      lte.disabled = false;
      lte.value = max;
    } else {
      lte.disabled = true;
      lte.removeAttribute('value');
    }
  }

  function applyFormFilters(page, focusId) {
    const form = page.querySelector('[data-filter-form]');
    if (!form) return;

    const url = buildUrl((nextUrl) => {
      removeFilterParams(nextUrl);
      nextUrl.searchParams.delete('page');
      new FormData(form).forEach((value, name) => {
        if (typeof value === 'string' && name.indexOf('filter.') === 0) {
          nextUrl.searchParams.append(name, value);
        }
      });
    });

    applyUrl(url, focusId ? { focusId } : undefined);
  }

  /* ---------------------------------------------------------------------
   * Panel / drawer
   * ------------------------------------------------------------------ */

  function expandFilterGroups(page) {
    const panel = page.querySelector('[data-collection-filters]');
    if (!panel) return;
    const groupIds = Array.from(panel.querySelectorAll('.accordion-collapse'), (group) => group.id);
    syncOpenGroups(panel, groupIds);
  }

  function setDesktopPanel(page, open) {
    if (open) {
      expandFilterGroups(page);
      bindFilterScrollbar(page);
    }
    page.classList.toggle('is-filter-open', open);
    updatePanelOffset(page);
    const toggle = page.querySelector('[data-filter-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
  }

  function setDrawer(page, open, restoreFocus) {
    if (open) {
      expandFilterGroups(page);
      bindFilterScrollbar(page);
    }
    page.classList.toggle('is-drawer-open', open);
    document.body.classList.toggle('collection-filters-locked', open);
    const toggle = page.querySelector('[data-filter-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', String(open));

    if (open) {
      const close = page.querySelector('.collection-filter-panel__close');
      if (close) close.focus({ preventScroll: true });
    } else if (restoreFocus && toggle) {
      toggle.focus({ preventScroll: true });
    }
  }

  function updatePanelOffset(page) {
    if (!page) return;
    const header = document.querySelector('.shopify-section-group-header-group .header-new');
    const height = header ? header.getBoundingClientRect().height : 0;
    const stickyTop = Math.round(height + 24);
    page.style.setProperty('--collection-panel-top', `${stickyTop}px`);
    const panel = page.querySelector('[data-collection-filters]');
    if (!isMobile() && panel && page.classList.contains('is-filter-open')) {
      const panelTop = Math.max(stickyTop, panel.getBoundingClientRect().top);
      page.style.setProperty('--collection-panel-height', `${Math.max(0, window.innerHeight - panelTop - 24)}px`);
    }

    const section = page.closest('.shopify-section');
    const moduleSelector = '.collection-shop-more, .collection-gear-comparison, .collection-editorial-description, .heating-prelaunch-faq';
    let lastModule = null;
    for (let sibling = section && section.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
      if (sibling.querySelector(moduleSelector)) lastModule = sibling;
    }
    const extend = !isMobile() && page.classList.contains('is-filter-open') && panel && lastModule &&
      page.getBoundingClientRect().bottom <= stickyTop + panel.offsetHeight;
    page.classList.toggle('is-extended-sticky', Boolean(extend));
    if (extend) {
      const body = page.querySelector('.collection-page__body');
      if (!body) return;
      page.style.setProperty('--collection-extended-left', `${body.getBoundingClientRect().left}px`);
      page.style.setProperty('--collection-extended-top', `${Math.min(stickyTop, lastModule.getBoundingClientRect().bottom - panel.offsetHeight)}px`);
    }
  }

  function bindFilterScrollbar(page) {
    const content = page ? page.querySelector('.collection-filter-panel__content') : null;
    if (!content || content.dataset.scrollbarBound === 'true') return;
    content.dataset.scrollbarBound = 'true';
    content.addEventListener('scroll', () => {
      if (Date.now() < filterScrollbarSuppressUntil) return;
      content.classList.add('is-scrolling');
      clearTimeout(filterScrollbarTimer);
      filterScrollbarTimer = window.setTimeout(() => {
        content.classList.remove('is-scrolling');
      }, 800);
    }, { passive: true });
  }

  function closeSortMenu(page, restoreFocus) {
    if (!page) return;
    const control = page.querySelector('[data-sort-control]');
    if (!control) return;
    const trigger = control.querySelector('[data-sort-trigger]');
    const menu = control.querySelector('[data-sort-menu]');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) trigger.focus({ preventScroll: true });
    }
  }

  /* ---------------------------------------------------------------------
   * Events (delegated so partial swaps keep working)
   * ------------------------------------------------------------------ */

  document.addEventListener('change', (event) => {
    const target = event.target;
    if (!target || typeof target.matches !== 'function') return;
    const page = target.closest(PAGE_SELECTOR);
    if (!page) return;

    if (target.matches('[data-price-bucket]')) {
      syncPriceBuckets(target);
      applyFormFilters(page, target.id);
      return;
    }

    if (target.matches('[data-filter-form] input[type="checkbox"]')) {
      applyFormFilters(page, target.id);
      return;
    }

    if (target.matches('[data-sort-select]')) {
      const value = target.value;
      const url = buildUrl((nextUrl) => {
        if (value) nextUrl.searchParams.set('sort_by', value);
        else nextUrl.searchParams.delete('sort_by');
        nextUrl.searchParams.delete('page');
      });
      applyUrl(url);
    }
  });

  document.addEventListener('submit', (event) => {
    const target = event.target;
    if (!target || typeof target.matches !== 'function') return;
    if (!target.matches('[data-filter-form]')) return;
    event.preventDefault();
    const page = target.closest(PAGE_SELECTOR);
    if (page) applyFormFilters(page);
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    const page = target.closest(PAGE_SELECTOR);
    if (!page) return;

    const sortTrigger = target.closest('[data-sort-trigger]');
    if (sortTrigger) {
      event.preventDefault();
      const control = sortTrigger.closest('[data-sort-control]');
      const menu = control ? control.querySelector('[data-sort-menu]') : null;
      if (!menu) return;
      if (menu.hidden) {
        menu.hidden = false;
        sortTrigger.setAttribute('aria-expanded', 'true');
        const selected = menu.querySelector('[data-sort-option].is-selected')
          || menu.querySelector('[data-sort-option]');
        if (selected) selected.focus({ preventScroll: true });
      } else {
        closeSortMenu(page, true);
      }
      return;
    }

    const sortOption = target.closest('[data-sort-option]');
    if (sortOption) {
      event.preventDefault();
      const control = sortOption.closest('[data-sort-control]');
      const select = control ? control.querySelector('[data-sort-select]') : null;
      if (!control || !select) return;
      const value = sortOption.getAttribute('data-sort-option') || '';
      select.value = value;
      control.querySelectorAll('[data-sort-option]').forEach((option) => {
        const isSelected = option === sortOption;
        option.classList.toggle('is-selected', isSelected);
        option.setAttribute('aria-selected', String(isSelected));
      });
      const valueEl = control.querySelector('[data-sort-value]');
      if (valueEl) valueEl.textContent = (sortOption.textContent || '').trim();
      closeSortMenu(page, false);
      const trigger = control.querySelector('[data-sort-trigger]');
      if (trigger) trigger.focus({ preventScroll: true });
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    const toggle = target.closest('[data-filter-toggle]');
    if (toggle) {
      event.preventDefault();
      if (isMobile()) setDrawer(page, !page.classList.contains('is-drawer-open'), true);
      else setDesktopPanel(page, !page.classList.contains('is-filter-open'));
      return;
    }

    const close = target.closest('[data-filter-close]');
    if (close) {
      event.preventDefault();
      if (page.classList.contains('is-drawer-open')) setDrawer(page, false, true);
      else setDesktopPanel(page, false);
      return;
    }

    const tab = target.closest('[data-collection-tab]');
    if (tab) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      revealCategoryTab(tab);
      const type = tab.getAttribute('data-product-type') || '';
      const url = buildUrl((nextUrl) => {
        nextUrl.searchParams.delete('filter.p.product_type');
        if (type) nextUrl.searchParams.append('filter.p.product_type', type);
        nextUrl.searchParams.delete('page');
      });
      applyUrl(url, { focusTabType: type });
      return;
    }

    const chip = target.closest('[data-filter-chip]');
    if (chip) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = chip.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      applyUrl(new URL(href, window.location.origin));
      return;
    }

    const priceChip = target.closest('[data-price-chip]');
    if (priceChip) {
      event.preventDefault();
      const url = buildUrl((nextUrl) => {
        nextUrl.searchParams.delete('filter.v.price.gte');
        nextUrl.searchParams.delete('filter.v.price.lte');
        nextUrl.searchParams.delete('page');
      });
      applyUrl(url);
      return;
    }

    const clear = target.closest('[data-clear-filters]');
    if (clear) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = buildUrl((nextUrl) => {
        removeFilterParams(nextUrl);
        nextUrl.searchParams.delete('page');
      });
      applyUrl(url);
    }
  });

  document.addEventListener('click', (event) => {
    const page = getPage();
    if (!page) return;
    const target = event.target;
    if (target && typeof target.closest === 'function' && target.closest('[data-sort-control]')) return;
    closeSortMenu(page, false);
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return;

    if (event.key === 'ArrowDown' && target.closest('[data-sort-trigger]')) {
      event.preventDefault();
      target.closest('[data-sort-trigger]').click();
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const option = target.closest('[data-sort-option]');
      const menu = option ? option.closest('[data-sort-menu]') : null;
      if (!menu) return;
      const options = Array.from(menu.querySelectorAll('[data-sort-option]'));
      const index = options.indexOf(option);
      if (index === -1) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : options.length - 1;
      options[(index + step) % options.length].focus();
      return;
    }

    if (event.key !== 'Escape') return;
    const page = getPage();
    if (!page) return;
    const control = page.querySelector('[data-sort-control]');
    const menu = control ? control.querySelector('[data-sort-menu]') : null;
    if (menu && !menu.hidden) {
      closeSortMenu(page, true);
      return;
    }
    if (page.classList.contains('is-drawer-open')) setDrawer(page, false, true);
  });

  function onViewportChange() {
    const page = getPage();
    if (!page) return;

    if (isMobile()) {
      page.classList.remove('is-filter-open');
      const toggle = page.querySelector('[data-filter-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', String(page.classList.contains('is-drawer-open')));
    } else {
      page.classList.remove('is-drawer-open');
      document.body.classList.remove('collection-filters-locked');
      const toggle = page.querySelector('[data-filter-toggle]');
      if (toggle) {
        page.classList.add('is-filter-open');
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        page.classList.remove('is-filter-open');
      }
    }
    updatePanelOffset(page);
  }

  function schedulePanelOffset() {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      updatePanelOffset(getPage());
    });
  }

  window.addEventListener('resize', schedulePanelOffset);
  window.addEventListener('scroll', schedulePanelOffset, { passive: true });

  if (typeof mobileMedia.addEventListener === 'function') {
    mobileMedia.addEventListener('change', onViewportChange);
  } else if (typeof mobileMedia.addListener === 'function') {
    mobileMedia.addListener(onViewportChange);
  }

  function init() {
    const page = getPage();
    if (!page) return;
    if (isMobile()) {
      page.classList.remove('is-filter-open');
      const toggle = page.querySelector('[data-filter-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('collection-filters-locked');
    } else {
      page.classList.remove('is-drawer-open');
      page.classList.add('is-filter-open');
      const toggle = page.querySelector('[data-filter-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
    expandFilterGroups(page);
    bindFilterScrollbar(page);
    updatePanelOffset(page);
  }

  init();
  document.addEventListener('shopify:section:load', (event) => {
    if (event.target && event.target.querySelector && event.target.querySelector(PAGE_SELECTOR)) init();
    else schedulePanelOffset();
  });
  document.addEventListener('shopify:section:unload', schedulePanelOffset);
  document.addEventListener('shopify:section:reorder', schedulePanelOffset);
})();
