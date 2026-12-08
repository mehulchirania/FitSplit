import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DayPicker } from "@/components/flow/day-picker";
import { SiteFrame } from "@/components/planner/site-frame";
import { findPlan } from "@/lib/plans";

type Props = { params: Promise<{ plan: string }>; searchParams: Promise<{ day?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = findPlan((await params).plan);
  return plan ? { title: `${plan.title} | FitSplit`, description: plan.summary } : {};
}

export default async function PlanPage({ params, searchParams }: Props) {
  const plan = findPlan((await params).plan);
  if (!plan) notFound();
  // Old links carried the day as ?day=push.
  const { day } = await searchParams;
  if (day && plan.days.some((d) => d.id === day)) redirect(`/plan/${plan.slug}/${day}`);

  return (
    <SiteFrame>
      <DayPicker plan={plan} />
    </SiteFrame>
  );
}
