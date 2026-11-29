"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "./BrandLogo";
import { WhatsAppIcon } from "./icons";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "New In" },
      { href: "/category/women", label: "Women" },
      { href: "/category/men", label: "Men" },
      { href: "/stitching/new", label: "Custom Stitching" },
      { href: "/size-guide", label: "Size Guide" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/orders", label: "Track Order" },
      { href: "/shipping-policy", label: "Shipping Policy" },
      { href: "/cancellation-refund", label: "Cancellation & Refund" },
      { href: "/contact", label: "Contact Us" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <footer className="mt-auto bg-navy-900 pb-6 pt-14 text-[13px] text-[#c5c9de]">
      <div className="mx-auto grid w-[min(1280px,92%)] grid-cols-2 gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="col-span-2 md:col-span-1">
          <BrandLogo light />
          <p className="mt-[18px] max-w-[300px] leading-[1.7]">
            Custom tailored ethnic wear for men and women. Premium fabrics, perfect fit, delivered to your doorstep
            across Lucknow.
          </p>
          <div className="mt-[18px] flex gap-3">
            <a
              href="https://wa.me/919454282015"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="grid h-[34px] w-[34px] place-items-center rounded-full border border-[#3c4770] hover:text-lavender-400"
            >
              <WhatsAppIcon className="h-[15px] w-[15px]" />
            </a>
          </div>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h5 className="mb-4 text-[11px] font-medium uppercase tracking-[0.24em] text-white">{col.title}</h5>
            <ul className="grid gap-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-lavender-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-11 flex w-[min(1280px,92%)] flex-wrap justify-center gap-2.5 border-t border-[#2e3961] pt-5 text-center text-xs text-[#8e94b3] md:justify-between md:text-left">
        <span>© {new Date().getFullYear()} Fakire Fashion. All rights reserved.</span>
        <span>
          WhatsApp{" "}
          <a href="https://wa.me/919454282015" className="hover:text-lavender-400">
            9454282015
          </a>{" "}
          · Lucknow, Uttar Pradesh
        </span>
      </div>
    </footer>
  );
}
