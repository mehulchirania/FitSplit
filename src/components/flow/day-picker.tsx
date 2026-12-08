"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { DAY_PHOTO, PLAN_PHOTO } from "@/lib/photos";
import { useSaved } from "@/lib/store";
import { nextDay } from "@/lib/trainer";
import { BOXES, PLANS, type Plan } from "@/lib/plans";
import { Brand } from "@/components/planner/site-frame";
import { Photo } from "./photo";

/** Step 2: which day of the plan. The day after the one last opened is suggested. */
export function DayPicker({ plan }: { plan: Plan }) {
  const saved = useSaved();
  const [switching, setSwitching] = useState(false);

  const visited = saved.last?.plan === plan.slug;
  const next = nextDay(plan, saved.last);

  return (
    <main className="stage">
      <div className="stage__frame">
        <div className="stage__hero hero">
          <Photo
            className="hero__photo"
            name={PLAN_PHOTO[plan.slug]}
            w={720}
            h={900}
            priority
          />
          <div className="hero__top">
            <Link href="/" className="round-btn" aria-label="All plans">
              <ChevronLeft size={22} />
            </Link>
            <Brand className="hero__brand" />
          </div>
          <div className="hero__text">
            <p className="hero__kicker">{plan.frequency}</p>
            <h1 className="display hero__title">{plan.title}</h1>
            <p className="hero__sub">{plan.summary}</p>
          </div>
        </div>

        <div className="stage__body">
          <h2 className="section-title">
            {plan.days.length > 1 ? "Which day is it?" : "Your session"}
          </h2>
          <ul className="day-list">
            {plan.days.map((d) => {
              const isNext = d.id === next.id && plan.days.length > 1;
              return (
                <li key={d.id}>
                  <Link
                    className="day-option"
                    data-next={isNext || undefined}
                    href={`/plan/${plan.slug}/${d.id}`}
                  >
                    <Photo
                      className="day-option__photo"
                      name={DAY_PHOTO[d.id]}
                      w={72}
                      h={72}
                    />
                    <span className="day-option__text">
                      <span className="day-option__title">
                        {d.title}
                        {isNext && (
                          <span className="day-option__tag">
                            {visited ? "Up next" : "Start here"}
                          </span>
                        )}
                      </span>
                      <span className="day-option__meta">
                        {d.boxes.map((b) => BOXES[b]).join(", ")}
                      </span>
                    </span>
                    <ArrowRight size={20} className="day-option__arrow" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="btn btn--ghost btn--wide"
            onClick={() => setSwitching(true)}
          >
            Change plan
          </button>
        </div>
      </div>

      <Sheet open={switching} onOpenChange={setSwitching} title="Change plan">
        <ul className="plan-switch">
          {PLANS.map((p) => (
            <li key={p.slug}>
              <Link
                className="plan-switch__row"
                href={`/plan/${p.slug}`}
                aria-current={p.slug === plan.slug ? "page" : undefined}
                onClick={() => setSwitching(false)}
              >
                <Photo
                  className="plan-switch__photo"
                  name={PLAN_PHOTO[p.slug]}
                  w={56}
                  h={56}
                />
                <span>
                  <span className="plan-switch__title">{p.title}</span>
                  <span className="plan-switch__meta">{p.frequency}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </main>
  );
}
