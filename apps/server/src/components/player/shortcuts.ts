'use client';

import { useEffect, useRef } from 'react';

export interface ShortcutHandlers {
  toggle: () => void;
  skipForward: () => void;
  skipBack: () => void;
  nextMark: () => void;
  prevMark: () => void;
  speedUp: () => void;
  speedDown: () => void;
  toggleTheater: () => void;
  exitTheater: () => void;
}

const KEYS: Record<string, keyof ShortcutHandlers> = {
  ' ': 'toggle',
  ArrowRight: 'skipForward',
  ArrowLeft: 'skipBack',
  ArrowUp: 'speedUp',
  ArrowDown: 'speedDown',
  ']': 'nextMark',
  '[': 'prevMark',
  f: 'toggleTheater',
  F: 'toggleTheater',
  Escape: 'exitTheater',
};

function typingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
}

/** Someone tabbing through the panel expects space to press the key they are on.
 *  After a mouse click focus is not visible, so space goes back to play/pause. */
function keyboardFocused(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && el.matches(':is(button, a, summary, [role="tab"]):focus-visible');
}

/** Binds the player keyboard map. Handlers are read through a ref so the listener
 *  binds once per `enabled` change, not on every render (they close over
 *  fast-changing playhead state). */
export function useShortcuts(h: ShortcutHandlers, enabled: boolean) {
  const ref = useRef(h);
  ref.current = h;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const name = KEYS[e.key];
      if (!name || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (typingTarget(e.target) || document.querySelector('dialog[open]')) return;
      if (e.key === ' ' && keyboardFocused(e.target)) return;
      if (e.key !== 'Escape') e.preventDefault();
      ref.current[name]();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [enabled]);
}
