/**
 * The trainer: turns three answers (goal, days a week, equipment) into a plan, and a plan day
 * into a ready session with sets, reps and rest. Pure functions; nothing here is logged.
 */
import type { Equipment, IndexedExercise } from "./catalog";
import { findPlan, type BoxKey, type Plan } from "./plans";

export type Goal = "strength" | "muscle" | "general";
export type Kit = "gym" | "dumbbells" | "bodyweight";
export type Profile = { goal: Goal; days: number; kit: Kit; plan: string };

export const GOALS: Record<Goal, { label: string; sub: string }> = {
  strength: { label: "Get stronger", sub: "Heavier weights, fewer reps, longer rests" },
  muscle: { label: "Build muscle", sub: "Moderate weights in the 8 to 12 rep range" },
  general: { label: "Get fit", sub: "Lighter weights, more reps, short rests" }
};

export const KITS: Record<Kit, { label: string; sub: string }> = {
  gym: { label: "Full gym", sub: "Barbells, machines and cables" },
  dumbbells: { label: "Dumbbells", sub: "A pair of dumbbells, a bench helps" },
  bodyweight: { label: "No equipment", sub: "Just you and the floor" }
};

export const DAY_CHOICES = [2, 3, 4, 5, 6] as const;

/** Which split suits how often someone can train. */
export function planFor(days: number) {
  if (days <= 2) return "full-body";
  if (days === 4) return "upper-lower";
  if (days === 5) return "ppl-upper-lower";
  return "push-pull-legs";
}

/** Used until someone answers the questions. */
export const DEFAULT_PROFILE: Profile = { goal: "muscle", days: 3, kit: "gym", plan: "push-pull-legs" };

const KIT_EQUIPMENT: Record<Kit, readonly Equipment[]> = {
  gym: ["barbell", "dumbbell", "cable", "machine", "bodyweight", "other"],
  dumbbells: ["dumbbell", "bodyweight"],
  bodyweight: ["bodyweight"]
};

export const fitsKit = (e: IndexedExercise, kit: Kit) => KIT_EQUIPMENT[kit].includes(e.equipment);

const ISOLATION = /\b(fly|flye|raise|curl|extension|kickback|pushdown|pullover|shrug|crunch|calf|plank|twist)/i;
const COMPOUND = /\b(press|squat|deadlift|row|pull[- ]?up|chin[- ]?up|dip|lunge|thrust|clean|push[- ]?up|step[- ]?up|pulldown|hinge|swing)/i;

/** Big multi-joint lifts get the heavier, longer-rest prescription and go first. */
export const isCompound = (name: string) => !ISOLATION.test(name) && COMPOUND.test(name);

export type Dose = { sets: number; reps: string; rest: number };

const DOSES: Record<Goal, { compound: Dose; isolation: Dose }> = {
  strength: { compound: { sets: 4, reps: "4–6", rest: 150 }, isolation: { sets: 3, reps: "8–10", rest: 90 } },
  muscle: { compound: { sets: 3, reps: "8–12", rest: 90 }, isolation: { sets: 3, reps: "10–15", rest: 60 } },
  general: { compound: { sets: 3, reps: "10–12", rest: 60 }, isolation: { sets: 2, reps: "12–15", rest: 45 } }
};

export function doseFor(e: IndexedExercise, goal: Goal): Dose {
  const d = DOSES[goal][isCompound(e.name) ? "compound" : "isolation"];
  // Holds like planks are timed, not counted.
  return /plank|hold|hang\b/i.test(e.name) ? { ...d, reps: goal === "strength" ? "30–45 s" : "30–60 s" } : d;
}

export type Slot = { box: BoxKey; exercise: IndexedExercise; dose: Dose };
export type Swaps = Record<number, string>;

/** Stretches, drills and advanced skills a trainer would not hand out as a working set. */
const SKIP = /stretch|circles?(?![a-z])|boxing|wipers|handstand|potty|mobility|muscle[- ]?up|planche|lever|one[- ]arm|sissy|jump|isometric/i;
/** Small muscles where a curl or raise beats a compound lift. */
const ISOLATION_FIRST = new Set<BoxKey>(["biceps", "calves", "abs", "rear-delts", "forearms", "traps"]);
/** Left out of busy days; still there to swap in from search. */
const MINOR = new Set<BoxKey>(["forearms", "traps", "lower-back"]);

/**
 * What a coach reaches for first, best first. Each kit takes the first names it can do; names
 * missing from the library are ignored. Everything else follows in popularity order.
 */
const PREFERRED: Record<BoxKey, string[]> = {
  chest: ["Barbell Bench Press", "Pec Deck Fly", "Incline Dumbbell Press", "Cable Crossover", "Dumbbell bench press", "Dumbbell fly", "Push-Ups", "Incline push-up", "Decline push-up", "Chest dip"],
  shoulders: ["Overhead Press", "Dumbbell Lateral Raise", "Dumbbell seated shoulder press", "Arnold Press", "Dumbbell Front Raise"],
  triceps: ["Close Grip Bench Press", "Tricep Pushdown (Straight Bar)", "Rope Pushdown", "Overhead Tricep Extension", "Skull Crushers", "Dumbbell Kickbacks", "Tricep Dips", "Diamond push-up", "Close-grip push-up", "Bench dip (knees bent)"],
  lats: ["Pull-Ups", "Lat Pulldown", "Chin-Ups", "Straight Arm Pulldown", "Bench pull-ups"],
  "upper-back": ["Barbell Row", "Seated Cable Row", "Single Arm Dumbbell Row", "Chest Supported Row", "Dumbbell bent over row", "Inverted row", "Bodyweight standing row (with towel)"],
  "rear-delts": ["Face Pull", "Reverse Pec Deck", "Dumbbell rear fly", "Dumbbell reverse fly", "Elbow lift - reverse push-up"],
  traps: ["Barbell Shrugs", "Dumbbell shrug"],
  biceps: ["Barbell Curl", "Incline Dumbbell Curl", "Hammer Curl", "Dumbbell biceps curl", "Concentration Curl", "Biceps narrow pull-ups"],
  forearms: ["Wrist Curl", "Reverse Wrist Curl"],
  quads: ["Barbell Squat", "Leg Press", "Leg Extension", "Goblet Squat", "Dumbbell squat", "Bulgarian Split Squats", "Walking Lunges", "Split squats"],
  hamstrings: ["Romanian Deadlift", "Lying Leg Curl", "Seated Leg Curl", "Dumbbell romanian deadlift", "Dumbbell single leg deadlift", "Single leg platform slide", "Glute-ham raise"],
  glutes: ["Hip Thrust", "Barbell Hip Thrust", "Barbell glute bridge", "Dumbbell step-up", "Dumbbell rear lunge", "Glute bridge march", "Low glute bridge on floor", "Single leg bridge with outstretched leg"],
  calves: ["Standing Calf Raises", "Seated Calf Raise", "Dumbbell standing calf raise", "Bodyweight standing calf raise", "Standing calf raise (on a staircase)", "Donkey calf raise"],
  abs: ["Cable Crunch", "Hanging leg raise", "Dead bug", "Reverse crunch", "Crunch floor", "Plank"],
  "lower-back": ["Back Extension", "Hyperextension", "Superman"]
};

/** Borrowed from a neighbouring muscle when nothing in the box suits the equipment. */
const STAND_INS: Partial<Record<BoxKey, string[]>> = {
  shoulders: ["Pike-to-cobra push-up", "Shoulder tap push-up"],
  "rear-delts": ["Elbow lift - reverse push-up"],
  traps: ["Scapular pull-up"]
};

const isStandIn = (box: BoxKey, e: IndexedExercise) => STAND_INS[box]?.some((n) => n.toLowerCase() === e.name.toLowerCase()) ?? false;

const rankIn = (box: BoxKey) => {
  const names = PREFERRED[box].map((n) => n.toLowerCase());
  return (e: IndexedExercise) => {
    const i = names.indexOf(e.name.toLowerCase());
    return i < 0 ? Infinity : i;
  };
};

/** How many exercises each box gets: at least one each, extras to the first (bigger) muscles. */
function slotsPerBox(all: BoxKey[]) {
  const boxes = all.length > 4 ? all.filter((b) => !MINOR.has(b)) : all;
  const total = Math.min(Math.max(boxes.length, 5), 7);
  const counts = boxes.map(() => 0);
  for (let i = 0; i < total; i++) counts[i % boxes.length] += 1;
  return boxes.slice(0, total).map((box, i) => ({ box, count: counts[i] }));
}

/** Exercises for a box that suit this equipment: a coach's picks first, then by popularity. */
export function choicesFor(box: BoxKey, index: IndexedExercise[], kit: Kit) {
  const rank = rankIn(box);
  // Array.sort is stable, so the index's popularity order holds among unranked ones.
  const fit = index.filter((e) => e.box === box && fitsKit(e, kit) && !SKIP.test(e.name)).sort((a, b) => rank(a) - rank(b));
  return fit.length ? fit : index.filter((e) => isStandIn(box, e) && fitsKit(e, kit));
}

/** The suggested session for one day, with the person's swaps applied by slot position. */
export function buildSession(day: Plan["days"][number], index: IndexedExercise[], profile: Profile, swaps: Swaps = {}): Slot[] {
  const byId = new Map(index.map((e) => [e.id, e]));
  const slots: Slot[] = [];
  for (const { box, count } of slotsPerBox(day.boxes)) {
    const choices = choicesFor(box, index, profile.kit);
    // Alternate compound and isolation, so a box with two slots is not two presses.
    const compound = choices.filter((e) => isCompound(e.name));
    const isolation = choices.filter((e) => !isCompound(e.name));
    const rank = rankIn(box);
    // Small muscles take curls and raises before any compound lift.
    const mixed = (ISOLATION_FIRST.has(box)
      ? [...isolation, ...compound]
      : Array.from({ length: Math.max(compound.length, isolation.length) }, (_, i) => [compound[i], isolation[i]]).flat()
    )
      .filter(Boolean)
      // A coach's pick of either kind beats an odd one that only fills the alternation.
      .sort((a, b) => Number(rank(a) === Infinity) - Number(rank(b) === Infinity));
    for (const e of mixed.slice(0, count)) slots.push({ box, exercise: e, dose: doseFor(e, profile.goal) });
  }
  return slots.map((slot, i) => {
    const swap = byId.get(swaps[i]);
    return swap && (swap.box === slot.box || isStandIn(slot.box, swap)) ? { ...slot, exercise: swap, dose: doseFor(swap, profile.goal) } : slot;
  });
}

/** Roughly 40 seconds of work per set plus the rest after it, rounded to 5 minutes. */
export function sessionMinutes(slots: Slot[]) {
  const seconds = slots.reduce((sum, s) => sum + s.dose.sets * (40 + s.dose.rest), 0);
  return Math.max(5, Math.round(seconds / 300) * 5);
}

/** The day after the one last opened, or the first day. */
export function nextDay(plan: Plan, last?: { plan: string; day: string }) {
  const i = last?.plan === plan.slug ? plan.days.findIndex((d) => d.id === last.day) : -1;
  return i >= 0 ? plan.days[(i + 1) % plan.days.length] : plan.days[0];
}

export const profilePlan = (profile: Profile) => findPlan(profile.plan) ?? findPlan(planFor(profile.days))!;

/** The one cue a trainer repeats every set, by goal. */
export const GOAL_CUE: Record<Goal, string> = {
  strength: "Pick a weight you could lift one or two more times at the end of each set. Rest fully before the next.",
  muscle: "Stop each set one or two reps before you'd fail. Lower the weight slowly, about two seconds down.",
  general: "Move with control and keep breathing. You should finish each set working hard, not straining."
};

export const formatRest = (seconds: number) =>
  seconds >= 60 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : `${seconds} s`;
