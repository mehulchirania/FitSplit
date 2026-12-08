import { Home } from "@/components/planner/home";
import { SiteFrame } from "@/components/planner/site-frame";
import { exerciseIndex } from "@/lib/catalog";

export default function HomePage() {
  return (
    <SiteFrame>
      <Home index={exerciseIndex} />
    </SiteFrame>
  );
}
