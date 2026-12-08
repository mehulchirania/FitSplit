import type { Metadata } from "next";
import { Setup } from "@/components/flow/setup";
import { SiteFrame } from "@/components/planner/site-frame";

export const metadata: Metadata = {
  title: "Get your routine | FitSplit",
  description: "Three questions: your goal, how often you can train and what equipment you have."
};

export default function StartPage() {
  return (
    <SiteFrame footer={false}>
      <Setup />
    </SiteFrame>
  );
}
