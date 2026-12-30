"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const ZONE_ID = "7c6a5bf2-cd63-4ad6-b5ff-48a444594292";

// No ads on staff portals, sign-in pages or checkout. AdsBender picks the ad
// format on its side, so it could be an overlay that covers these screens.
const NO_AD_PATHS = ["/admin", "/tailor", "/delivery", "/checkout", "/login", "/register", "/forgot-password"];

// AdsBender ad zone, shown above the footer. The older zones in AdZones.tsx are
// still disabled. The script looks for zones once per full page load, so it is
// loaded here together with the zone.
export default function SiteAd() {
  const pathname = usePathname();
  if (NO_AD_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null;

  return (
    <>
      <div className="mx-auto flex w-full max-w-6xl justify-center px-4">
        <section data-zone-id={ZONE_ID} className="max-w-full" />
      </div>
      <Script src="https://tag.adsbender.com/assets/publisher_tag.js" strategy="afterInteractive" />
    </>
  );
}
