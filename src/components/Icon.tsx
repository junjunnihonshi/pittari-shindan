/** 線で描く小さなアイコン（装飾用。意味は必ず近くの文字でも伝える）。色は文字色に合わせる */
const paths = {
  bolt: 'M13 2.8 5 13.5h6l-1 7.7 8-10.7h-6Z',
  wifi: 'M2.5 9a14 14 0 0 1 19 0M5.8 12.7a9.2 9.2 0 0 1 12.4 0M9 16.2a4.6 4.6 0 0 1 6 0M12 19.6v.1',
  phone: 'M9 2.8h6a2.2 2.2 0 0 1 2.2 2.2v14a2.2 2.2 0 0 1-2.2 2.2H9A2.2 2.2 0 0 1 6.8 19V5A2.2 2.2 0 0 1 9 2.8ZM11 18.2h2',
  flame: 'M12 2.8c.6 3.6 5.7 5.9 5.7 11.2a5.7 5.7 0 0 1-11.4 0c0-2.3 1.1-3.9 2.4-5.2.2 1.7.9 2.7 1.9 3.2C10.1 8.6 10.4 5.3 12 2.8Z',
  check: 'm5 12.5 4.6 4.6L19.2 7.3',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  gift: 'M4 11.5h16v8a1.7 1.7 0 0 1-1.7 1.7H5.7A1.7 1.7 0 0 1 4 19.5ZM2.8 7.5h18.4v4H2.8ZM12 7.5v13.7M12 7.5c-5.5 0-5.7-4.7-3-4.7 2 0 3 2.2 3 4.7 0-2.5 1-4.7 3-4.7 2.7 0 2.5 4.7-3 4.7Z',
  user: 'M10 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2.8 20.5c.5-4 3.4-6 7.2-6 1.2 0 2.3.2 3.2.6M15.5 18.2l2 2 3.7-4',
  lock: 'M6.5 10.8h11a1.7 1.7 0 0 1 1.7 1.7v7a1.7 1.7 0 0 1-1.7 1.7h-11a1.7 1.7 0 0 1-1.7-1.7v-7a1.7 1.7 0 0 1 1.7-1.7ZM7.8 10.8V7a4.2 4.2 0 0 1 8.4 0v3.8M12 15v2.2',
  info: 'M12 21.2a9.2 9.2 0 1 0 0-18.4 9.2 9.2 0 0 0 0 18.4ZM12 11v5.2M12 7.7v.1',
  clock: 'M12 21.2a9.2 9.2 0 1 0 0-18.4 9.2 9.2 0 0 0 0 18.4ZM12 7v5.2l3.3 2',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  )
}
