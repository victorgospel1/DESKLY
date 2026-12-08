/**
 * The Tallyo logo: three slanted lines in a rounded square, with the name beside them.
 * To use your own mark, replace the <svg> below with your SVG and keep the size props.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" fill="none" strokeWidth="6" strokeLinecap="round">
      <rect x="1.5" y="1.5" width="61" height="61" rx="16" fill="var(--brand)" stroke="var(--edge)" strokeWidth="3" />
      <path d="M24 16 18 48" stroke="#fff" />
      <path d="M36 16 30 48" stroke="#fff" />
      <path d="M48 16 42 48" stroke="#b9f23a" />
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} />
      <span className="font-display text-[1.4rem] font-extrabold leading-none tracking-tight">tallyo</span>
    </span>
  );
}
