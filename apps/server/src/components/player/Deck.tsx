'use client';

import type { ReactNode } from 'react';
import {
  PlayIcon, PauseIcon, TurnBackIcon, TurnForwardIcon, PrevMarkIcon, NextMarkIcon, ExpandIcon, ShrinkIcon, ShareIcon,
} from '@/components/icons';
import { Reel } from '@/components/instrument/Reel';
import { sound } from '@/lib/sound';
import type { ReplayEntry } from '@/lib/replay-events';
import { SPEEDS, type Speed } from './controls';
import { Tape } from './Tape';

export interface DeckProps {
  /** False while there is no tape: every key stays in place, none of them move. */
  loaded: boolean;
  playing?: boolean;
  time?: number;
  total?: number;
  speed?: Speed;
  entries?: ReplayEntry[];
  current?: ReplayEntry;
  theater?: boolean;
  note?: string;
  /** Overrides the play key when idle (it starts the latest recording). */
  playLabel?: string;
  onToggle?: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  onPrevMark?: () => void;
  onNextMark?: () => void;
  onSeek?: (ms: number) => void;
  onGrab?: () => void;
  onRelease?: () => void;
  onSpeed?: (s: Speed) => void;
  onTheater?: () => void;
  share?: ReactNode;
}

const NO_ENTRIES: ReplayEntry[] = [];

/** The transport deck. It is always present and always laid out the same, loaded
 *  or not, so the hand learns one set of positions. Each key prints the keyboard
 *  key that does the same thing. */
export function Deck({
  loaded, playing = false, time = 0, total = 0, speed = 1, entries = NO_ENTRIES, current, theater = false, note, playLabel,
  onToggle, onSkipBack, onSkipForward, onPrevMark, onNextMark, onSeek, onGrab, onRelease, onSpeed, onTheater, share,
}: DeckProps) {
  return (
    <div className="well deck" role="group" aria-label="transport">
      <div className="plate deck-reel">
        <Reel time={time} total={total} disabled={!loaded} onGrab={onGrab} onTurn={onSeek} onRelease={onRelease} />
      </div>

      <div className="deck-transport">
        <button type="button" className="key key-tall" onClick={onSkipBack} disabled={!loaded} aria-label="back 10 seconds" aria-keyshortcuts="ArrowLeft">
          <TurnBackIcon size={20} />
          <span className="legend">10 s <kbd>←</kbd></span>
        </button>
        <button
          type="button"
          className="key key-tall key-play"
          data-latched={playing || undefined}
          onClick={onToggle}
          disabled={!onToggle}
          aria-label={playLabel ?? (playing ? 'pause' : 'play')}
          aria-keyshortcuts="Space"
        >
          {playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
          <span className="legend">{playLabel ?? <kbd>space</kbd>}</span>
        </button>
        <button type="button" className="key key-tall" onClick={onSkipForward} disabled={!loaded} aria-label="forward 10 seconds" aria-keyshortcuts="ArrowRight">
          <TurnForwardIcon size={20} />
          <span className="legend">10 s <kbd>→</kbd></span>
        </button>
      </div>

      <Tape time={time} total={total} entries={entries} current={current} disabled={!loaded} note={note} onSeek={onSeek} />

      <SpeedFader speed={speed} disabled={!loaded} onSpeed={onSpeed} />

      <div className="deck-keys">
        <button type="button" className="key" onClick={onPrevMark} disabled={!onPrevMark} aria-label="previous mark" title="previous page, error or failed request" aria-keyshortcuts="[">
          <PrevMarkIcon />
          <span className="legend"><kbd>[</kbd></span>
        </button>
        <button type="button" className="key" onClick={onNextMark} disabled={!onNextMark} aria-label="next mark" title="next page, error or failed request" aria-keyshortcuts="]">
          <NextMarkIcon />
          <span className="legend"><kbd>]</kbd></span>
        </button>
        {share ?? (
          <button type="button" className="key" disabled aria-label="share">
            <ShareIcon />
            <span className="legend">share</span>
          </button>
        )}
        <button type="button" className="key" onClick={onTheater} disabled={!loaded} aria-pressed={theater} aria-label="full view" aria-keyshortcuts="F">
          {theater ? <ShrinkIcon /> : <ExpandIcon />}
          <span className="legend"><kbd>f</kbd></span>
        </button>
      </div>
    </div>
  );
}

const FAST_FIRST = [...SPEEDS].reverse();

/** A four-position fader. The cap travels; the figures stay where they are printed. */
function SpeedFader({ speed, disabled, onSpeed }: { speed: Speed; disabled: boolean; onSpeed?: (s: Speed) => void }) {
  return (
    <div className="plate fader" role="group" aria-label="playback speed" data-disabled={disabled || undefined}>
      <span className="fader-slot" aria-hidden="true" />
      <span className="fader-cap" aria-hidden="true" style={{ '--at': FAST_FIRST.indexOf(speed) } as React.CSSProperties} />
      {FAST_FIRST.map((s) => (
        <button key={s} type="button" aria-pressed={s === speed} aria-label={`${s} times speed`} disabled={disabled} onClick={() => { sound('notch'); onSpeed?.(s); }}>
          {s}×
        </button>
      ))}
    </div>
  );
}
