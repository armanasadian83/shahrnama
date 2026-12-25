import type { ReactNode } from "react";

const paths = {
  pin: <><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  cart: <><path d="M2.5 4H5l2.4 10.1a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1L21 7H6" /><circle cx="9.5" cy="19.5" r="1" /><circle cx="17.5" cy="19.5" r="1" /></>,
  user: <><circle cx="12" cy="8" r="3.1" /><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1Z" /></>,
  arrow: <path d="M19 12H5m6-6-6 6 6 6" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  pause: <path d="M9 5v14m6-14v14" />,
  play: <path d="m8 5 11 7-11 7Z" />,
  size: <><rect x="4" y="6" width="16" height="12" rx="1.5" /><path d="M8 9v2m4-2v3m4-3v2" /></>,
  sun: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4m0-13.4-1.4 1.4M6.7 17.3l-1.4 1.4" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  filter: <><path d="M4 7h16M7 12h10m-7 5h4" /><circle cx="9" cy="7" r="1.2" fill="currentColor" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  orders: <><rect x="4" y="6" width="16" height="15" rx="2" /><path d="M9 6V5a3 3 0 0 1 6 0v1M8 11h8m-8 4h6" /></>,
  wallet: <><path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v11a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2M3 7l2 1h14a2 2 0 0 1 2 2v5h-5a2.5 2.5 0 0 1 0-5h5" /><path d="M16 12.5h.01" /></>,
  support: <path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-3.6-.8L4 20.5l1.2-4A8.5 8.5 0 1 1 20.5 11.5ZM8 10h8m-8 4h5" />,
  tag: <><path d="M20 13.5 13.5 20a1.5 1.5 0 0 1-2.1 0L4 12.6V4h8.6l7.4 7.4a1.5 1.5 0 0 1 0 2.1Z" /><circle cx="8.5" cy="8.5" r="1" /></>,
  billboard: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M9 16v4m6-4v4m-9 0h12" /></>,
  signout: <path d="M10 5H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h5m5-12 5 5-5 5m5-5H9" />,
} satisfies Record<string, ReactNode>;

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export function BrandMark() {
  return (
    <svg aria-hidden="true" width="45" height="42" viewBox="0 0 45 42" className="brand-mark">
      <path d="M20 24h6v17h-6z" fill="currentColor" />
      <path d="M2.2 12.6 42.8 2.1v25.4L2.2 37.7z" fill="var(--brand-fill, #dced72)" stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round" />
    </svg>
  );
}
