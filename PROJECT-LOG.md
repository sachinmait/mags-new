# Project log

- Inspected the existing static prototype and public media. The WordPress archive was not available; live reference sites could not be fetched.
- Built an Astro static homepage with a React Three Fiber scene, local school photographs, four selectable destinations, audience-specific links, GSAP/ScrollTrigger, Lenis, and CSS view transitions. Retained the existing institutional pages and added a local Pagefind search.
- First screenshot pass revealed that full-page captures had not scrolled through lazy-loaded images and scroll-triggered content. Updated the browser pass to visit the page before capture; separately inspected a desktop WebGL viewport and a mobile full-page capture.
- A later 320px hero review found a crowded header and clipped orbit; tightened the header and widened the camera field of view at that breakpoint, then rechecked overflow and touch selection. Paused the scene's continuous render loop while it is off-screen, and checked that it reappears after scrolling back.
- See `AUTOMATED-TESTING.md` for the latest automated results and remaining validation limitations. Publication remains subject to the checks in `CONTENT-MIGRATION.md`.
