"use client";

import { useEffect, useState } from "react";
import { Sheet } from "@/components/app/sheet";
import { ExternalIcon } from "@/components/app/icons";
import type { ExerciseDetail, IndexedExercise } from "@/lib/catalog";
import { BOXES } from "@/lib/plans";

export const exerciseMeta = (e: IndexedExercise) =>
  [e.box ? BOXES[e.box] : "Conditioning", e.equipment === "other" ? "Other equipment" : e.equipment].join(", ");

/** The written steps for one exercise, fetched on demand. `ready` is false while loading. */
export function useExerciseDetail(id: string | undefined) {
  const [loaded, setLoaded] = useState<{ id: string; detail: ExerciseDetail | null } | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    fetch(`/api/exercises/${id}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<ExerciseDetail>) : null))
      .then((detail) => setLoaded({ id, detail }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ id, detail: null });
      });
    return () => controller.abort();
  }, [id]);

  const current = loaded && loaded.id === id ? loaded : null;
  return { ready: current !== null, detail: current?.detail ?? null };
}

/** How to do one exercise. Steps are fetched when opened so the page stays light. */
export function ExerciseSheet({
  exercise,
  onClose,
  action
}: {
  exercise: IndexedExercise | null;
  onClose: () => void;
  action?: React.ReactNode;
}) {
  // Keeps the content on screen while the sheet animates closed.
  const [shown, setShown] = useState(exercise);
  if (exercise && exercise !== shown) setShown(exercise);

  const { ready, detail } = useExerciseDetail(shown?.id);

  return (
    <Sheet open={exercise !== null} onOpenChange={(open) => !open && onClose()} title={shown?.name ?? ""} footer={action}>
      {shown && (
        <div className="detail">
          <p className="detail__meta">{exerciseMeta(shown)}</p>
          {shown.image && (
            // eslint-disable-next-line @next/next/no-img-element -- third-party wger picture, already small
            <img className="detail__image" src={shown.image} alt={`${shown.name} position`} />
          )}
          {!ready && (
            <ul className="steps-skeleton" role="status" aria-label="Loading instructions">
              <li /><li /><li /><li />
            </ul>
          )}
          {ready && !detail && <p role="alert">Could not load the instructions. Check your connection and open it again.</p>}
          {detail?.description && <p>{detail.description}</p>}
          {detail && detail.steps.length > 0 && (
            <ol className="detail__steps">
              {detail.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
          {detail?.videoUrl && (
            <a className="btn btn--quiet" href={detail.videoUrl} target="_blank" rel="noopener noreferrer">
              Watch tutorial <ExternalIcon size={16} />
            </a>
          )}
        </div>
      )}
    </Sheet>
  );
}
