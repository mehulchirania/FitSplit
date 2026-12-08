import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SessionFlow } from "@/components/flow/session-flow";
import { SiteFrame } from "@/components/planner/site-frame";
import { exerciseIndex } from "@/lib/catalog";
import { findPlan } from "@/lib/plans";

type Props = { params: Promise<{ plan: string; day: string }> };

async function find(params: Props["params"]) {
  const { plan: slug, day: dayId } = await params;
  const plan = findPlan(slug);
  const day = plan?.days.find((d) => d.id === dayId);
  return plan && day ? { plan, day } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  return found ? { title: `${found.day.title} day, ${found.plan.title} | FitSplit`, description: found.plan.summary } : {};
}

export default async function DayPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();

  return (
    <SiteFrame footer={false}>
      <SessionFlow key={`${found.plan.slug}/${found.day.id}`} plan={found.plan} day={found.day} index={exerciseIndex} />
    </SiteFrame>
  );
}
