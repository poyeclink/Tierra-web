import Image from "next/image";
import { icon, ICON_RATIO } from "@/presentation/content/home";

/** Down chevron that nudges to say "scroll". Decorative: the link label carries the meaning. */
export function ScrollChevron({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-5 animate-nudge text-aqua ${className}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Coffee-machine button that jumps to the next section, with a chevron under it.
 * A plain anchor: the smooth scroll comes from html { scroll-behavior: smooth } (globals.css),
 * which is turned off for reduced motion.
 */
export function ScrollCue({
  href,
  label,
  text = "Desliza para bajar",
  className = "",
}: {
  href: string;
  label: string;
  /** Visible hint under the chevron, so people know the page continues. */
  text?: string;
  className?: string;
}) {
  return (
    <a href={href} aria-label={label} className={`group flex flex-col items-center gap-2 ${className}`}>
      <span className="grid size-16 place-items-center rounded-full bg-canvas shadow-[0_20px_50px_-24px_var(--color-text)] transition-transform duration-700 ease-calm group-hover:-translate-y-1 sm:size-18">
        <Image
          src={icon("cafetera-espresso")}
          alt=""
          width={36}
          height={Math.round(36 / ICON_RATIO)}
          unoptimized
          className="h-auto w-9 max-w-none"
        />
      </span>
      <ScrollChevron />
      <span className="text-[0.65rem] font-medium tracking-[0.3em] text-ink-muted uppercase">{text}</span>
    </a>
  );
}

/** Between sections: a chevron and "Desliza para bajar" that link to the next section. */
export function SectionHint({ href, label }: { href: string; label: string }) {
  return (
    <div className="flex justify-center py-10 sm:py-14">
      <a
        href={href}
        aria-label={label}
        className="group flex flex-col items-center gap-2 text-[0.65rem] font-medium tracking-[0.3em] text-ink-muted uppercase transition-colors hover:text-ink"
      >
        <ScrollChevron />
        <span>Desliza para bajar</span>
      </a>
    </div>
  );
}
