# Automated browser report

Date: 2026-11-30T15:28:55.487Z

Static preview: http://127.0.0.1:4321

Viewports: 320, 390, 768, 1024, 1440, 1920 px. Pages checked: /, /our-school.html, /academics.html, /facilities.html, /galleries.html, /leadership.html, /admission-info.html, /resources.html, /search/. Checked HTTP status, horizontal overflow, local links, WebGL contexts, world selection, menu, audience selection and search. Mobile contexts used touch for world selection. A gallery image link, reduced-motion visibility and keyboard skip link were also checked. Screenshots are in screenshots/.

## Observations

- 320: WebGL {"renderer":"WebKit WebGL","width":320,"height":410}
- 390: WebGL {"renderer":"WebKit WebGL","width":390,"height":390}
- 768: WebGL {"renderer":"WebKit WebGL","width":537,"height":750}
- 1024: WebGL {"renderer":"WebKit WebGL","width":716,"height":750}
- 1440: WebGL {"renderer":"WebKit WebGL","width":950,"height":750}
- 1920: WebGL {"renderer":"WebKit WebGL","width":1267,"height":750}
- Gallery page images: 44

## Failures

None detected by these checks.

## Limits

Chromium used software WebGL in a headless environment, not physical devices or assistive technology. These checks are not a full accessibility audit, a test of every interaction, or proof of image/document publication rights. Visual review covered desktop and mobile homepage captures. The institutional pages retain the earlier prototype styling and need a separate design and accessibility review before publication.

After the full pass, a narrow-screen header and camera adjustment was rebuilt and rechecked at 320px: no horizontal overflow and touch selection worked. The `hero-*` viewport captures show the WebGL scene; some full-page captures omit it because the off-screen canvas is paused during capture. Mobile rendering was also inspected after scrolling away and back. The development server responded with HTTP 200.
