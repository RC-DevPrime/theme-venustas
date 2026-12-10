/* Temporary: update Okendo's existing JSON-LD only; never create another entity. */
(() => {
  'use strict';

  const configElement = document.querySelector('[data-okendo-schema-repair-config]');
  if (!configElement) return;

  let config;
  try {
    config = JSON.parse(configElement.textContent);
  } catch (_) {
    return;
  }
  if (!Array.isArray(config.variants)) return;

  const hasType = (node, type) => [].concat(node['@type'] || []).includes(type);
  const getURL = (value) => {
    try {
      return typeof value === 'string' ? new URL(value, document.baseURI) : null;
    } catch (_) {
      return null;
    }
  };
  const productURL = getURL(config.url);
  if (!productURL) return;

  const matchesProduct = (value) => {
    const url = getURL(value);
    return url && url.origin === productURL.origin
      && url.pathname.replace(/\/$/, '') === productURL.pathname.replace(/\/$/, '');
  };
  const uniqueMatch = (predicate) => {
    const matches = config.variants.filter(predicate);
    return matches.length === 1 ? matches[0] : null;
  };
  const matchVariant = (variant) => {
    const offers = [].concat(variant.offers || []);
    for (const value of [variant.url, variant['@id'], ...offers.map((offer) => offer.url)]) {
      const url = getURL(value);
      if (!url || !matchesProduct(value)) continue;
      const id = url.searchParams.get('variant');
      if (id) {
        const match = uniqueMatch((item) => item.id === id);
        if (match) return match;
      }
    }
    if (variant.sku != null && String(variant.sku).trim()) {
      const match = uniqueMatch((item) => item.sku != null
        && String(item.sku) === String(variant.sku));
      if (match) return match;
    }
    return uniqueMatch((item) => variant.name === item.title
      || variant.name === `${config.title} - ${item.title}`);
  };

  const repairGroup = (group) => {
    if (!group || typeof group !== 'object') return false;
    if (Array.isArray(group)) return group.reduce((changed, node) => repairGroup(node) || changed, false);
    let changed = false;
    if (hasType(group, 'ProductGroup') && (matchesProduct(group.url) || matchesProduct(group['@id']))) {
      for (const variant of [].concat(group.hasVariant || [])) {
        if (!variant || !hasType(variant, 'Product')) continue;
        // Leave any nonempty image supplied by Okendo intact, including ImageObject.
        if (variant.image && (!Array.isArray(variant.image) || variant.image.length)) continue;
        const match = matchVariant(variant);
        if (!match || !match.image) continue;
        variant.image = match.image;
        changed = true;
      }
    }
    if (group['@graph']) changed = repairGroup(group['@graph']) || changed;
    return changed;
  };

  const schemaScripts = new Set();
  const repair = () => {
    // Shopify app snippet comments identify ownership even without script IDs.
    // Keep a stack because snippets can be nested inside other app snippets.
    const walker = document.createTreeWalker(document.documentElement,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT);
    const snippets = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.COMMENT_NODE) {
        const begin = node.data.match(/^\s*BEGIN app snippet:\s*(.*?)\s*$/);
        if (begin) snippets.push(begin[1]);
        else if (/^\s*END app snippet(?:\s*:.*?)?\s*$/.test(node.data)) snippets.pop();
        continue;
      }
      if (node.tagName !== 'SCRIPT' || node.type !== 'application/ld+json'
        || !snippets.includes('okendo-reviews-json-ld')) continue;
      schemaScripts.add(node);
      try {
        const data = JSON.parse(node.textContent);
        if (repairGroup(data)) {
          // Escape '<' so serialized merchant content cannot close the script tag.
          node.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
        }
      } catch (_) {
        // Never replace malformed or unexpected App output with guessed data.
      }
    }
  };

  // Do not wait for other deferred scripts or DOMContentLoaded. Okendo's
  // server-rendered markup precedes this asset in the product layout.
  repair();

  // Observe only identified Okendo scripts and direct changes to their parents,
  // rather than scanning unrelated storefront DOM updates indefinitely.
  const isJSONLD = (node) => node && node.nodeType === Node.ELEMENT_NODE
    && node.matches('script[type="application/ld+json"]');
  const observer = new MutationObserver((records) => {
    const needsRepair = records.some((record) => {
      if (schemaScripts.has(record.target) || schemaScripts.has(record.target.parentElement)) return true;
      return Array.from(record.addedNodes).some(isJSONLD)
        || Array.from(record.removedNodes || []).some((node) => schemaScripts.has(node));
    });
    if (!needsRepair) return;
    observer.disconnect();
    repair();
    watchScripts();
  });
  const watchScripts = () => {
    for (const script of schemaScripts) {
      if (!script.isConnected) {
        schemaScripts.delete(script);
        continue;
      }
      observer.observe(script, { childList: true, subtree: true, characterData: true });
      observer.observe(script.parentElement, { childList: true });
    }
  };
  watchScripts();

  document.addEventListener('DOMContentLoaded', repair, { once: true });
  document.addEventListener('shopify:section:load', repair);
})();
