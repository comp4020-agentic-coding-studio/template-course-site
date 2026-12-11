import { defineConfig } from "astro/config";
import courseGraph from "astro-course-university";
import universityTheme from "astro-theme-university";
import * as astromotion from "astromotion";
import { courseMeta } from "./src/course-config.ts";
import { courseCollections } from "./src/course-collections.ts";
import { gitOrigin, resolveDeployment } from "./scripts/pages-base.ts";

// Derived, never hardcoded --- see scripts/pages-base.ts for why.
const { site, base } = resolveDeployment(process.env, gitOrigin);

export default defineConfig({
  // Astro 7's default ("jsx") drops the line break between wrapped prose and
  // an inline element, running words into links. `true` collapses it to a space.
  compressHTML: true,
  site,
  base,
  // Pages build as directories, so every route URL ends in a slash. Saying so
  // explicitly makes Astro emit matching links, which keeps the canonical URL
  // and what a visitor clicks in agreement --- otherwise each click costs a
  // 301 on GitHub Pages.
  trailingSlash: "always",
  integrations: [
    universityTheme({
      defaultLayout: "src/layouts/PageLayout.astro",
      // The whole brand choice: three colour tokens and a set of lockups. Keep
      // institutional brand packages and assets out of this fictional site.
      brandCss: "astro-theme-slop/slop.css",
      imageFormat: "avif",
      llmsTxt: true,
      // Slide decks: every `.deck.mdx` under src/decks/ becomes a Reveal.js page
      // at /decks/<name>/. The theme registers astromotion (passed in here) and
      // its slide plugins, which gate on `.deck.mdx` so ordinary pages are
      // untouched. The theme's deck stylesheet reads the same brand tokens the
      // site does, so a deck arrives already wearing the Slop palette --- see
      // src/decks/theme.css. `fontVariables` makes the deck page emit the
      // @font-face for the theme's body font, which the deck styles ask for by
      // name.
      decks: {
        astromotion,
        theme: "./src/decks/theme.css",
        fontVariables: ["--font-public-sans"],
      },
    }),
    courseGraph({
      collections: courseCollections,
      timezone: "Australia/Canberra",
      course: courseMeta,
      canonicalUrl: `https://courses.slop.university/${courseMeta.code}/`,
    }),
  ],
});
