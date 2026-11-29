import Link from "next/link";
import { getSession } from "@/lib/auth";
import MobileMenu from "./MobileMenu";
import LogoutButton from "./LogoutButton";
import NotificationBell from "./NotificationBell";
import PushOptIn from "./PushOptIn";
import BrandLogo from "./BrandLogo";
import { SearchIcon, UserIcon, HeartIcon, BagIcon } from "./icons";

const NAV_LINKS = [
  { href: "/products", label: "New In" },
  { href: "/category/women", label: "Women" },
  { href: "/category/men", label: "Men" },
  { href: "/stitching/new", label: "Custom Stitching" },
  { href: "/size-guide", label: "Size Guide" },
  { href: "/contact", label: "Contact" },
];

// This renders above every single page (root layout), and since it reads
// cookies() it can't be statically cached — without Cache Components enabled,
// that forces the whole tree to block on it for every navigation (see
// node_modules/next/dist/docs/.../loading.md, "layout accesses uncached or
// runtime data"). It used to also do a Prisma lookup here for the display
// name, meaning a live DB round trip on *every* page load/navigation
// sitewide. The name is carried in the session JWT instead (see lib/auth.ts)
// so this stays a pure cookie read — no network call.
export default async function Header() {
  const session = await getSession();
  const user = session ? { name: session.name ?? "Account" } : null;
  const isStaff = session?.role === "admin" || session?.role === "tailor" || session?.role === "delivery";
  const isAdmin = session?.role === "admin";

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-navy-900 text-[10.5px] uppercase tracking-[0.2em] text-[#dfe2f0]">
        <div className="mx-auto flex h-[34px] w-[min(1280px,92%)] items-center justify-center gap-[18px]">
          <span className="text-lavender-400">✦</span>
          <span>Free pickup &amp; delivery in Lucknow</span>
          <span className="hidden opacity-40 md:inline">|</span>
          <Link href="/stitching/new" className="hidden hover:text-white md:inline">
            Book your tailor in a few clicks
          </Link>
          <span className="hidden opacity-40 md:inline">|</span>
          <a
            href="https://wa.me/919454282015"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden hover:text-white md:inline"
          >
            WhatsApp 9454282015
          </a>
          <span className="text-lavender-400">✦</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-header-bg">
        <div className="mx-auto flex h-[70px] w-[min(1280px,92%)] items-center justify-between gap-4 md:h-[78px]">
          <div className="flex items-center gap-3 lg:hidden">
            <MobileMenu isLoggedIn={Boolean(user)} userName={user?.name ?? null} isStaff={isStaff} isAdmin={isAdmin} />
          </div>

          <BrandLogo />

          <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex xl:gap-[34px]">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative py-1.5 text-[13px] text-foreground after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-lavender-500 after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4 text-foreground md:gap-5">
            <Link href="/products" aria-label="Search" className="hidden hover:opacity-60 sm:block">
              <SearchIcon className="h-[22px] w-[22px]" />
            </Link>
            {user ? (
              <div className="hidden items-center gap-4 lg:flex">
                <Link href="/account" className="flex items-center gap-1.5 text-[13px] hover:opacity-60">
                  <UserIcon className="h-[22px] w-[22px]" />
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </Link>
                {!isStaff && (
                  <Link href="/orders" className="text-[13px] hover:opacity-60">
                    My Orders
                  </Link>
                )}
                {!isStaff && <NotificationBell endpoint="/api/notifications" />}
                {!isStaff && <PushOptIn />}
                <LogoutButton />
              </div>
            ) : (
              <Link href="/login" className="hidden hover:opacity-60 lg:block" aria-label="Login">
                <UserIcon className="h-[22px] w-[22px]" />
              </Link>
            )}
            <Link href={user ? "/account" : "/login"} aria-label={user ? "Account" : "Login"} className="lg:hidden">
              <UserIcon className="h-[22px] w-[22px]" />
            </Link>
            <Link href="/account/wishlist" aria-label="Wishlist" className="hidden hover:opacity-60 sm:block">
              <HeartIcon className="h-[22px] w-[22px]" />
            </Link>
            <Link href="/cart" aria-label="Cart" className="hover:opacity-60">
              <BagIcon className="h-[22px] w-[22px]" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
