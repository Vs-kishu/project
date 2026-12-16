import type { SVGProps } from "react";

const paths = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h5v-6h4v6h5V9.5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /><path d="M9.5 13.5h1v4M13 13.5h2l-1.5 4" /></>,
  calendarPlain: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></>,
  message: <><path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12Z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></>,
  chart: <><path d="M4 20h16" /><path d="M6.5 20v-6M10.5 20V8M14.5 20v-9M18.5 20V5" /></>,
  handshake: <><path d="m11 17 2 2a1.4 1.4 0 0 0 2-2" /><path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a5.3 5.3 0 0 1 5.6-1.2l.5.2a2 2 0 0 0 1.3 0L21 5" /><path d="m21 3 1 11h-2" /><path d="M3 3 2 14l6.5 6.5a1.4 1.4 0 0 0 2-2" /><path d="M3 4h8" /></>,
  zap: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  images: <><rect x="6" y="3" width="15" height="13" rx="2" /><path d="M3 7v11a2 2 0 0 0 2 2h12" /><circle cx="11" cy="8" r="1.5" /><path d="m21 13-3.5-3.5L10 16" /></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M16.5 14.5h.01" /></>,
  book: <><path d="M2.5 5h6a3.5 3.5 0 0 1 3.5 3.5V20a2.5 2.5 0 0 0-2.5-2.5h-7Z" /><path d="M21.5 5h-6A3.5 3.5 0 0 0 12 8.5V20a2.5 2.5 0 0 1 2.5-2.5h7Z" /></>,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  arrowLeft: <path d="M19 12H5m6-6-6 6 6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  video: <><rect x="2.5" y="6" width="13" height="12" rx="2" /><path d="m15.5 10.5 6-3.5v10l-6-3.5" /></>,
  videoOff: <><path d="M10.7 6H13.5a2 2 0 0 1 2 2v2.5l6-3.5v10l-1.2-.7M15.5 15.5V16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h.5" /><path d="m2 2 20 20" /></>,
  phone: <path d="M21 16.4v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.1 9.4a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />,
  phoneOff: <><path d="M10.7 13.3a16 16 0 0 0 2.4 2.1l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 5.2 13.8M3.7 9.1A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.1 9.4" /><path d="M22 2 2 22" /></>,
  mic: <><rect x="9" y="2.5" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" /></>,
  micOff: <><path d="M15 9.3V5.5a3 3 0 0 0-5.7-1.3M9 9v2.5a3 3 0 0 0 5 2.2M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.4 2.2M12 18v3.5" /><path d="m2 2 20 20" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.3 3.3M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" /></>,
  mail: <><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3 6 9 7 9-7" /></>,
  smartphone: <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M11 18h2" /></>,
  alert: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
  shield: <path d="M12 21.5s8-3.8 8-9.8V5l-8-2.5L4 5v6.7c0 6 8 9.8 8 9.8Z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  sparkles: <><path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.2l-1.8-5.6-5.7-1.8L10.2 9Z" /><path d="M19 3v4M17 5h4M5 17v4M3 19h4" /></>,
  link: <><path d="M10 13.5a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 10.5a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>,
  more: <><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></>,
  trendingUp: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  radio: <><circle cx="12" cy="12" r="2" /><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
  trash: <><path d="M3.5 6h17M8.5 6V4h7v2M6 6l1 14h10l1-14" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></>,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19M6.5 15h4" /></>,
  rupee: <><circle cx="12" cy="12" r="9" /><path d="M8.5 7.5h7M8.5 10.5h7M13.5 7.5c1.7 0 2 3-.5 3h-4l5 6" /></>,
  pin: <path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3Z" />,
  send: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z" />,
  copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  currency: <><circle cx="12" cy="12" r="9" /><path d="M12 6.5v11M14.8 9.2c-.4-.9-1.5-1.5-2.8-1.5-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2.1c1.6.4 2.8.9 2.8 2.1s-1.2 2-2.8 2c-1.3 0-2.4-.6-2.8-1.5" /></>,
  refresh: <><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" /></>,
  chevronUp: <path d="m6 15 6-6 6 6" />,
  sparkle: <><path d="M10 3.5c.7 4.4 2.1 5.8 6.5 6.5-4.4.7-5.8 2.1-6.5 6.5-.7-4.4-2.1-5.8-6.5-6.5 4.4-.7 5.8-2.1 6.5-6.5Z" /><path d="M17.5 13.5c.4 2.3 1 2.9 3.3 3.3-2.3.4-2.9 1-3.3 3.3-.4-2.3-1-2.9-3.3-3.3 2.3-.4 2.9-1 3.3-3.3Z" /></>,
} as const;

export type IconName = keyof typeof paths;

type IconProps = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export default function Icon({ name, size = 18, strokeWidth = 1.7, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

export function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function AppleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.2-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.5.9-1.4 1.3-2.8 1.3-2.8s-2.6-1-2.6-4.2ZM13.9 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4Z" />
    </svg>
  );
}

/* ---------- Phosphor-style (regular) icons used by the Figma auth + website frames ---------- */

const phPaths = {
  arrowLeft: <><path d="M216 128H40" /><path d="M112 56 40 128l72 72" /></>,
  eye: <><path d="M128 56C48 56 16 128 16 128s32 72 112 72 112-72 112-72-32-72-112-72Z" /><circle cx="128" cy="128" r="40" /></>,
  eyeSlash: <><path d="m48 40 160 176" /><path d="M154.9 157.3a40 40 0 0 1-53.8-58.6" /><path d="M74 68.6C33.2 89.2 16 128 16 128s32 72 112 72a118 118 0 0 0 54-12.6" /><path d="M208.6 169.1C230.4 149.6 240 128 240 128s-32-72-112-72a124 124 0 0 0-20.7 1.7" /><path d="M135.5 88.7a40 40 0 0 1 32.3 35.5" /></>,
  warning: <><path d="M128 104v40" /><path d="M114.2 40 26.2 192A16 16 0 0 0 40 216h176a16 16 0 0 0 13.8-24l-88-152a16 16 0 0 0-27.6 0Z" /><circle cx="128" cy="180" r="12" fill="currentColor" stroke="none" /></>,
  envelope: <><path d="M32 56h192v136a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V56Z" /><path d="m224 56-96 88-96-88" /><path d="m110.5 128-74 69.7M219.5 197.7l-74-69.7" /></>,
  deviceMobile: <><rect x="64" y="24" width="128" height="208" rx="16" /><path d="M64 56h128M64 200h128" /></>,
  image: <><rect x="32" y="48" width="192" height="160" rx="8" /><path d="m32 168 50.3-50.3a8 8 0 0 1 11.4 0l44.6 44.6a8 8 0 0 0 11.4 0l20.6-20.6a8 8 0 0 1 11.4 0L224 184" /><circle cx="156" cy="100" r="12" fill="currentColor" stroke="none" /></>,
  creditCard: <><rect x="24" y="56" width="208" height="144" rx="8" /><path d="M168 168h32M120 168h16M24 96h208" /></>,
  linkSimple: <><path d="m96 160 64-64" /><path d="m144 180.9-28.3 28.3a40 40 0 0 1-56.6-56.6l28.3-28.3" /><path d="m168.6 131.7 28.3-28.3a40 40 0 0 0-56.6-56.6L112 75.1" /></>,
  paperPlaneTilt: <><path d="M223.7 32.3 32.4 86.2a8 8 0 0 0-1.2 15l88 41.6a8 8 0 0 1 3.8 3.8l41.6 88a8 8 0 0 0 15-1.2l54.1-191.1a8 8 0 0 0-10-10Z" /><path d="m122.9 133.1 45.3-45.3" /></>,
  caretDown: <path d="m208 96-80 80-80-80" />,
  pushPin: <><path d="m88 168-48 48" /><path d="M157.7 34.3 221.7 98.3a8 8 0 0 1 0 11.3l-62.4 62.7c2.6 6.5 7.4 25.4-9.2 47.4a8 8 0 0 1-12 .9L36.6 118.9a8 8 0 0 1 .6-11.9c21.7-17.5 42.9-12.6 48.2-10.4l61-61a8 8 0 0 1 11.3-1.3Z" /></>,
  lock: <><rect x="40" y="88" width="176" height="128" rx="8" /><path d="M92 88V52a36 36 0 0 1 72 0v36" /></>,
  videoCamera: <><rect x="24" y="60" width="176" height="136" rx="8" /><path d="m200 112 48-32v96l-48-32" /></>,
  play: <path d="M72 39.9v176.2a8 8 0 0 0 12.2 6.8l144.1-88.1a7.9 7.9 0 0 0 0-13.6L84.2 33.1A8 8 0 0 0 72 39.9Z" fill="currentColor" />,
  sparkle: <path d="m84.3 155.7-51.6-19a8 8 0 0 1 0-15l51.6-19 19-51.6a8 8 0 0 1 15 0l19 51.6 51.6 19a8 8 0 0 1 0 15l-51.6 19-19 51.6a8 8 0 0 1-15 0Z" fill="currentColor" />,
  lightning: <path d="m96 240 16-80-64-24L160 16l-16 80 64 24L96 240Z" fill="currentColor" />,
  sealCheck: <><path d="M54.5 201.5c-9.2-9.2-3.1-28.5-7.8-39.8S16 145.7 16 128s23.8-22.4 30.7-33.7S45.3 63.7 54.5 54.5 83 51.4 94.3 46.7 110.3 16 128 16s22.4 23.8 33.7 30.7 30.6 1.6 39.8 7.8 3.1 28.5 7.8 39.8S240 110.3 240 128s-23.8 22.4-30.7 33.7 1.6 30.6-7.8 39.8-28.5 3.1-39.8 7.8S145.7 240 128 240s-22.4-23.8-33.7-30.7-30.6-1.6-39.8-7.8Z" /><path d="m172 104-58.7 56L84 132" /></>,
  user: <><circle cx="128" cy="96" r="64" /><path d="M31 216a112 112 0 0 1 194 0" /></>,
} as const;

export type PhIconName = keyof typeof phPaths;

/** Phosphor-style icon (256 grid). `weight` is the stroke width in the 256 grid (16 = Phosphor "regular"). */
export function PhIcon({ name, size = 16, weight = 16, ...rest }: SVGProps<SVGSVGElement> & { name: PhIconName; size?: number; weight?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...rest}>
      {phPaths[name]}
    </svg>
  );
}
