import { useEffect } from 'react';

// Observe individual items, never the ancestors of fixed dialogs.
const targets = [
  '.city-shell h1', '.city-shell h2', '.news-cards > button', '.catalog-card', '.service-tile',
  '.city-banner', '.budget-banner', '.step-card', '.member', '.council-lead',
  '.stat-block', '.campus .grid > div', '.profile-page .bg-panel', '.city-footer'
].join(',');

export function useCityMotion() {
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root || !('IntersectionObserver' in window)) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reveal = new IntersectionObserver(entries => {
      let lastTop = -Infinity;
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const item = entry.target as HTMLElement;
        reveal.unobserve(item);
        if (reduced.matches || !item.isConnected || item.matches(':focus-within')) continue;
        const top = entry.boundingClientRect.top;
        order = Math.abs(top - lastTop) < 4 ? Math.min(order + 1, 3) : 0;
        lastTop = top;
        item.style.setProperty('--reveal-delay', order * 45 + 'ms');
        item.classList.add('city-reveal');
      }
    }, { rootMargin: '0px 0px -24px' });

    function watch(item: Element) {
      if (!item.closest('.fixed') && !item.classList.contains('city-reveal')) reveal.observe(item);
    }
    // Supabase and tab changes can add cards after the first render.
    const changes = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (!(node instanceof Element)) continue;
          reveal.unobserve(node);
          node.querySelectorAll(targets).forEach(item => reveal.unobserve(item));
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(targets)) watch(node);
          node.querySelectorAll(targets).forEach(watch);
        }
      }
    });
    function sync() {
      changes.disconnect();
      reveal.disconnect();
      if (reduced.matches || !root) return;
      root.querySelectorAll(targets).forEach(watch);
      changes.observe(root, { childList: true, subtree: true });
    }
    sync();
    reduced.addEventListener('change', sync);
    return () => {
      reduced.removeEventListener('change', sync);
      changes.disconnect();
      reveal.disconnect();
    };
  }, []);
}

