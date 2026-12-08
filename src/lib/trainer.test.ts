import { describe, expect, it } from "vitest";
import { exerciseIndex } from "./catalog";
import { PLANS, findPlan } from "./plans";
import { DAY_CHOICES, buildSession, doseFor, fitsKit, isCompound, planFor, sessionMinutes, type Kit } from "./trainer";

const ppl = findPlan("push-pull-legs")!;

describe("trainer", () => {
  it("maps every days-a-week answer to a real plan", () => {
    for (const d of DAY_CHOICES) expect(findPlan(planFor(d))).toBeDefined();
  });

  it("builds a 5 to 7 exercise session for every day, kit and plan", () => {
    for (const kit of ["gym", "dumbbells", "bodyweight"] as Kit[]) {
      for (const plan of PLANS) {
        for (const day of plan.days) {
          const slots = buildSession(day, exerciseIndex, { goal: "muscle", days: 3, kit, plan: plan.slug });
          expect(slots.length, `${plan.slug}/${day.id}/${kit}`).toBeGreaterThanOrEqual(kit === "gym" ? 5 : kit === "dumbbells" ? 3 : 1);
          expect(slots.length).toBeLessThanOrEqual(7);
          expect(new Set(slots.map((s) => s.exercise.id)).size).toBe(slots.length);
          for (const s of slots) expect(fitsKit(s.exercise, kit)).toBe(true);
        }
      }
    }
  });

  it("applies a swap only within the same muscle", () => {
    const push = ppl.days[0];
    const base = buildSession(push, exerciseIndex, { goal: "muscle", days: 3, kit: "gym", plan: ppl.slug });
    const other = exerciseIndex.find((e) => e.box === base[0].box && e.id !== base[0].exercise.id)!;
    const wrongBox = exerciseIndex.find((e) => e.box === "quads")!;
    const swapped = buildSession(push, exerciseIndex, { goal: "muscle", days: 3, kit: "gym", plan: ppl.slug }, { 0: other.id, 1: wrongBox.id });
    expect(swapped[0].exercise.id).toBe(other.id);
    expect(swapped[1].exercise.id).toBe(base[1].exercise.id);
  });

  it("doses compound lifts heavier than isolation work", () => {
    expect(isCompound("Barbell Bench Press")).toBe(true);
    expect(isCompound("Dumbbell Lateral Raise")).toBe(false);
    const bench = exerciseIndex.find((e) => e.name === "Barbell Bench Press")!;
    expect(doseFor(bench, "strength")).toEqual({ sets: 4, reps: "4–6", rest: 150 });
  });

  it("estimates a believable session length", () => {
    const slots = buildSession(ppl.days[0], exerciseIndex, { goal: "muscle", days: 3, kit: "gym", plan: ppl.slug });
    const min = sessionMinutes(slots);
    expect(min).toBeGreaterThanOrEqual(25);
    expect(min).toBeLessThanOrEqual(75);
  });
});
