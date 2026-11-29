"use client";

import { useRef } from "react";

/** "Best Sellers" heading row + horizontally snapping product track with prev/next arrows. */
export default function ProductRail({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);

  function slide(dir: number) {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    el.scrollBy({ left: dir * (first.offsetWidth + 22), behavior: "smooth" });
  }

  return (
    <>
      <div className="mb-7 flex items-center justify-between gap-[26px]">
        <h2 className="whitespace-nowrap font-serif text-[30px] font-normal text-foreground sm:text-4xl">{title}</h2>
        <div className="hidden h-px flex-1 bg-border md:block" />
        <span className="hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.28em] text-ink-muted md:block">
          {subtitle}
        </span>
        <div className="flex gap-2">
          {[
            { dir: -1, label: "Previous", glyph: "‹" },
            { dir: 1, label: "Next", glyph: "›" },
          ].map((b) => (
            <button
              key={b.dir}
              type="button"
              aria-label={b.label}
              onClick={() => slide(b.dir)}
              className="grid h-[30px] w-[30px] place-items-center rounded-full border border-foreground text-foreground transition hover:bg-foreground hover:text-white"
            >
              {b.glyph}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={track}
        className="no-scrollbar grid snap-x snap-mandatory auto-cols-[calc((100%-22px)/2)] grid-flow-col gap-[22px] overflow-x-auto scroll-smooth md:auto-cols-[calc((100%-2*22px)/3)] lg:auto-cols-[calc((100%-4*22px)/5)] [&>*]:snap-start"
      >
        {children}
      </div>
    </>
  );
}
