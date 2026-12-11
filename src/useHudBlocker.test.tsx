import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { HudBlocker, useHudBlocker } from './index';

describe('HudBlocker / useHudBlocker', () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
  });

  it('removes pre-existing Netlify HUD iframes and elements on mount', () => {
    const netlifyIframe = document.createElement('iframe');
    netlifyIframe.setAttribute('srcdoc', '<div class="nl-wrap"></div>');
    document.body.appendChild(netlifyIframe);

    const badge = document.createElement('div');
    badge.className = 'nl-badge';
    document.body.appendChild(badge);

    const normalIframe = document.createElement('iframe');
    normalIframe.setAttribute('title', 'YouTube video');
    document.body.appendChild(normalIframe);

    render(<HudBlocker />);

    expect(document.body.contains(netlifyIframe)).toBe(false);
    expect(document.body.contains(badge)).toBe(false);
    expect(document.body.contains(normalIframe)).toBe(true);
  });

  it('removes dynamically injected HUD iframes via MutationObserver', async () => {
    render(<HudBlocker />);

    const injected = document.createElement('iframe');
    injected.id = 'nl-hud';
    injected.setAttribute('title', 'Netlify Drawer');

    await act(async () => {
      document.body.appendChild(injected);
      await Promise.resolve();
    });

    expect(document.body.contains(injected)).toBe(false);
  });

  it('removes nodes matching custom selectors and ignores invalid selectors', () => {
    const customWidget = document.createElement('div');
    customWidget.className = 'third-party-banner';
    document.body.appendChild(customWidget);

    function TestApp() {
      useHudBlocker({ selectors: ['.third-party-banner', '[[[invalid'] });
      return null;
    }

    render(<TestApp />);

    expect(document.body.contains(customWidget)).toBe(false);
  });

  it('does not remove elements when enabled is false', () => {
    const badge = document.createElement('div');
    badge.className = 'nl-wrap';
    document.body.appendChild(badge);

    render(<HudBlocker enabled={false} />);

    expect(document.body.contains(badge)).toBe(true);
  });
});
