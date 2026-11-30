# MAGS — The World of MAGS

Static Astro website with a React Three Fiber homepage, GSAP/ScrollTrigger, Lenis and a locally generated Pagefind index.

## Develop

Use Node.js 22 or newer and run `npm ci`, then `npm run dev`. The homepage source is `src/pages/index.astro`, its scene is `src/components/Universe.tsx`, its destination data is `src/data/worlds.json`, and its styles are in `src/styles/global.css`. The existing institutional pages, media, and documents are in `public/`; edit those files rather than the older root-level prototype. `npm run check` checks Astro and TypeScript.

## Build and deploy

Run `npm run build`. Upload the **contents** of `dist/` to the root of any static host. The site uses root-relative URLs and is not configured for deployment under a subdirectory. Pagefind's index is generated during the build; rebuild after editing content. No server runtime, database, external API or CDN is required. Serve over HTTP(S), not `file://`, so JavaScript modules and search work. `npm run preview` serves the production build locally.

GitHub Pages branch publishing runs Jekyll on the repository root and serves the older root-level prototype, not the Astro build. The Jekyll configuration excludes `src/` because Astro front matter is not YAML. To publish the Astro site, deploy the contents of `dist/` instead.

## Before publication

The WordPress backup was not present in the repository or supplied session files. A complete migration and privacy review therefore cannot be certified. Confirm the right to publish photographs and documents, school details, and the 2027–28 admission notice and schedule with the school. The registration process described in the notice is informational; this site has no application or payment facility. See `CONTENT-MIGRATION.md` and `AUTOMATED-TESTING.md` for scope and limitations.

## Maintenance

Replace public documents and update references in `public/admission-info.html` and `public/resources.html` when the school issues current versions. Keep previous-session resources clearly dated. Check page text, image alternatives and links when updating the gallery. To repeat browser checks, start `npm run preview`, then run `node tests/site.mjs` (the script currently expects Chrome at `/usr/bin/google-chrome`).
