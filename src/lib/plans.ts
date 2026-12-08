/**
 * Workout plans as the app offers them: a plan is a list of days, a day is a list of muscle
 * boxes, and the person picks their own exercises from each box. No sets, accounts or logs.
 */

export const BOXES = {
  chest: "Chest",
  shoulders: "Front and side delts",
  triceps: "Triceps",
  lats: "Lats",
  "upper-back": "Upper back",
  "rear-delts": "Rear delts",
  traps: "Traps",
  biceps: "Biceps",
  forearms: "Forearms",
  quads: "Quads",
  hamstrings: "Hamstrings",
  glutes: "Glutes",
  calves: "Calves",
  abs: "Abs and obliques",
  "lower-back": "Lower back"
} as const;

export type BoxKey = keyof typeof BOXES;

type PlanDay = { id: string; title: string; boxes: BoxKey[] };
type Tint = "coral" | "blue" | "teal" | "amber" | "indigo" | "berry";
export type Plan = { slug: string; tint: Tint; title: string; summary: string; frequency: string; days: PlanDay[] };

const day = (id: string, title: string, boxes: BoxKey[]): PlanDay => ({ id, title, boxes });

const PUSH = day("push", "Push", ["chest", "shoulders", "triceps"]);
const PULL = day("pull", "Pull", ["lats", "upper-back", "rear-delts", "traps", "biceps", "forearms"]);
const LEGS = day("legs", "Legs", ["quads", "hamstrings", "glutes", "calves", "abs"]);
const UPPER = day("upper", "Upper", ["chest", "lats", "upper-back", "shoulders", "biceps", "triceps"]);
const LOWER = day("lower", "Lower", ["quads", "hamstrings", "glutes", "calves", "abs"]);

export const PLANS: Plan[] = [
  {
    slug: "push-pull-legs",
    tint: "coral",
    title: "Push Pull Legs",
    summary: "Pressing muscles, pulling muscles and legs each get their own day.",
    frequency: "3 or 6 days a week",
    days: [PUSH, PULL, LEGS]
  },
  {
    slug: "upper-lower",
    tint: "blue",
    title: "Upper Lower",
    summary: "Alternate upper body and lower body days.",
    frequency: "4 days a week",
    days: [UPPER, LOWER]
  },
  {
    slug: "full-body",
    tint: "teal",
    title: "Full Body",
    summary: "Train everything in one session.",
    frequency: "2 or 3 days a week",
    days: [day("full", "Full body", ["quads", "hamstrings", "chest", "lats", "upper-back", "shoulders", "biceps", "triceps", "abs"])]
  },
  {
    slug: "bro-split",
    tint: "amber",
    title: "Bro Split",
    summary: "One body part a day.",
    frequency: "5 days a week",
    days: [
      day("chest", "Chest", ["chest"]),
      day("back", "Back", ["lats", "upper-back", "traps", "lower-back"]),
      day("shoulders", "Shoulders", ["shoulders", "rear-delts", "traps"]),
      day("arms", "Arms", ["biceps", "triceps", "forearms"]),
      LEGS
    ]
  },
  {
    slug: "arnold-split",
    tint: "indigo",
    title: "Arnold Split",
    summary: "Chest with back, shoulders with arms, then legs.",
    frequency: "6 days a week",
    days: [
      day("chest-back", "Chest and back", ["chest", "lats", "upper-back"]),
      day("shoulders-arms", "Shoulders and arms", ["shoulders", "rear-delts", "biceps", "triceps", "forearms"]),
      LEGS
    ]
  },
  {
    slug: "ppl-upper-lower",
    tint: "berry",
    title: "PPL + Upper Lower",
    summary: "Push, pull and legs, then one upper and one lower day.",
    frequency: "5 days a week",
    days: [PUSH, PULL, LEGS, UPPER, LOWER]
  }
];

export const findPlan = (slug: string) => PLANS.find((p) => p.slug === slug);
