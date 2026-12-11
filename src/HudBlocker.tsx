import React from 'react';
import { useHudBlocker, HudBlockerOptions } from './useHudBlocker';

/**
 * Renderless component wrapper around `useHudBlocker` to block injected overlay HUDs.
 */
export const HudBlocker: React.FC<HudBlockerOptions> = (props) => {
  useHudBlocker(props);
  return null;
};
