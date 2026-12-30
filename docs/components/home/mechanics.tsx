'use client';

import { useEffect, useState } from 'react';
import { sound, soundOn, setSound, SOUND_EVENT } from '@/lib/sound';

const PRESSABLE = '.key';

function live(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && !el.matches(':disabled, [aria-disabled="true"]');
}

/** One listener gives every key its sound, pressed by hand or from the keyboard. */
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
      const el = document.activeElement;
      if (e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return;
      if (live(el) && el.matches(PRESSABLE)) down(el);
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
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(soundOn());
    read();
    const el = document.documentElement;
    el.addEventListener(SOUND_EVENT, read);
    return () => el.removeEventListener(SOUND_EVENT, read);
  }, []);
  const label = on ? 'sound, now on' : 'sound, now off';
  return (
    <button type="button" className="key icon-key" aria-label={label} title={label} onClick={() => setSound(!on)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
        <path d="M2 6v4h2.6L8.5 13.5v-11L4.6 6z" />
        <path d={on ? 'M11 5.6a3.4 3.4 0 0 1 0 4.8M13 3.4a6.5 6.5 0 0 1 0 9.2' : 'M11 6l4 4M15 6l-4 4'} />
      </svg>
    </button>
  );
}
