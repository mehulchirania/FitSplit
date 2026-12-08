import { photoUrl } from "@/lib/photos";

type Name = Parameters<typeof photoUrl>[0];

/** An Unsplash mood photo. Decorative: the text beside or over it says what it is. */
export function Photo({
  name,
  w,
  h,
  priority = false,
  className
}: {
  name: Name;
  /** The largest CSS size it is shown at. */
  w: number;
  h: number;
  priority?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Unsplash resizes and compresses at the source
    <img
      className={className}
      src={photoUrl(name, w, h)}
      srcSet={`${photoUrl(name, Math.round(w / 2), Math.round(h / 2))} ${w}w, ${photoUrl(name, w, h)} ${w * 2}w`}
      sizes={w < 400 ? `${w}px` : `(min-width: 1024px) ${Math.min(w, 720)}px, 100vw`}
      alt=""
      width={w}
      height={h}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
    />
  );
}
