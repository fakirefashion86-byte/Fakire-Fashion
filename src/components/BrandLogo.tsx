import Link from "next/link";

/** Text wordmark: FAKIRE✦ over a spaced-out FASHION. `light` for dark backgrounds (footer). */
export default function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Fakire Fashion — home"
      className={`relative inline-block font-serif text-[24px] font-medium leading-none tracking-[0.22em] md:text-[28px] ${
        light ? "text-white" : "text-foreground"
      }`}
    >
      FAKIRE
      <span aria-hidden className="absolute -right-3.5 -top-1.5 text-[16px] text-lavender-500">
        ✦
      </span>
      <small
        className={`mt-1 block text-center font-sans text-[8.5px] font-normal tracking-[0.55em] ${
          light ? "text-[#9aa0bf]" : "text-ink-muted"
        }`}
      >
        FASHION
      </small>
    </Link>
  );
}
