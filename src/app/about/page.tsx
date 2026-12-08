import Link from "next/link";
import { PageBar } from "@/components/planner/site-frame";

export const metadata = {
  title: "About | FitSplit",
};

export default function AboutPage() {
  return (
    <div className="about-page">
      <PageBar />

      <main className="about-shell">
        <h1 className="about-h1">About FitSplit</h1>
        <div className="about-body">
          <p>
            FitSplit works like a personal trainer in your pocket. Answer three questions and it builds
            your routine, with the exercises, sets, reps and rest for every session. There is no account;
            your answers stay in your browser.
          </p>
          <p>
            FitSplit is owned and operated by{" "}
            <a href="https://blumelabs.in" target="_blank" rel="noopener noreferrer">
              Blume Labs
            </a>
            .
          </p>
          <p>
            Developed by <strong>Mehul</strong>.
          </p>
          <p>
            For any enquiries, please write to us at <a href="mailto:fitsplit.in@gmail.com">fitsplit.in@gmail.com</a>.
          </p>
          <p>
            The exercise library is built on open data from ExerciseDB, used under the MIT licence.
            See the <a href="https://github.com/hasaneyldrm/exercises-dataset" target="_blank" rel="noopener noreferrer">dataset</a>{" "}
            and its <Link href="/exercise-data-notice">attribution notice</Link>.
          </p>
          <p>
            Read our <Link href="/privacy">Privacy Policy</Link> and{" "}
            <Link href="/terms">Terms of Service</Link> to learn how
            we handle your data and the rules for using FitSplit.
          </p>
        </div>
      </main>

      <style>{`
        .about-page {
          min-height: 100vh;
          background: var(--bg);
          color: var(--text);
        }
        .about-page :focus-visible {
          outline: 2px solid var(--brand);
          outline-offset: 2px;
          border-radius: var(--radius-xs);
        }
        .about-shell {
          margin: 0 auto;
          max-width: 68ch;
          padding: var(--space-16) var(--spacing-gutter) var(--space-24);
        }
        .about-h1 {
          margin: 0 0 var(--space-6);
          font-family: var(--font-display-stack);
          font-size: clamp(2.25rem, 6vw, 3.5rem);
          font-stretch: 80%;
          font-weight: 800;
          line-height: 0.95;
          text-transform: uppercase;
        }
        .about-body {
          color: var(--text-soft);
          font-size: var(--text-md);
          line-height: var(--leading-relaxed);
        }
        .about-body p {
          margin: 0 0 var(--space-5);
          color: inherit;
        }
        .about-body p:last-child {
          margin-bottom: 0;
        }
        .about-body strong {
          color: var(--text);
        }
        .about-body a {
          color: var(--brand);
          text-decoration: underline;
          text-underline-offset: 2px;
          font-weight: 600;
        }
        .about-body a:hover {
          color: var(--brand-strong);
        }
      `}</style>
    </div>
  );
}
