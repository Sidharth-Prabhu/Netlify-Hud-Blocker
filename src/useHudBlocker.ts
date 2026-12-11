import { useEffect, useMemo } from 'react';

export interface HudBlockerOptions {
  /** Additional CSS selectors to remove if injected */
  selectors?: string[];
  /** Disable the blocker conditionally */
  enabled?: boolean;
}

const DEFAULT_HUD_SELECTORS = ['.nl-wrap', '.nl-badge'];
const DEFAULT_QUERY_SELECTORS = ['iframe', ...DEFAULT_HUD_SELECTORS];

function isInjectedHud(node: Node, customSelectors: string[]): boolean {
  if (!(node instanceof Element)) return false;

  if (node.tagName === 'IFRAME') {
    const srcdoc = node.getAttribute('srcdoc') || '';
    const title = (node.getAttribute('title') || '').toLowerCase();
    const id = node.id || '';

    if (
      srcdoc.includes('nl-wrap') ||
      srcdoc.includes('nl-badge') ||
      srcdoc.includes('nlHud') ||
      title.includes('netlify') ||
      id.startsWith('nl-')
    ) {
      return true;
    }
  }

  for (const selector of [...DEFAULT_HUD_SELECTORS, ...customSelectors]) {
    try {
      if (node.matches(selector)) {
        return true;
      }
    } catch {
      // Ignore invalid CSS selectors so one bad selector never breaks cleanup
    }
  }

  return false;
}

function queryValidSelectors(root: ParentNode, selectors: string[]): Element[] {
  const unique = Array.from(new Set(selectors));
  try {
    return Array.from(root.querySelectorAll(unique.join(', ')));
  } catch {
    const matched = new Set<Element>();
    for (const selector of unique) {
      try {
        root.querySelectorAll(selector).forEach((el) => matched.add(el));
      } catch {
        // Ignore invalid individual selector
      }
    }
    return Array.from(matched);
  }
}

function purgeMatchingNodes(root: ParentNode, selectors: string[]): void {
  const candidates = queryValidSelectors(root, [
    ...DEFAULT_QUERY_SELECTORS,
    ...selectors,
  ]);
  for (const el of candidates) {
    if (isInjectedHud(el, selectors)) {
      el.remove();
    }
  }
}

/**
 * Observes the document and removes injected third-party overlay HUDs
 * (such as Netlify's preview HUD) on mount and whenever new nodes are added.
 */
export function useHudBlocker(options: HudBlockerOptions = {}): void {
  const { selectors = [], enabled = true } = options;
  const selectorsKey = selectors.join('\0');
  const stableSelectors = useMemo(
    () => (selectorsKey ? selectorsKey.split('\0') : []),
    [selectorsKey]
  );

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    // Initial cleanup
    purgeMatchingNodes(document, stableSelectors);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (isInjectedHud(node, stableSelectors)) {
            (node as Element).remove();
          } else if (node instanceof Element) {
            purgeMatchingNodes(node, stableSelectors);
          }
        });
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [enabled, stableSelectors]);
}
