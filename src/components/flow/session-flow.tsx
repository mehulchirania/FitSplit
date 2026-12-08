"use client";

import { useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ChevronLeft, CloseIcon, ExternalIcon, SearchIcon, ShareIcon } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { Brand } from "@/components/planner/site-frame";
import { ExerciseSheet, exerciseMeta, useExerciseDetail } from "@/components/planner/exercise-sheet";
import type { IndexedExercise } from "@/lib/catalog";
import { BOX_PHOTO, DAY_PHOTO } from "@/lib/photos";
import { BOXES, type BoxKey, type Plan } from "@/lib/plans";
import { searchExercises } from "@/lib/search";
import { dayKey, rememberPlace, resetSwaps, swapSlot, useSaved } from "@/lib/store";
import {
  DEFAULT_PROFILE,
  GOAL_CUE,
  GOALS,
  KITS,
  buildSession,
  choicesFor,
  formatRest,
  nextDay,
  sessionMinutes,
  type Profile,
  type Slot
} from "@/lib/trainer";
import { Photo } from "./photo";
import { RestTimer } from "./rest-timer";
import { shareSession } from "./share-image";

type Day = Plan["days"][number];

const doseLine = (s: Slot) => `${s.dose.sets} × ${s.dose.reps}`;

/**
 * One day of the plan, as a trainer would hand it over: the session, then a guided walk through
 * it one exercise at a time, then done. `?ex=` holds the exercise so Back works as expected.
 */
export function SessionFlow({ plan, day, index }: { plan: Plan; day: Day; index: IndexedExercise[] }) {
  const params = useSearchParams();
  const saved = useSaved();
  const profile: Profile = saved.profile ?? { ...DEFAULT_PROFILE, plan: plan.slug };
  const key = dayKey(plan.slug, day.id);
  const swaps = saved.swaps[key];
  const slots = buildSession(day, index, profile, swaps);

  const raw = params.get("ex");
  const n = raw === null ? -1 : Number(raw);
  const pos = Number.isInteger(n) && n >= -1 && n <= slots.length ? n : -1;

  // Which way to slide: compare with the screen shown before this render. 0 on first paint.
  const [shown, setShown] = useState({ pos, dir: 0 });
  if (shown.pos !== pos) setShown({ pos, dir: pos > shown.pos ? 1 : -1 });

  const [open, setOpen] = useState<IndexedExercise | null>(null);

  useEffect(() => {
    rememberPlace(plan.slug, day.id);
  }, [plan.slug, day.id]);

  function go(to: number) {
    window.history.pushState(null, "", to < 0 ? window.location.pathname : `?ex=${to}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main className="stage">
      <div key={pos} className="stage__frame" data-dir={shown.dir || undefined}>
        {pos < 0 ? (
          <Overview
            plan={plan}
            day={day}
            slots={slots}
            index={index}
            profile={profile}
            hasProfile={Boolean(saved.profile)}
            swapped={Boolean(swaps && Object.keys(swaps).length)}
            onSwap={(slot, id) => swapSlot(key, slot, id)}
            onReset={() => resetSwaps(key)}
            onOpen={setOpen}
            onStart={() => go(0)}
          />
        ) : pos < slots.length ? (
          <Workout
            slot={slots[pos]}
            pos={pos}
            total={slots.length}
            next={slots[pos + 1]}
            profile={profile}
            onBack={() => go(pos - 1)}
            onNext={() => go(pos + 1)}
            onClose={() => go(-1)}
          />
        ) : (
          <Done plan={plan} day={day} slots={slots} />
        )}
      </div>

      {/* fetch the next exercise's photo early, so it is there when the step changes */}
      {pos < slots.length && (
        <div hidden>
          <Photo name={pos + 1 < slots.length ? BOX_PHOTO[slots[pos + 1].box] : DAY_PHOTO[day.id]} w={720} h={900} priority />
        </div>
      )}

      <ExerciseSheet exercise={open} onClose={() => setOpen(null)} />
    </main>
  );
}

function Thumb({ exercise, box, size }: { exercise: IndexedExercise; box: BoxKey; size: number }) {
  return (
    <span className="thumb" data-kind={exercise.image ? "drawing" : "photo"} style={{ width: size, height: size }}>
      {exercise.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- third-party wger drawing, already small
        <img src={exercise.image} alt="" loading="lazy" width={size} height={size} />
      ) : (
        <Photo name={BOX_PHOTO[box]} w={size} h={size} />
      )}
    </span>
  );
}

function Overview({
  plan,
  day,
  slots,
  index,
  profile,
  hasProfile,
  swapped,
  onSwap,
  onReset,
  onOpen,
  onStart
}: {
  plan: Plan;
  day: Day;
  slots: Slot[];
  index: IndexedExercise[];
  profile: Profile;
  hasProfile: boolean;
  swapped: boolean;
  onSwap: (slot: number, id: string) => void;
  onReset: () => void;
  onOpen: (e: IndexedExercise) => void;
  onStart: () => void;
}) {
  const [swapping, setSwapping] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [fresh, setFresh] = useState<number | null>(null);
  const minutes = sessionMinutes(slots);
  const title = `${day.title} day`;
  const lines = slots.map((s) => `${s.exercise.name}  ${doseLine(s)}`);

  async function share() {
    setStatus("");
    const result = await shareSession({ plan: plan.title, title, minutes, exercises: lines, photo: DAY_PHOTO[day.id] });
    if (result === "downloaded") setStatus("Image saved to your downloads");
    if (result === "failed") setStatus("Could not make the image in this browser");
  }

  async function copy() {
    const rows = slots.map((s) => `- ${s.exercise.name}: ${doseLine(s)}, rest ${formatRest(s.dose.rest)}`);
    try {
      await navigator.clipboard.writeText([`${plan.title}: ${title} (about ${minutes} min)`, ...rows].join("\n"));
      setStatus("Session copied");
    } catch {
      setStatus("Copy is blocked in this browser");
    }
  }

  return (
    <>
      <div className="stage__hero hero">
        <Photo className="hero__photo" name={DAY_PHOTO[day.id]} w={720} h={900} priority />
        <div className="hero__top">
          <Link href={`/plan/${plan.slug}`} className="round-btn" aria-label={`All ${plan.title} days`}>
            <ChevronLeft size={22} />
          </Link>
          <Brand className="hero__brand" />
        </div>
        <div className="hero__text">
          <p className="hero__kicker">{plan.title}</p>
          <h1 className="display hero__title">{title}</h1>
          <p className="hero__sub">
            {slots.length} exercises · about {minutes} min · {GOALS[profile.goal].label.toLowerCase()}
          </p>
        </div>
      </div>

      <div className="stage__body">
        {!hasProfile && (
          <Link href="/start" className="nudge">
            <span>
              <strong>Make it yours.</strong> This is a general muscle-building session for a full gym. Three questions
              fit it to your goal and equipment.
            </span>
            <ArrowRight size={20} />
          </Link>
        )}

        <ol className="slot-list">
          {slots.map((s, i) => (
            <li key={`${i}-${s.exercise.id}`} className="slot" data-fresh={fresh === i || undefined}>
              <button type="button" className="slot__main" onClick={() => onOpen(s.exercise)}>
                <span className="slot__num" aria-hidden="true">{i + 1}</span>
                <Thumb exercise={s.exercise} box={s.box} size={56} />
                <span className="slot__text">
                  <span className="slot__name">{s.exercise.name}</span>
                  <span className="slot__dose">
                    {doseLine(s)} <span aria-hidden="true">·</span> rest {formatRest(s.dose.rest)}
                  </span>
                  <span className="slot__box">{BOXES[s.box]}</span>
                </span>
              </button>
              <button type="button" className="btn btn--ghost btn--small slot__swap" onClick={() => setSwapping(i)}>
                Swap
              </button>
            </li>
          ))}
        </ol>

        <div className="summary-actions__row">
          <button type="button" className="btn btn--ghost" onClick={share}>
            <ShareIcon size={18} /> Share
          </button>
          <button type="button" className="btn btn--ghost" onClick={copy}>
            Copy
          </button>
        </div>
        <p className="status" role="status">{status}</p>
        {swapped && (
          <button
            type="button"
            className="link-btn overview__reset"
            onClick={() => {
              setFresh(null);
              onReset();
            }}
          >
            Go back to the suggested exercises
          </button>
        )}

        <nav className="summary-links" aria-label="Plan">
          <Link href={`/plan/${plan.slug}`}>Another day</Link>
          <Link href="/start">Change answers</Link>
        </nav>

        <div className="step-bar">
          <button type="button" className="btn btn--primary btn--grow" onClick={onStart}>
            Start workout <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <SwapSheet
        slot={swapping === null ? null : slots[swapping]}
        taken={new Set(slots.map((s) => s.exercise.id))}
        index={index}
        profile={profile}
        onClose={() => setSwapping(null)}
        onChoose={(id) => {
          if (swapping !== null) onSwap(swapping, id);
          setFresh(swapping);
          setSwapping(null);
        }}
      />
    </>
  );
}

function SwapSheet({
  slot,
  taken,
  index,
  profile,
  onClose,
  onChoose
}: {
  slot: Slot | null;
  taken: ReadonlySet<string>;
  index: IndexedExercise[];
  profile: Profile;
  onClose: () => void;
  onChoose: (id: string) => void;
}) {
  // Keeps the content on screen while the sheet animates closed.
  const [shown, setShown] = useState(slot);
  if (slot && slot !== shown) setShown(slot);
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  const choices = shown ? choicesFor(shown.box, index, profile.kit).filter((e) => !taken.has(e.id)) : [];
  const results = deferred.trim() ? searchExercises(choices, deferred, choices.length) : choices;

  return (
    <Sheet open={slot !== null} onOpenChange={(o) => !o && onClose()} title={shown ? `Swap ${shown.exercise.name}` : ""}>
      {shown && (
        <>
          <p className="sheet-note">
            Same muscle ({BOXES[shown.box].toLowerCase()}), suited to {KITS[profile.kit].label.toLowerCase()}. Sets and reps
            adjust to the new exercise.
          </p>
          {choices.length > 8 && (
            <label className="search__field search__field--sheet">
              <SearchIcon size={20} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${choices.length} options`}
                aria-label="Search options"
                enterKeyHint="search"
                autoComplete="off"
              />
            </label>
          )}
          {results.length === 0 && <p className="empty">Nothing else fits this muscle with your equipment.</p>}
          <ul className="rows">
            {results.slice(0, 60).map((e) => (
              <li key={e.id} className="row">
                <button type="button" className="row__open row__open--thumb" onClick={() => onChoose(e.id)}>
                  <Thumb exercise={e} box={shown.box} size={44} />
                  <span>
                    <span className="row__name">{e.name}</span>
                    <span className="row__meta">{exerciseMeta(e)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}

function Workout({
  slot,
  pos,
  total,
  next,
  profile,
  onBack,
  onNext,
  onClose
}: {
  slot: Slot;
  pos: number;
  total: number;
  next?: Slot;
  profile: Profile;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const { exercise: e, dose } = slot;
  const { ready, detail } = useExerciseDetail(e.id);
  const steps = detail?.steps ?? [];

  return (
    <>
      <div className="stage__hero hero hero--step">
        <Photo className="hero__photo" name={BOX_PHOTO[slot.box]} w={720} h={900} priority />
        <div className="hero__top">
          <button type="button" className="round-btn" aria-label="Back to the session" onClick={onClose}>
            <CloseIcon size={20} />
          </button>
          <div className="progress" role="progressbar" aria-label="Workout progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={pos + 1}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} data-on={i <= pos || undefined} data-current={i === pos || undefined} />
            ))}
          </div>
          <Brand compact />
        </div>
        <div className="hero__text">
          <p className="hero__kicker">
            {pos + 1} of {total} · {BOXES[slot.box]}
          </p>
          <h1 className="display hero__title hero__title--long">{e.name}</h1>
        </div>
      </div>

      <div className="stage__body">
        <dl className="dose">
          <div>
            <dt>Sets</dt>
            <dd>{dose.sets}</dd>
          </div>
          <div>
            <dt>{/ s$/.test(dose.reps) ? "Hold" : "Reps"}</dt>
            <dd>{dose.reps}</dd>
          </div>
          <div>
            <dt>Rest</dt>
            <dd>{formatRest(dose.rest)}</dd>
          </div>
        </dl>

        <RestTimer key={e.id} seconds={dose.rest} />

        <section className="coach" aria-labelledby="coach-title">
          <h2 id="coach-title" className="section-title">Coach&rsquo;s note</h2>
          <p>{GOAL_CUE[profile.goal]}</p>
        </section>

        <section className="howto" aria-labelledby="howto-title">
          <h2 id="howto-title" className="section-title">How to do it</h2>
          {e.image && (
            // eslint-disable-next-line @next/next/no-img-element -- third-party wger drawing
            <img className="detail__image" src={e.image} alt={`${e.name} position`} />
          )}
          {!ready && (
            <ul className="steps-skeleton" role="status" aria-label="Loading the steps">
              <li /><li /><li /><li />
            </ul>
          )}
          {ready && !detail && <p role="alert">Could not load the steps. Check your connection.</p>}
          {steps.length > 0 && (
            <ol className="detail__steps">
              {steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
          {detail?.videoUrl && (
            <a className="link-btn" href={detail.videoUrl} target="_blank" rel="noopener noreferrer">
              Watch a demo <ExternalIcon size={14} />
            </a>
          )}
        </section>

        <div className="step-bar">
          <button type="button" className="btn btn--ghost btn--icon" onClick={onBack} aria-label={pos === 0 ? "Back to the session" : "Previous exercise"}>
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="btn btn--primary btn--grow" onClick={onNext}>
            {next ? `Next: ${next.exercise.name}` : "Finish workout"}
          </button>
        </div>
      </div>
    </>
  );
}

function Done({ plan, day, slots }: { plan: Plan; day: Day; slots: Slot[] }) {
  const [status, setStatus] = useState("");
  const following = nextDay(plan, { plan: plan.slug, day: day.id });
  const minutes = sessionMinutes(slots);
  const title = `${day.title} day`;

  async function share() {
    setStatus("");
    const result = await shareSession({
      plan: plan.title,
      title: `${title} done`,
      minutes,
      exercises: slots.map((s) => `${s.exercise.name}  ${doseLine(s)}`),
      photo: DAY_PHOTO[day.id]
    });
    if (result === "downloaded") setStatus("Image saved to your downloads");
    if (result === "failed") setStatus("Could not make the image in this browser");
  }

  return (
    <>
      <div className="stage__hero hero">
        <Photo className="hero__photo" name={DAY_PHOTO[day.id]} w={720} h={900} priority />
        <div className="hero__top">
          <Link href="/" className="round-btn" aria-label="Home">
            <CloseIcon size={20} />
          </Link>
          <Brand className="hero__brand" />
        </div>
        <div className="hero__text">
          <p className="hero__kicker">{plan.title}</p>
          <h1 className="display hero__title">{title} done</h1>
          <p className="hero__sub">
            {slots.length} exercises, about {minutes} minutes. Eat some protein and sleep well.
          </p>
        </div>
      </div>

      <div className="stage__body">
        {plan.days.length > 1 && (
          <Link className="day-option" data-next href={`/plan/${plan.slug}/${following.id}`}>
            <Photo className="day-option__photo" name={DAY_PHOTO[following.id]} w={72} h={72} />
            <span className="day-option__text">
              <span className="day-option__title">
                {following.title}
                <span className="day-option__tag">Next time</span>
              </span>
              <span className="day-option__meta">Give these muscles a day or two before training them again.</span>
            </span>
            <ArrowRight size={20} className="day-option__arrow" />
          </Link>
        )}
        <button type="button" className="btn btn--primary btn--wide" onClick={share}>
          <ShareIcon size={20} /> Share as image
        </button>
        <p className="status" role="status">{status}</p>
        <nav className="summary-links" aria-label="After the workout">
          <Link href="/">Home</Link>
          <Link href={`/plan/${plan.slug}/${day.id}`}>See the session again</Link>
        </nav>
      </div>
    </>
  );
}
