"use client";

import { useSyncExternalStore } from "react";
import { readDiagnosticsConsent, subscribeDiagnosticsConsent, writeDiagnosticsConsent } from "@/lib/consent-preferences";

/** Lets a person see and withdraw the one optional consent (client diagnostics) on this device. */
export function ConsentPreferencesPanel() {
  const enabled = useSyncExternalStore(subscribeDiagnosticsConsent, readDiagnosticsConsent, () => false);

  return (
    <section aria-labelledby="consent-prefs-title" style={{ marginTop: "var(--space-12)", paddingTop: "var(--space-6)", borderTop: "1px solid var(--border)" }}>
      <h2 id="consent-prefs-title" style={{ marginTop: 0 }}>Your consent choices</h2>
      <p>
        Optional: allow FitSplit to collect error diagnostics and occasional masked session replays from this
        browser to help us fix bugs. This is off unless you turn it on, and the app works the same either way.
        Withdrawing is as easy as giving it.
      </p>
      <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => writeDiagnosticsConsent(e.target.checked)}
        />
        <span>Send error diagnostics from this device</span>
      </label>
      <p role="status" aria-live="polite" style={{ minHeight: "1.5em", fontSize: "var(--text-sm)" }}>
        {enabled ? "Diagnostics are on for this device." : "Diagnostics are off."}
      </p>
    </section>
  );
}
