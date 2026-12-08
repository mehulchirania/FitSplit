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

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="FitSplit home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/new_logo.png" alt="" width="52" height="22" />
      <span>FitSplit</span>
    </Link>
  );
}
