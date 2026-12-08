"use client";

import { useEffect, useState } from "react";
import { formatRest } from "@/lib/trainer";

/** A rest countdown between sets. It only counts down; nothing about the set is recorded. */
export function RestTimer({ seconds }: { seconds: number }) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (endAt === null) return;
    const tick = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) {
        clearInterval(tick);
        setEndAt(null);
        setOver(true);
        navigator.vibrate?.([120, 80, 120]);
      }
    }, 250);
    return () => clearInterval(tick);
  }, [endAt]);

  function start(extra = 0) {
    const t = Date.now();
    setNow(t);
    setOver(false);
    setEndAt((current) => (current && extra ? current + extra * 1000 : t + seconds * 1000));
  }

  const running = endAt !== null;
  const left = running ? Math.max(0, Math.ceil((endAt - now) / 1000)) : seconds;
  const total = running ? Math.max(seconds, Math.ceil((endAt - now) / 1000)) : seconds;
  // From milliseconds, so the ring moves every tick; it stays full once the rest is over.
  const progress = running ? Math.min(1, Math.max(0, 1 - (endAt - now) / (total * 1000))) : over ? 1 : 0;

  return (
    <div className="rest" data-running={running || undefined} data-over={over || undefined}>
      <div className="rest__ring" style={{ "--p": progress } as React.CSSProperties} aria-hidden="true">
        <span className="rest__time">{formatRest(left)}</span>
      </div>
      <div className="rest__text">
        <p className="rest__label" role="status" aria-live="polite">
          {running ? "Resting" : over ? "Rest over. Next set." : "Rest between sets"}
        </p>
        {running ? (
          <div className="rest__actions">
            <button type="button" className="btn btn--ghost btn--small" onClick={() => start(15)}>
              +15 s
            </button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setEndAt(null)}>
              Skip
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => start()}>
            Start {formatRest(seconds)} rest
          </button>
        )}
      </div>
    </div>
  );
}
