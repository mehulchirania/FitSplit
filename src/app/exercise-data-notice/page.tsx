import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { PageBar } from "@/components/planner/site-frame";

export const dynamic = "force-static";
export const metadata = { title: "Exercise data notice | FitSplit" };

// Read at build time: the page is static, so NOTICE.md stays the single source.
const notice = readFileSync(join(process.cwd(), "src/data/exercises/NOTICE.md"), "utf8");
// The page draws its own title, so drop the file's first heading.
const body = notice.replace(/^# .*\s+/, "");

export default function ExerciseDataNoticePage() {
  return (
    <>
      <PageBar>
        <Link href="/about">About</Link>
      </PageBar>
      <main className="notice-page">
        <h1 className="notice-page__title">Exercise dataset notice</h1>
        <pre className="notice-page__body">{body}</pre>
      </main>
    </>
  );
}
