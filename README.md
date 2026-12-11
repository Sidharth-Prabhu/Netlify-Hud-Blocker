# netlify-hud-blocker

Lightweight, zero-dependency React hook and component that uses a `MutationObserver` to automatically remove injected third-party overlay HUDs—specifically the **"Powered by Netlify"** floating badge/drawer (`nl-wrap`, `nl-badge`, `nlHud`).

![Powered by Netlify badge removed by netlify-hud-blocker](./assets/powered-by-netlify.png)

## Features

- **Zero dependencies** (only `react` and `react-dom` >= 17 as peer dependencies)
- **Immediate + dynamic removal**: cleans up pre-existing HUD elements on mount and watches for late-injected nodes via `MutationObserver`
- **Targeted detection**: removes Netlify HUD `<iframe>` elements (`nl-wrap`, `nl-badge`, `nlHud`, `netlify` title, `nl-*` id) and `.nl-wrap` / `.nl-badge` containers without affecting normal iframes
- **Customizable**: pass additional CSS `selectors` or toggle `enabled` conditionally
- **SSR-safe**: safely no-ops when `document` is unavailable
- **TypeScript ready**: ships with full `.d.ts` type definitions, CJS, and ESM builds

## Installation

```bash
npm install netlify-hud-blocker
```

```bash
yarn add netlify-hud-blocker
```

```bash
pnpm add netlify-hud-blocker
```

## Usage

### Component (`<HudBlocker />`)

Drop `<HudBlocker />` anywhere in your React tree (for example, at the root of `App.tsx`):

```tsx
import { HudBlocker } from 'netlify-hud-blocker';

export function App() {
  return (
    <>
      <HudBlocker />
      <main>Your app content</main>
    </>
  );
}
```

### Hook (`useHudBlocker`)

Or call `useHudBlocker()` directly inside your root component:

```tsx
import { useHudBlocker } from 'netlify-hud-blocker';

export function App() {
  useHudBlocker();
  return <main>Your app content</main>;
}
```

### Custom Selectors & Conditional Enabling

```tsx
import { HudBlocker } from 'netlify-hud-blocker';

export function App() {
  return (
    <>
      <HudBlocker
        enabled={process.env.NODE_ENV === 'production'}
        selectors={['.custom-overlay', '#third-party-badge']}
      />
      <main>Your app content</main>
    </>
  );
}
```

## API Reference

### `HudBlockerOptions`

Both `<HudBlocker />` and `useHudBlocker(options)` accept `HudBlockerOptions`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `selectors` | `string[]` | `[]` | Additional CSS selectors to remove if injected. Invalid selectors are safely ignored. |
| `enabled` | `boolean` | `true` | Conditionally enable or disable the blocker. |

## How It Works

1. On mount, `useHudBlocker` scans `document` for matching HUD elements (`.nl-wrap`, `.nl-badge`, Netlify HUD `<iframe>`s, and any custom `selectors`) and removes them.
2. It attaches a `MutationObserver` to `document.documentElement` (`childList: true, subtree: true`) so any overlay injected after initial render is removed immediately.
3. On unmount (or when `enabled` becomes `false`), the observer is disconnected cleanly.

## Development

```bash
# Install dependencies
npm install

# Run unit tests
npm test

# Type-check
npm run typecheck

# Build CJS, ESM, and TypeScript declarations
npm run build
```

## License

MIT
