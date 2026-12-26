export interface LogoProps {
  size?: "sm" | "md" | "lg";
  /** Drops the wordmark. The name stays available to screen readers. */
  markOnly?: boolean;
  className?: string;
}

const heights = { sm: 28, md: 34, lg: 48 };

/**
 * Pagewise: an open book that is also a speech bubble, with one line marked.
 * Same drawing as the app icon (src/app/icon.svg). Keep the two in step.
 */
export function Logo({ size = "md", markOnly = false, className = "" }: LogoProps) {
  const h = heights[size];
  return (
    <span role="img" aria-label="Pagewise" className={`logo ${className}`} style={{ fontSize: h * 0.72 }}>
      <svg width={h} height={h} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path className="logo-page" d="M22.6 13.6C18.4 9.6 13 7.7 7.4 7.5A3.4 3.4 0 0 0 4 10.9V42.4C4 44.3 6.2 45.2 7.5 43.9L13.9 37.3C17.1 37.7 20.1 38.8 22.6 40.6Z" />
        <path className="logo-page" d="M25.4 13.6C29.6 9.6 35 7.7 40.6 7.5A3.4 3.4 0 0 1 44 10.9V33.2A3.4 3.4 0 0 1 40.8 36.6C35 36.9 29.8 37.6 25.4 40.6Z" />
        <path className="logo-mark" d="M31 21.6C33.3 20.1 35.8 19.2 38.4 18.8" strokeWidth="5" strokeLinecap="round" />
      </svg>
      {!markOnly && <span aria-hidden="true">Pagewise</span>}
    </span>
  );
}

export { Logo as Wordmark };
