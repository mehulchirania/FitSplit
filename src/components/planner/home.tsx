"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/app/icons";
import { Photo } from "@/components/flow/photo";
import type { IndexedExercise } from "@/lib/catalog";
import { DAY_PHOTO, PLAN_PHOTO } from "@/lib/photos";
import { PLANS } from "@/lib/plans";
import { dayKey, useSaved } from "@/lib/store";
import { GOALS, KITS, buildSession, nextDay, profilePlan, sessionMinutes, type Profile } from "@/lib/trainer";
import { ExerciseSearch } from "./exercise-search";
import { ExerciseSheet } from "./exercise-sheet";
import { Brand } from "./site-frame";

export function Home({ index }: { index: IndexedExercise[] }) {
  const [open, setOpen] = useState<IndexedExercise | null>(null);
  const saved = useSaved();
  const { profile } = saved;

  return (
    <main className="home">
      <header className="home__top">
        <Brand />
        {profile && (
          <Link href="/start" className="home__edit">
            Change answers
          </Link>
        )}
      </header>

      {profile ? <Today index={index} profile={profile} saved={saved} /> : <Intro />}

      <section aria-labelledby="plans-title" className="home__plans">
        <h2 id="plans-title" className="section-title">
          {profile ? "Switch to another split" : "Or pick a split yourself"}
        </h2>
        <ul className="plan-grid">
          {PLANS.map((plan, i) => (
            <li key={plan.slug} className={i === 0 ? "plan-grid__lead" : undefined}>
              <Link className="plan-card" href={`/plan/${plan.slug}`}>
                <Photo className="plan-card__photo" name={PLAN_PHOTO[plan.slug]} w={720} h={i === 0 ? 480 : 360} priority={i < 2} />
                <span className="plan-card__body">
                  <span className="plan-card__title">{plan.title}</span>
                  <span className="plan-card__meta">
                    {plan.days.length === 1 ? "One session" : plan.days.map((d) => d.title).join(" · ")}
                  </span>
                  <span className="plan-card__freq">{plan.frequency}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home__search" aria-labelledby="search-title">
        <h2 id="search-title" className="section-title">Look up an exercise</h2>
        <ExerciseSearch index={index} onOpen={setOpen} />
      </section>

      <ExerciseSheet exercise={open} onClose={() => setOpen(null)} />
    </main>
  );

}

function Today({ index, profile: p, saved }: { index: IndexedExercise[]; profile: Profile; saved: ReturnType<typeof useSaved> }) {
  const plan = profilePlan(p);
  const day = nextDay(plan, saved.last);
  const slots = buildSession(day, index, p, saved.swaps[dayKey(plan.slug, day.id)]);
  return (
    <section className="today" aria-labelledby="today-title">
      <Link href={`/plan/${plan.slug}/${day.id}`} className="today__card">
        <Photo className="today__photo" name={DAY_PHOTO[day.id]} w={720} h={520} priority />
        <span className="today__body">
          <span className="today__kicker">Today · {plan.title}</span>
          <h1 id="today-title" className="display today__title">{day.title} day</h1>
          <span className="today__meta">
            {slots.length} exercises · about {sessionMinutes(slots)} min
          </span>
          <span className="btn btn--primary today__cta">
            See today&rsquo;s session <ArrowRight size={20} />
          </span>
        </span>
      </Link>
      <p className="today__profile">
        {GOALS[p.goal].label} · {p.days} days a week · {KITS[p.kit].label}
      </p>
    </section>
  );
}

function Intro() {
  return (
    <section className="home__intro">
      <h1 className="display">Your trainer, minus the invoice.</h1>
      <p>Answer three questions and get a routine with the exercises, sets, reps and rest worked out for you.</p>
      <Link href="/start" className="btn btn--primary home__start">
        Get my routine <ArrowRight size={20} />
      </Link>
      <p className="home__note">Takes 20 seconds. No account.</p>
    </section>
  );
}
