"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft } from "@/components/app/icons";
import { findPlan } from "@/lib/plans";
import { saveProfile, useSaved } from "@/lib/store";
import { DAY_CHOICES, GOALS, KITS, planFor, type Goal, type Kit } from "@/lib/trainer";
import { Brand } from "@/components/planner/site-frame";
import { Photo } from "./photo";

const PHOTO = ["deadliftDark", "rack", "dumbbellsDark"] as const;
const TITLES = ["What's the goal?", "How many days a week?", "What can you train with?"];

/** Three questions, one per screen. The answers pick the split and every exercise after it. */
export function Setup() {
  const router = useRouter();
  const { profile } = useSaved();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(0);
  const [goal, setGoal] = useState<Goal | undefined>(profile?.goal);
  const [days, setDays] = useState<number | undefined>(profile?.days);

  function go(n: number) {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function finish(kit: Kit) {
    const d = days ?? 3;
    const plan = findPlan(planFor(d))!;
    saveProfile({ goal: goal ?? "muscle", days: d, kit, plan: plan.slug });
    router.push(`/plan/${plan.slug}/${plan.days[0].id}`);
  }

  return (
    <main className="stage">
      <div key={step} className="stage__frame" data-dir={dir || undefined}>
        <div className="stage__hero hero hero--step">
          <Photo className="hero__photo" name={PHOTO[step]} w={720} h={900} priority />
          <div className="hero__top">
            {step === 0 ? (
              <Link href="/" className="round-btn" aria-label="Back to home">
                <ChevronLeft size={22} />
              </Link>
            ) : (
              <button type="button" className="round-btn" aria-label="Previous question" onClick={() => go(step - 1)}>
                <ChevronLeft size={22} />
              </button>
            )}
            <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
              {[0, 1, 2].map((i) => (
                <span key={i} data-on={i <= step || undefined} data-current={i === step || undefined} />
              ))}
            </div>
            <Brand compact />
          </div>
          <div className="hero__text">
            <p className="hero__kicker">Question {step + 1} of 3</p>
            <h1 className="display hero__title">{TITLES[step]}</h1>
          </div>
        </div>

        <div className="stage__body">
          {step === 0 && (
            <ul className="choice-list">
              {(Object.keys(GOALS) as Goal[]).map((g) => (
                <li key={g}>
                  <Choice
                    title={GOALS[g].label}
                    sub={GOALS[g].sub}
                    selected={goal === g}
                    onPick={() => {
                      setGoal(g);
                      go(1);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}

          {step === 1 && (
            <>
              <div className="day-count" role="group" aria-label="Days a week">
                {DAY_CHOICES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="day-count__btn"
                    aria-pressed={days === d}
                    onClick={() => {
                      setDays(d);
                      go(2);
                    }}
                  >
                    <span className="day-count__n">{d}</span>
                    <span className="day-count__label">days</span>
                  </button>
                ))}
              </div>
              <ul className="split-hints">
                {DAY_CHOICES.map((d) => (
                  <li key={d} data-on={days === d || undefined}>
                    <strong>{d} days</strong> {findPlan(planFor(d))!.title}
                  </li>
                ))}
              </ul>
            </>
          )}

          {step === 2 && (
            <ul className="choice-list">
              {(Object.keys(KITS) as Kit[]).map((k) => (
                <li key={k}>
                  <Choice title={KITS[k].label} sub={KITS[k].sub} selected={profile?.kit === k} onPick={() => finish(k)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {/* fetch the next question's photo early, so it is there when the step changes */}
      {step < PHOTO.length - 1 && (
        <div hidden>
          <Photo name={PHOTO[step + 1]} w={720} h={900} priority />
        </div>
      )}
    </main>
  );
}

function Choice({ title, sub, selected, onPick }: { title: string; sub: string; selected: boolean; onPick: () => void }) {
  return (
    <button type="button" className="choice" aria-pressed={selected} onClick={onPick}>
      <span className="choice__text">
        <span className="choice__title">{title}</span>
        <span className="choice__sub">{sub}</span>
      </span>
      <ArrowRight size={20} className="choice__arrow" />
    </button>
  );
}
