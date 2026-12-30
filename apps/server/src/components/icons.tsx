import type { SVGProps } from 'react';

/**
 * The whole icon set, drawn on a 16 × 16 grid with one 1.25 line and square ends.
 * Solid shapes are reserved for the transport (what the tape does); everything
 * else is line. No icon dependency: this file is the inventory.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function icon(children: React.ReactNode, solid = false) {
  return function Icon({ size = 16, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill={solid ? 'currentColor' : 'none'}
        stroke={solid ? 'none' : 'currentColor'}
        strokeWidth="1.25"
        aria-hidden="true"
        {...props}
      >
        {children}
      </svg>
    );
  };
}

export const PlayIcon = icon(<path d="M3 1.5 14 8 3 14.5z" />, true);
export const PauseIcon = icon(<path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />, true);
/** Ten seconds, either way. */
export const TurnBackIcon = icon(<><path d="M3.2 4.6A6 6 0 1 1 2 8" /><path d="M3 1.2v3.6h3.6" /></>);
export const TurnForwardIcon = icon(<><path d="M12.8 4.6A6 6 0 1 0 14 8" /><path d="M13 1.2v3.6H9.4" /></>);
export const PrevMarkIcon = icon(<><path d="M2.5 2v12" /><path d="M13.5 8h-8M8.5 4.5 5 8l3.5 3.5" /></>);
export const NextMarkIcon = icon(<><path d="M13.5 2v12" /><path d="M2.5 8h8M7.5 4.5 11 8l-3.5 3.5" /></>);
export const ExpandIcon = icon(<path d="M9.5 2H14v4.5M6.5 14H2V9.5M14 2 9 7M2 14l5-5" />);
export const ShrinkIcon = icon(<path d="M14 6.5H9.5V2M2 9.5h4.5V14M9.5 6.5l5-5M6.5 9.5l-5 5" />);
export const ShareIcon = icon(<path d="M8 10V1.8M4.8 5 8 1.8 11.2 5M2.5 8.5V14h11V8.5" />);
export const DownloadIcon = icon(<path d="M8 1.5v8.2M4.8 6.5 8 9.7l3.2-3.2M2.5 10v4h11v-4" />);

export const DesktopIcon = icon(<path d="M1.5 2.5h13v9h-13zM5 14h6" />);
export const TabletIcon = icon(<path d="M3 1.5h10v13H3zM7 12.2h2" />);
export const PhoneIcon = icon(<path d="M4.5 1.5h7v13h-7zM7.2 12.2h1.6" />);

export const SearchIcon = icon(<><circle cx="6.8" cy="6.8" r="4.8" /><path d="m10.4 10.4 4.1 4.1" /></>);
export const CloseIcon = icon(<path d="m3 3 10 10M13 3 3 13" />);
export const CheckIcon = icon(<path d="m2 8.5 4 4L14 4" />);
export const CopyIcon = icon(<path d="M5.5 5.5h9v9h-9zM10.5 5.5v-4h-9v9h4" />);
export const ClockIcon = icon(<><circle cx="8" cy="8" r="6.3" /><path d="M8 4v4.2l2.8 1.6" /></>);
export const ArrowLeftIcon = icon(<path d="M14 8H2.5M7 3.5 2.5 8 7 12.5" />);
export const ArrowRightIcon = icon(<path d="M2 8h11.5M9 3.5 13.5 8 9 12.5" />);
export const PanelIcon = icon(<path d="M1.5 2.5h13v11h-13zM10 2.5v11" />);

/** Lighting: a disc in full light, in shade, and split between the two. */
export const SunIcon = icon(<><circle cx="8" cy="8" r="3.2" /><path d="M8 .8v2M8 13.2v2M.8 8h2M13.2 8h2M2.9 2.9l1.4 1.4M11.7 11.7l1.4 1.4M13.1 2.9l-1.4 1.4M4.3 11.7l-1.4 1.4" /></>);
export const MoonIcon = icon(<path d="M13.8 9.6A6.2 6.2 0 1 1 6.4 2.2a5 5 0 0 0 7.4 7.4z" />);
export const AutoIcon = icon(<><circle cx="8" cy="8" r="6.2" /><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4z" fill="currentColor" stroke="none" /></>);
export const SoundIcon = icon(<path d="M2 6v4h2.6L8.5 13.5v-11L4.6 6zM11 5.6a3.4 3.4 0 0 1 0 4.8M13 3.4a6.5 6.5 0 0 1 0 9.2" />);
export const MuteIcon = icon(<path d="M2 6v4h2.6L8.5 13.5v-11L4.6 6zM11 6l4 4M15 6l-4 4" />);
/** Three faders. */
export const SettingsIcon = icon(<path d="M3.5 1.5v8M3.5 12.5v2M8 1.5v2M8 6.5v8M12.5 1.5v6M12.5 10.5v4M1.7 11h3.6M6.2 5h3.6M10.7 9h3.6" />);

export function deviceIcon(device: string | null | undefined) {
  switch (device) {
    case 'mobile':
      return PhoneIcon;
    case 'tablet':
      return TabletIcon;
    default:
      return DesktopIcon;
  }
}
