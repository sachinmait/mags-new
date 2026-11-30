import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:4321';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const pages = ['/', '/our-school.html', '/academics.html', '/facilities.html', '/galleries.html', '/leadership.html', '/admission-info.html', '/resources.html', '/search/'];
const widths = [320, 390, 768, 1024, 1440, 1920];
const failures = [], observations = [], errors = new Set(), links = new Set();
await mkdir('screenshots', { recursive: true });
for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, isMobile: width <= 390, hasTouch: width <= 390 });
  const page = await context.newPage();
  page.on('pageerror', e => errors.add(e.message));
  for (const path of pages) {
    const response = await page.goto(base + path, { waitUntil: 'networkidle' });
    if (!response?.ok()) failures.push(`${width} ${path}: HTTP ${response?.status()}`);
    const metrics = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    if (metrics.scroll > metrics.client + 1) failures.push(`${width} ${path}: horizontal overflow ${metrics.scroll}/${metrics.client}`);
    for (const href of await page.locator('a[href]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))) {
      if (href && !/^(https?:|mailto:|tel:|#|javascript:)/.test(href)) links.add(new URL(href, base + path).href);
    }
    if (path === '/') {
      await page.waitForSelector('canvas', { timeout: 30000 }).catch(() => failures.push(`${width}: no canvas`));
      await page.waitForTimeout(4000);
      const webgl = await page.locator('canvas').evaluate(canvas => {
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
        return gl ? { renderer: gl.getParameter(gl.RENDERER), width: gl.drawingBufferWidth, height: gl.drawingBufferHeight } : null;
      }).catch(() => null);
      if (!webgl || !webgl.width || !webgl.height) failures.push(`${width}: WebGL unavailable`);
      else observations.push(`${width}: WebGL ${JSON.stringify(webgl)}`);
      await page.screenshot({ path: `screenshots/hero-${width}.png` });
      if (width <= 390) await page.getByRole('button', { name: /Create/ }).tap();
      else await page.getByRole('button', { name: /Create/ }).click();
      if (!(await page.locator('.portal').innerText()).includes('imagination')) failures.push(`${width}: world selection failed`);
      await page.getByRole('button', { name: /MENU/ }).click();
      if (await page.locator('.menu-button').getAttribute('aria-expanded') !== 'true') failures.push(`${width}: menu did not open`);
      await page.keyboard.press('Escape');
      if (await page.locator('.menu-button').getAttribute('aria-expanded') !== 'false') failures.push(`${width}: menu did not close`);
      await page.getByRole('button', { name: 'For young explorers' }).click();
      if (!(await page.locator('#audience-title').innerText()).includes('adventure')) failures.push(`${width}: audience selection failed`);
      for (let y = 0; y < await page.locator('body').evaluate(el => el.scrollHeight); y += 700) {
        await page.evaluate(y => window.scrollTo(0, y), y);
        await page.waitForTimeout(200);
      }
      await page.waitForTimeout(500);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(400);
      await page.screenshot({ path: `screenshots/home-${width}.png`, fullPage: true });
    }
  }
  await context.close();
}
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(base + '/search/', { waitUntil: 'networkidle' });
await page.locator('.pagefind-ui__search-input').fill('admission');
await page.waitForTimeout(1500);
if (!(await page.locator('#search').innerText()).toLowerCase().includes('admission')) failures.push('Search returned no admission result');
await page.goto(base + '/galleries.html', { waitUntil: 'networkidle' });
observations.push(`Gallery page images: ${await page.locator('main img').count()}`);
const galleryLink = await page.locator('.album-grid a').first().getAttribute('href');
if (!galleryLink || !(await page.request.get(new URL(galleryLink, base + '/galleries.html').href)).ok()) failures.push('Gallery image link failed');
const reducedPage = await context.newPage();
await reducedPage.emulateMedia({ reducedMotion: 'reduce' });
await reducedPage.goto(base + '/', { waitUntil: 'networkidle' });
if (await reducedPage.locator('.reveal').first().evaluate(el => getComputedStyle(el).opacity) !== '1') failures.push('Reduced-motion content is hidden');
await reducedPage.keyboard.press('Tab');
if (!(await reducedPage.locator('.skip').evaluate(el => el === document.activeElement))) failures.push('Skip link is not keyboard reachable');
await reducedPage.close();
for (const link of links) {
  const response = await page.request.get(link);
  if (!response.ok()) failures.push(`Broken local link: ${link} (${response.status()})`);
}
await browser.close();
for (const error of errors) failures.push(`JavaScript error: ${error}`);
const report = `# Automated browser report\n\nDate: ${new Date().toISOString()}\n\nStatic preview: ${base}\n\nViewports: ${widths.join(', ')} px. Pages checked: ${pages.join(', ')}. Checked HTTP status, horizontal overflow, local links, WebGL contexts, world selection, menu, audience selection and search. Mobile contexts used touch for world selection. A gallery image link, reduced-motion visibility and keyboard skip link were also checked. Screenshots are in screenshots/.\n\n## Observations\n\n${observations.map(s => `- ${s}`).join('\n')}\n\n## Failures\n\n${failures.length ? failures.map(s => `- ${s}`).join('\n') : 'None detected by these checks.'}\n\n## Limits\n\nChromium used software WebGL in a headless environment, not physical devices or assistive technology. These checks are not a full accessibility audit, a test of every interaction, or proof of image/document publication rights. Visual review covered desktop and mobile homepage captures. The institutional pages retain the earlier prototype styling and need a separate design and accessibility review before publication.\n`;
await writeFile('AUTOMATED-TESTING.md', report);
console.log(report);
process.exitCode = failures.length ? 1 : 0;
