import localFont from "next/font/local";

// Fonts live in src/fonts instead of next/font/google, so a build never depends
// on what Google Fonts returns. Each family has a Latin file and a Latin-extended
// file (which holds the ₹ sign); globals.css joins the pair into --font-<name>.
// next/font needs literal values here, so the unicode ranges are repeated.

const jost = localFont({
  src: [
    { path: "../fonts/jost-latin.woff2", weight: "300 600", style: "normal" },
  ],
  variable: "--font-jost-latin",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const jostExt = localFont({
  src: [
    { path: "../fonts/jost-latin-ext.woff2", weight: "300 600", style: "normal" },
  ],
  variable: "--font-jost-latin-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const geistMono = localFont({
  src: [
    { path: "../fonts/geist-mono-latin.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-geist-mono-latin",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const geistMonoExt = localFont({
  src: [
    { path: "../fonts/geist-mono-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-geist-mono-latin-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const playfair = localFont({
  src: [
    { path: "../fonts/playfair-latin.woff2", weight: "400 600", style: "normal" },
    { path: "../fonts/playfair-italic-latin.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-playfair-latin",
  adjustFontFallback: "Times New Roman",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const playfairExt = localFont({
  src: [
    { path: "../fonts/playfair-latin-ext.woff2", weight: "400 600", style: "normal" },
    { path: "../fonts/playfair-italic-latin-ext.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--font-playfair-latin-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

const greatVibes = localFont({
  src: [
    { path: "../fonts/great-vibes-latin.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-great-vibes-latin",
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

const greatVibesExt = localFont({
  src: [
    { path: "../fonts/great-vibes-latin-ext.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-great-vibes-latin-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
});

export const fontVariables = [jost, jostExt, geistMono, geistMonoExt, playfair, playfairExt, greatVibes, greatVibesExt]
  .map((font) => font.variable)
  .join(" ");
