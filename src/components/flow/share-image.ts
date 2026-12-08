import { photoUrl } from "@/lib/photos";

type Session = {
  plan: string;
  title: string;
  minutes: number;
  exercises: string[];
  photo: Parameters<typeof photoUrl>[0];
};

const W = 1080;
const H = 1350;
// Canvas cannot read CSS variables; these mirror tokens.json (ink 950, ink 50, ink 300, ember 500).
const INK = "#0B0B0D";
const FG = "#F5F5F7";
const MUTED = "#A9A9B4";
const EMBER = "#FF8A3D";

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** The display face as the page loaded it (next/font gives it a generated family name). */
function displayFamily() {
  const h1 = document.querySelector(".display");
  return h1 ? getComputedStyle(h1).fontFamily : "system-ui, sans-serif";
}

async function draw(session: Session) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);

  const photo = await loadImage(photoUrl(session.photo, W / 2, 680 / 2));
  if (photo) ctx.drawImage(photo, 0, 0, W, 680);
  const scrim = ctx.createLinearGradient(0, 200, 0, 700);
  scrim.addColorStop(0, "rgb(11 11 13 / 0)");
  scrim.addColorStop(1, INK);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, 700);

  const display = displayFamily();
  const x = 80;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = EMBER;
  ctx.font = `600 34px ${display}`;
  ctx.fillText(session.plan.toUpperCase(), x, 560);
  ctx.fillStyle = FG;
  ctx.font = `800 104px ${display}`;
  ctx.fillText(session.title, x, 670);

  ctx.fillStyle = MUTED;
  ctx.font = "500 34px system-ui, sans-serif";
  ctx.fillText(`${session.exercises.length} exercises · about ${session.minutes} min`, x, 730);

  const max = 9;
  const shown = session.exercises.slice(0, max);
  ctx.font = "500 40px system-ui, sans-serif";
  shown.forEach((name, i) => {
    const y = 830 + i * 58;
    ctx.fillStyle = EMBER;
    ctx.fillRect(x, y - 14, 10, 10);
    ctx.fillStyle = FG;
    let label = name;
    while (ctx.measureText(label).width > W - x * 2 - 40 && label.length > 4) label = `${label.slice(0, -2).trimEnd()}…`;
    ctx.fillText(label, x + 34, y);
  });
  if (session.exercises.length > max) {
    ctx.fillStyle = MUTED;
    ctx.fillText(`and ${session.exercises.length - max} more`, x + 34, 830 + max * 58);
  }

  ctx.fillStyle = MUTED;
  ctx.font = "500 28px system-ui, sans-serif";
  ctx.fillText("Built with FitSplit", x, H - 64);

  return new Promise<Blob | null>((resolve) => {
    try {
      canvas.toBlob(resolve, "image/png");
    } catch {
      resolve(null);
    }
  });
}

/** Share the session as a picture: the share sheet where files can be shared, a download elsewhere. */
export async function shareSession(session: Session): Promise<"shared" | "downloaded" | "cancelled" | "failed"> {
  const blob = await draw(session);
  if (!blob) return "failed";
  const file = new File([blob], `fitsplit-${session.title.toLowerCase().replace(/\W+/g, "-")}.png`, { type: "image/png" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `${session.plan}: ${session.title}` });
      return "shared";
    } catch (err) {
      return err instanceof DOMException && err.name === "AbortError" ? "cancelled" : "failed";
    }
  }

  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}
