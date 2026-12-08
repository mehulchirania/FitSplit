import Link from "next/link";

/** Page shell: the screens draw their own top bar over the photo, this adds the footer. */
export function SiteFrame({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  return (
    <div className="site">
      {children}
      {footer && (
        <footer className="site__foot">
          <nav aria-label="Site">
            <Link href="/about">About</Link>
            <Link href="/health-disclaimer">Health disclaimer</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/exercise-data-notice">Exercise data</Link>
          </nav>
          <p>
            Photos from <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a>. Exercise
            drawings from <a href="https://wger.de" target="_blank" rel="noopener noreferrer">wger.de</a>, CC BY-SA.
          </p>
        </footer>
      )}
    </div>
  );
}

/** The logo. Every screen shows it, and it always goes home. `compact` drops the word for tight bars. */
export function Brand({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={["brand", compact && "brand--compact", className].filter(Boolean).join(" ")}
      aria-label="FitSplit home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/new_logo.png" alt="" width="52" height="22" />
      {!compact && <span>FitSplit</span>}
    </Link>
  );
}

/** Top bar for the text pages (legal, about, notices): logo home on the left, links on the right. */
export function PageBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="page-bar">
      <Brand />
      {children && <nav className="page-bar__nav" aria-label="Page">{children}</nav>}
    </header>
  );
}
