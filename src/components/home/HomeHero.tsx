"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import RateListModal from "../RateListModal";

export type HeroSlideData = {
  id: string;
  eyebrow: string;
  /** Text before the first comma goes on line 1; the rest leads into the accent on line 2. */
  heading: string;
  accent: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  ctaHref: string;
  ctaLabel: string;
};

const AUTOPLAY_MS = 5500;

/** Fading hero slider: navy→slate gradient, copy on the left, photo masked in from the right. */
export default function HomeHero({ slides }: { slides: HeroSlideData[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [rateListOpen, setRateListOpen] = useState(false);

  const next = useCallback(() => setCurrent((i) => (i + 1) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [current, paused, next, slides.length]);

  return (
    <section
      className="relative overflow-hidden bg-[linear-gradient(100deg,#2a3760_0%,#34436d_38%,#5b6a92_70%,#8f9cc0_100%)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="grid [grid-template-areas:'stack']">
        {slides.map((slide, i) => {
          const active = i === current;
          const Heading = i === 0 ? "h1" : "h2";
          // "Ethnic Wear, Tailored For" + "You" → "Ethnic Wear," / "Tailored For You"
          const comma = slide.heading.indexOf(",");
          const line1 = comma === -1 ? slide.heading : slide.heading.slice(0, comma + 1);
          const line2 = comma === -1 ? "" : slide.heading.slice(comma + 1).trim();
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`relative grid min-h-[560px] grid-cols-1 transition-opacity duration-[900ms] ease-out [grid-area:stack] md:min-h-[520px] md:grid-cols-2 ${
                active ? "z-[1] opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {/* Photo: full-bleed behind the copy on phones, right half on desktop */}
              <div className="absolute inset-0 md:relative md:inset-auto md:order-2">
                <Image
                  src={slide.imageUrl}
                  alt={slide.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="object-cover object-[center_15%] md:object-[center_18%] md:[mask-image:linear-gradient(90deg,transparent_0,#000_22%)]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(26,35,66,0.35)_0%,rgba(26,35,66,0.55)_45%,rgba(26,35,66,0.85)_100%)] md:hidden" />
              </div>

              <div className="relative z-[2] self-end px-[6%] pb-20 pt-[70px] text-white md:order-1 md:self-center md:py-[90px] md:pl-[max(4vw,calc((100vw-1280px)/2+2vw))] md:pr-6">
                <p className="mb-[22px] text-[11px] font-medium uppercase tracking-[0.28em] text-[#d6d9ec]">
                  {slide.eyebrow}
                </p>
                <Heading className="font-serif text-[clamp(40px,5.4vw,76px)] font-normal leading-[1.02] tracking-[-0.01em]">
                  {line1}
                  <br />
                  {line2 && <>{line2} </>}
                  <span className="text-lavender-500">{slide.accent}</span>
                </Heading>
                <p className="mb-[34px] mt-[22px] max-w-[440px] text-base font-light leading-relaxed text-[#e6e8f3]">
                  {slide.body}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.ctaHref}
                    tabIndex={active ? 0 : -1}
                    className="inline-flex items-center gap-2.5 rounded-full bg-lavender-400 px-[30px] py-[15px] text-xs font-medium uppercase tracking-[0.16em] text-foreground transition hover:bg-white"
                  >
                    {slide.ctaLabel} →
                  </Link>
                  <button
                    type="button"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setRateListOpen(true)}
                    className="inline-flex items-center rounded-full border border-white/50 px-6 py-[14px] text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:border-white hover:bg-white/10"
                  >
                    View Pricing
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Script flourish + sparkles (desktop only, as in the design) */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[5%] top-[12%] z-[3] hidden -rotate-12 font-script text-[44px] leading-none text-white [text-shadow:0_2px_14px_rgba(26,35,66,0.35)] md:block"
      >
        Tailored
        <br />
        &nbsp;&nbsp;For The
        <br />
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Perfect You
      </div>
      <span aria-hidden className="pointer-events-none absolute left-[44%] top-[66%] z-[3] hidden text-[22px] text-white/90 md:block">
        ✦
      </span>
      <span aria-hidden className="pointer-events-none absolute right-[9%] top-[42%] z-[3] hidden text-sm text-white/90 md:block">
        ✦
      </span>

      <div className="absolute bottom-[26px] left-[6%] z-[4] flex gap-2 md:left-[max(4vw,calc((100vw-1280px)/2+2vw))]">
        {slides.map((s, i) => (
          <button
            key={s.id}
            aria-label={`Show slide ${i + 1}`}
            onClick={() => setCurrent(i)}
            className={`h-[9px] w-[9px] rounded-full border border-white transition ${i === current ? "bg-white" : ""}`}
          />
        ))}
      </div>

      <RateListModal open={rateListOpen} onClose={() => setRateListOpen(false)} />
    </section>
  );
}
