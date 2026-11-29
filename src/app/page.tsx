import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import HomeHero, { type HeroSlideData } from "@/components/home/HomeHero";
import ProductRail from "@/components/home/ProductRail";
import { getSession } from "@/lib/auth";
import { DEFAULT_HOMEPAGE_CONTENT, HOMEPAGE_CONTENT_KEY, HomepageContent } from "@/lib/siteContent";
import { DeliveryVanIcon, LockIcon, RulerIcon, GemIcon, WhatsAppIcon } from "@/components/icons";

const CATEGORY_CIRCLES = [
  { label: "Anarkali", href: "/category/women", img: "/images/Anarkali_Suit.webp" },
  { label: "Kurtis", href: "/category/women", img: "/images/Chikankari-kurti.webp" },
  { label: "Kurta Sets", href: "/category/women", img: "/images/Kurta-Pajama.png" },
  { label: "Pathani", href: "/category/men", img: "/images/Pathani-Suit.png" },
  { label: "Sherwani", href: "/category/men", img: "/images/Sherwani_Hero.webp", pos: "center 30%" },
  { label: "Suits", href: "/category/men", img: "/images/Three-Piece-Suit.png" },
];

const PROMOS = [
  {
    title: "New",
    second: "Arrivals",
    script: false,
    body: ["Fresh silhouettes", "for festive days"],
    cta: "Shop Now",
    href: "/products",
    img: "/images/Anarkali_Suit.webp",
    bg: "bg-[linear-gradient(90deg,#dfe6f3_40%,#c9d6ec)]",
  },
  {
    title: "Menswear",
    second: "Reimagined",
    script: true,
    body: ["Waistcoats, sherwanis", "& tailored suits"],
    cta: "Shop Men",
    href: "/category/men",
    img: "/images/Nehru-Waistcoat.webp",
    bg: "bg-[linear-gradient(90deg,#eceef3_45%,#d9dce6)]",
  },
  {
    title: "Custom",
    second: "Stitching",
    script: false,
    body: ["Measured at home,", "delivered to your door"],
    cta: "Book Tailor",
    href: "/stitching/new",
    img: "/images/Pathani_Suit.webp",
    bg: "bg-[linear-gradient(90deg,#ecebee_45%,#dcdbe1)]",
  },
];

const FEATURES = [
  { Icon: DeliveryVanIcon, title: "Free Pickup & Delivery", body: "Straight to your doorstep" },
  { Icon: LockIcon, title: "Secure Payment", body: "Shop with confidence" },
  { Icon: RulerIcon, title: "Perfect Fit", body: "Measured by expert tailors" },
  { Icon: GemIcon, title: "Premium Fabrics", body: "Thoughtfully curated pieces" },
];

export default async function HomePage() {
  // Cookie read only, no DB round trip — resolve it first so the (session-
  // dependent) wishlist query can run alongside the others below instead of
  // waiting for them to finish first.
  const session = await getSession();

  const [products, contentRow, wishlistedIds] = await Promise.all([
    prisma.product.findMany({
      where: { status: true },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    }),
    prisma.siteContent.findUnique({ where: { key: HOMEPAGE_CONTENT_KEY } }),
    session
      ? prisma.wishlistItem
          .findMany({ where: { userId: session.userId }, select: { productId: true } })
          .then((rows) => new Set(rows.map((w) => w.productId)))
      : Promise.resolve(new Set<number>()),
  ]);

  const content: HomepageContent = {
    ...DEFAULT_HOMEPAGE_CONTENT,
    ...((contentRow?.data as Partial<HomepageContent>) ?? {}),
  };

  const heroSlides: HeroSlideData[] = [
    {
      id: "tailored",
      eyebrow: content.heroBadge,
      heading: content.heroHeading,
      accent: content.heroHeadingAccent,
      body: content.heroSubheading,
      imageUrl: "/images/Chikankari-kurti.webp",
      imageAlt: "Model in a pale blue chikankari kurti",
      ctaHref: "/stitching/new",
      ctaLabel: "Book Your Tailor",
    },
    {
      id: "kurta",
      eyebrow: "The kurta edit",
      heading: "Everyday Grace,",
      accent: "Quietly Perfect",
      body: "Kurta sets tailored to your measurements, starting at ₹1,200.",
      imageUrl: "/images/Kurtaset-Hero.png",
      imageAlt: "Model in an embroidered kurta set",
      ctaHref: "/stitching/new",
      ctaLabel: "Book Tailor",
    },
    {
      id: "wedding",
      eyebrow: "Wedding season",
      heading: "Dressed For",
      accent: "Every Celebration",
      body: "Heirloom craftsmanship for your most celebrated day — suits from ₹2,800.",
      imageUrl: "/images/Wedding-Collection-Hero.webp",
      imageAlt: "Model in a tailored wedding suit",
      ctaHref: "/stitching/new",
      ctaLabel: "Book Tailor",
    },
  ];

  return (
    <div className="bg-background text-foreground">
      <HomeHero slides={heroSlides} />

      {/* Category circles */}
      <section className="pb-5 pt-9 md:pb-[30px] md:pt-14">
        <div className="no-scrollbar mx-auto flex w-[min(1280px,92%)] snap-x gap-3.5 overflow-x-auto pb-1.5 md:grid md:grid-cols-7 md:gap-5 md:overflow-visible">
          {CATEGORY_CIRCLES.map((c) => (
            <Link key={c.label} href={c.href} className="group shrink-0 basis-[27%] snap-start text-center">
              <div className="relative aspect-square overflow-hidden rounded-full bg-mist-200 transition duration-[400ms] group-hover:-translate-y-1.5 group-hover:shadow-[0_14px_30px_rgba(42,55,96,0.18)]">
                <Image
                  src={c.img}
                  alt={c.label}
                  fill
                  sizes="(max-width: 768px) 27vw, 160px"
                  className="object-cover"
                  style={{ objectPosition: c.pos ?? "center 15%" }}
                />
              </div>
              <span className="mt-3.5 block text-[9.5px] font-medium uppercase tracking-[0.14em] text-foreground sm:text-[11px] sm:tracking-[0.24em]">
                {c.label}
              </span>
            </Link>
          ))}
          <Link href="/stitching/new" className="group shrink-0 basis-[27%] snap-start text-center">
            <div className="grid aspect-square place-items-center rounded-full bg-lavender-300 font-script text-[30px] leading-none text-navy-800 transition duration-[400ms] group-hover:-translate-y-1.5 group-hover:shadow-[0_14px_30px_rgba(42,55,96,0.18)] sm:text-[40px]">
              Custom
            </div>
            <span className="mt-3.5 block text-[9.5px] font-medium uppercase tracking-[0.14em] text-foreground sm:text-[11px] sm:tracking-[0.24em]">
              Stitching
            </span>
          </Link>
        </div>
      </section>

      {/* Promo cards */}
      <section className="pb-[60px] pt-5">
        <div className="mx-auto grid w-[min(1280px,92%)] gap-[22px] lg:grid-cols-3">
          {PROMOS.map((p) => (
            <div key={p.title} className={`relative flex min-h-[240px] items-center overflow-hidden rounded-md sm:min-h-[300px] ${p.bg}`}>
              <div className="absolute inset-y-0 right-0 w-[62%] [mask-image:linear-gradient(90deg,transparent_0,#000_30%)]">
                <Image src={p.img} alt="" fill sizes="(max-width: 1024px) 60vw, 25vw" className="object-cover object-top" />
              </div>
              <div className="relative z-[2] max-w-[58%] px-5 sm:px-[26px]">
                <h3 className="font-serif text-[28px] font-normal leading-[1.05] text-foreground sm:text-[34px]">
                  {p.title}
                  {p.script ? (
                    <i className="mt-0.5 block font-script text-[32px] not-italic sm:text-[38px]">{p.second}</i>
                  ) : (
                    <>
                      <br />
                      {p.second}
                    </>
                  )}
                </h3>
                <p className="mb-[22px] mt-3.5 text-[10px] uppercase leading-[1.7] tracking-[0.2em] text-ink-secondary">
                  {p.body[0]}
                  <br />
                  {p.body[1]}
                </p>
                <Link
                  href={p.href}
                  className="inline-flex items-center gap-2.5 rounded-full border border-foreground bg-white/60 px-[18px] py-[9px] text-[10px] font-medium uppercase tracking-[0.16em] text-foreground transition hover:bg-foreground hover:text-white"
                >
                  {p.cta} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best sellers — live catalog */}
      <section className="pb-[70px] pt-2.5">
        <div className="mx-auto w-[min(1280px,92%)]">
          {products.length === 0 ? (
            <>
              <h2 className="mb-4 font-serif text-4xl font-normal text-foreground">Best Sellers</h2>
              <p className="text-ink-muted">No products yet — check back soon.</p>
            </>
          ) : (
            <ProductRail title="Best Sellers" subtitle="Customer favourites, always a good choice">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  price={p.price.toString()}
                  mrp={p.mrp.toString()}
                  imageUrl={p.images[0]?.url ?? null}
                  wishlisted={wishlistedIds.has(p.id)}
                  loggedIn={Boolean(session)}
                />
              ))}
            </ProductRail>
          )}
          <div className="mt-8 text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-foreground underline-offset-4 hover:underline"
            >
              View all designs →
            </Link>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="bg-mist-200">
        <div className="mx-auto grid w-[min(1280px,92%)] grid-cols-2 gap-5 py-[30px] md:grid-cols-4 md:gap-0">
          {FEATURES.map(({ Icon, title, body }) => (
            <div
              key={title}
              className="flex items-center gap-3 md:justify-center md:gap-[18px] md:border-r md:border-[#c9ccda] md:last:border-r-0"
            >
              <Icon className="h-[26px] w-[26px] shrink-0 text-foreground md:h-8 md:w-8" />
              <div>
                <b className="block font-serif text-[13.5px] font-medium text-foreground md:text-[15px]">{title}</b>
                <span className="text-[11px] text-ink-muted md:text-xs">{body}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom banner */}
      <section className="grid min-h-[330px] overflow-hidden bg-navy-800 md:grid-cols-[1.6fr_1fr]">
        <div className="relative min-h-[230px] md:[mask-image:linear-gradient(90deg,#000_70%,transparent)]">
          <Image
            src="/images/Sherwani_Hero.webp"
            alt="Model in an ivory sherwani"
            fill
            sizes="(max-width: 768px) 100vw, 62vw"
            className="object-cover object-[center_30%]"
          />
        </div>
        <div className="self-center px-[6%] py-10 text-white md:py-[60px] md:pl-0 md:pr-[8%]">
          <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#c8cbe0]">Your style, your fit</p>
          <h2 className="my-3.5 whitespace-pre-line font-serif text-[clamp(34px,3.6vw,50px)] font-normal leading-[1.05]">
            {content.ctaHeading.includes("\n") ? content.ctaHeading.split("\n").pop() : content.ctaHeading}
          </h2>
          <p className="mb-[26px] font-light text-[#dfe2ef]">Book a home visit — we measure, stitch and deliver.</p>
          <Link
            href="/stitching/new"
            className="inline-flex items-center gap-2.5 rounded-full bg-lavender-400 px-[30px] py-[15px] text-xs font-medium uppercase tracking-[0.16em] text-foreground transition hover:bg-white"
          >
            {content.ctaButtonText} →
          </Link>
        </div>
      </section>

      {/* WhatsApp band (takes the newsletter slot from the design — there is no mailing list yet) */}
      <section className="bg-lavender-100 py-11 text-center md:py-[60px]">
        <div className="mx-auto w-[min(1280px,92%)]">
          <h3 className="font-serif text-[26px] font-normal text-foreground md:text-[32px]">Join The Fakire Circle</h3>
          <p className="mb-6 mt-2.5 text-ink-muted">
            Questions about fabrics, fit or pricing? Chat with our team on WhatsApp.
          </p>
          <a
            href="https://wa.me/919454282015"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full bg-lavender-400 px-[30px] py-[15px] text-xs font-medium uppercase tracking-[0.16em] text-foreground transition hover:bg-navy-900 hover:text-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
