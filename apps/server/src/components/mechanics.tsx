'use client';

import { useEffect, useState } from 'react';
import { sound, soundOn, setSound, SOUND_EVENT } from '@/lib/sound';
import { SoundIcon, MuteIcon } from './icons';

const PRESSABLE = '.key, .glass-key, .text-key, .option, .guard-cover';

/** How the DOM names a key, against how aria-keyshortcuts prints it. */
const PRINTED: Record<string, string> = { ' ': 'Space', f: 'F' };

function live(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && !el.matches(':disabled, [aria-disabled="true"]');
}

/** The key on screen that a key on the keyboard belongs to. */
function twinOf(e: KeyboardEvent): HTMLElement | null {
  if (e.metaKey || e.ctrlKey || e.altKey) return null;
  const at = document.activeElement;
  if (at instanceof HTMLInputElement || at instanceof HTMLTextAreaElement) return null;
  if ((e.key === ' ' || e.key === 'Enter') && at?.matches(`:is(${PRESSABLE}):focus-visible`)) return live(at) ? at : null;
  if (document.querySelector('dialog[open]')) return null;
  const printed = CSS.escape(PRINTED[e.key] ?? e.key);
  const el = document.querySelector(`.key[aria-keyshortcuts="${printed}"]`);
  return live(el) ? el : null;
}

/** One listener gives every key its sound, and moves the key on screen when its
 *  twin on the keyboard is pressed. The two are the same key. */
export function Mechanics() {
  useEffect(() => {
    let held: HTMLElement | null = null;
    const down = (el: HTMLElement) => {
      if (held) up();
      held = el;
      el.setAttribute('data-down', '');
      sound('down');
    };
    const up = () => {
      if (!held) return;
      held.removeAttribute('data-down');
      held = null;
      sound('up');
    };
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest(PRESSABLE) : null;
      if (e.button === 0 && live(el)) down(el);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const el = twinOf(e);
      if (el) down(el);
    };
    const opts = { capture: true };
    window.addEventListener('pointerdown', onPointerDown, opts);
    window.addEventListener('pointerup', up, opts);
    window.addEventListener('pointercancel', up, opts);
    window.addEventListener('keydown', onKeyDown, opts);
    window.addEventListener('keyup', up, opts);
    window.addEventListener('blur', up);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, opts);
      window.removeEventListener('pointerup', up, opts);
      window.removeEventListener('pointercancel', up, opts);
      window.removeEventListener('keydown', onKeyDown, opts);
      window.removeEventListener('keyup', up, opts);
      window.removeEventListener('blur', up);
    };
  }, []);
  return null;
}

export function SoundKey() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const read = () => setOn(soundOn());
    read();
    const el = document.documentElement;
    el.addEventListener(SOUND_EVENT, read);
    return () => el.removeEventListener(SOUND_EVENT, read);
  }, []);
  const label = on ? 'sound, now on' : 'sound, now off';
  return (
    <button type="button" className="key" aria-label={label} title={label} onClick={() => setSound(!on)}>
      {on ? <SoundIcon /> : <MuteIcon />}
    </button>
  );
}
