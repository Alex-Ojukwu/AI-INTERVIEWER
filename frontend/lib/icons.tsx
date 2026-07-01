interface IconProps {
  size?: number;
  className?: string;
}

const svg = (size: number, children: React.ReactNode, filled = false, className?: string) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke={filled ? "none" : "currentColor"}
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {children}
  </svg>
);

export function IconBot({ size = 20, className }: IconProps) {
  return svg(size, <>
    <rect x="5" y="8" width="14" height="12" rx="2" />
    <path d="M12 2v4M9 2h6" />
    <circle cx="9" cy="14" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="14" r="1" fill="currentColor" stroke="none" />
    <path d="M9 18h6" />
  </>, false, className);
}

export function IconUser({ size = 20, className }: IconProps) {
  return svg(size, <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
  </>, false, className);
}

export function IconMic({ size = 20, className }: IconProps) {
  return svg(size, <>
    <rect x="9" y="2" width="6" height="11" rx="3" />
    <path d="M19 10a7 7 0 0 1-14 0" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="8"  y1="22" x2="16" y2="22" />
  </>, false, className);
}

export function IconBrain({ size = 20, className }: IconProps) {
  return svg(size, <>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-1.07-4.68 3 3 0 0 1 .17-5.68A2.5 2.5 0 0 1 9.5 2Z" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.07-4.68 3 3 0 0 0-.17-5.68A2.5 2.5 0 0 0 14.5 2Z" />
  </>, false, className);
}

export function IconActivity({ size = 20, className }: IconProps) {
  return svg(size, <>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </>, false, className);
}

export function IconCamera({ size = 20, className }: IconProps) {
  return svg(size, <>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </>, false, className);
}

export function IconPlay({ size = 20, className }: IconProps) {
  return svg(size, <polygon points="6 3 20 12 6 21 6 3" />, true, className);
}

export function IconCheckCircle({ size = 20, className }: IconProps) {
  return svg(size, <>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </>, false, className);
}

export function IconAlertTriangle({ size = 20, className }: IconProps) {
  return svg(size, <>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9"  x2="12"   y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </>, false, className);
}
