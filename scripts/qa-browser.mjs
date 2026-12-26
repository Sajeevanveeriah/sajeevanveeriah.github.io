import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { sitemapRoutes, siteURL } from "./routes.mjs";
const require = createRequire(import.meta.url);
const root = resolve("out");
const port = 4175;
const baseURL = `http://127.0.0.1:${port}`;
const mime = {
  ".avif": "image/avif",
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".webp": "image/webp",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const server = createServer(async (request, response) => {
  try {
    let pathname = decodeURIComponent(
      new URL(request.url ?? "/", baseURL).pathname,
    );
    if (!pathname.endsWith("/") && !extname(pathname)) {
      const info = await stat(join(root, pathname)).catch(() => null);
      if (info?.isDirectory()) {
        response.writeHead(301, { location: pathname + "/" });
        response.end(); return;
      }
    }
    if (pathname.endsWith("/")) pathname += "index.html";
    const candidate = normalize(join(root, pathname));
    const info = await stat(candidate).catch(() => null);
    if (!candidate.startsWith(root) || !info?.isFile())
      throw new Error("not found");
    const contentType = mime[extname(candidate)] ?? "application/octet-stream";
    const data = await readFile(candidate);
    const range = request.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!m || (!m[1] && !m[2])) {
        response.writeHead(416, { "content-range": `bytes */${data.length}` }).end();
        return;
      }
      let start;
      let end;
      if (!m[1]) {
        const suffix = Number.parseInt(m[2], 10);
        if (!Number.isFinite(suffix) || suffix <= 0) {
          response.writeHead(416, { "content-range": `bytes */${data.length}` }).end();
          return;
        }
        start = Math.max(0, data.length - suffix);
        end = data.length - 1;
      } else {
        start = Number.parseInt(m[1], 10);
        end = m[2] ? Math.min(data.length - 1, Number.parseInt(m[2], 10)) : data.length - 1;
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= data.length || start > end) {
        response.writeHead(416, { "content-range": `bytes */${data.length}` }).end();
        return;
      }
      response.writeHead(206, {
        "content-type": contentType,
        "accept-ranges": "bytes",
        "content-range": `bytes ${start}-${end}/${data.length}`,
        "content-length": end - start + 1,
      });
      response.end(data.subarray(start, end + 1));
      return;
    }
    response.writeHead(200, {
      "content-type": contentType,
      "accept-ranges": "bytes",
      "content-length": data.length,
    });
    response.end(data);
  } catch {
    response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    response.end(await readFile(join(root, "404.html")));
  }
});


await new Promise((ready) => server.listen(port, "127.0.0.1", ready));
const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined });
const routes = sitemapRoutes(root);
const blogPosts = routes.filter((route) => /^\/blog\/.+\/$/.test(route));
const developmentRoutes = ["/blog/display-control-board-and-radar-positioning/", "/blog/solar-panel-cleaning-robot-design-study/"];
const postsWithoutHero = ["/blog/the-second-life-of-a-product/", "/blog/in-praise-of-the-volume-knob/", "/blog/ai-without-the-jargon/"];
const figureCounts = { "/blog/bridge-humanoid-hardware-and-control/": 2, [developmentRoutes[0]]: 6, [developmentRoutes[1]]: 5, "/blog/the-experience-trap/": 2 };
const serviceRequestURL = "https://sajeevanveeriah.github.io/saj-service-desk/request/";
// Pricing Saj published on 21 October 2026; the services page must show each figure and no bracketed placeholder.
const servicesFigures = ["A$140 per hour", "A$1,400", "ABN 17 630 081 594", "Robotics, mechatronics and AI/ML engineering, from concept to commissioned system.", "Not listed?"];
// Each service area and the project records that prove it.
const servicesAreas = {
  robotics: ["/work/autonomous-navigation-rover/"],
  mechatronics: ["/work/waterless-solar-panel-cleaner/"],
  embedded: ["/work/industrial-display-controller/"],
  automation: ["/work/?q=Regulated%20Smart%20Factory%20and%20SCADA%20Migration", "/work/?q=IDL%3A%20Canning%20Line%20Upgrade%20and%20Commissioning"],
  "ai-ml": ["/work/deadline-aware-runtime-assurance/", "/work/pricing-inventory-control/"],
  "software-test": ["/work/?q=ADAS%20and%20CAN%20Validation", "/work/?q=ABMARC%20Emissions%20and%20Compliance%20Testing"],
};
const failures = [];
const status = (page) => page.locator('[role="status"]').first();
const screenshotDir = resolve(process.env.PORTFOLIO_QA_OUTPUT_DIR || "work/portfolio-qa");
await mkdir(screenshotDir, { recursive: true });
try {
  for (const width of [320, 390, 768, 1024, 1440, 1920, 2560]) {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: theme, reducedMotion: "reduce" });
      await context.addInitScript((value) => localStorage.setItem("sv-theme", value), theme);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const route of routes) {
        const response = await page.goto(baseURL + route, { waitUntil: "networkidle" });
        assert.equal(response.status(), 200, route);
        assert.equal(await page.locator('a[href="/assets/Resume_Sajeevan_Veeriah.docx"]').count(), 0);
        assert.ok(await page.locator('a[href="/assets/Resume_Sajeevan_Veeriah.pdf"]').count() > 0, `${route} resume link`);
        assert.equal(await page.locator('a[href^="mailto:"], a[href^="tel:"]').count(), 0, `${route} publishes a contact detail`);
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), siteURL + route);
        assert.equal(await page.locator("main").evaluate((el) => /[–—]/.test(el.innerText)), false, `${route} contains an en or em dash`);
        await page.evaluate(async () => {
          for (const i of document.images) i.loading = "eager";
          await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
        });
        if (route === "/") {
          const clippedHeadlines = await page.locator(".hero h1 .line").evaluateAll((lines) => lines
            .filter((line) => line.firstElementChild.getBoundingClientRect().width > line.clientWidth + 1)
            .map((line) => line.textContent));
          assert.deepEqual(clippedHeadlines, [], `clipped hero text at ${width}px in ${theme}`);
        }
        if ([390, 1440].includes(width) && theme === "light")
          await page.screenshot({ path: join(screenshotDir, `${route.replaceAll("/", "_")}-${width}.png`), fullPage: true });
        if (route === "/work/deadline-aware-runtime-assurance/")
          assert.equal(await page.getByRole("link", { name: "Read the research report on Zenodo", exact: true }).getAttribute("href"), "https://doi.org/10.5281/zenodo.22865084");
        if (route === "/work/industrial-display-controller/") {
          assert.equal(await page.locator(".project-trials > div").count(), 7);
          assert.equal(await page.locator("main").evaluate((el) => /\bRev\d{2}\b/.test(el.innerText)), false);
          assert.equal(await page.locator('a[href$=".zip"], a[href$=".bin"], a[href$=".kicad_pcb"], a[href$=".kicad_sch"]').count(), 0);
          assert.ok((await page.locator(".record-meta").innerText()).includes("Case study 5 of 11"));
        }
        if (route === "/work/ndcc-community-systems/") {
          assert.equal(await page.locator(".record-section").count(), 4);
          const network = page.locator('#public-wifi-heading').locator('..').locator('img');
          assert.ok((await network.evaluate((img) => img.currentSrc)).endsWith(width <= 760
            ? "20261003-NDCC-Network-Plan-Mobile-Rev00.svg"
            : "20261003-NDCC-Network-Plan-Rev00.svg"));
          assert.ok((await page.locator('#public-wifi-heading').locator('..').innerText()).includes('wireless backhaul'));
          assert.equal(await page.getByRole('link', { name: 'Visit the NDCC website', exact: true }).getAttribute('href'), 'https://www.ndcc.com.au/');
        }
        if (route.startsWith("/blog/"))
          assert.equal(await page.locator('.site-nav a[href="/blog/"]').getAttribute("aria-current"), "page");
        if (blogPosts.includes(route)) {
          const figures = await page.locator(".blog-figure img").count();
          if (postsWithoutHero.includes(route)) assert.equal(figures, 0, route);
          else if (figureCounts[route]) assert.equal(figures, figureCounts[route], route);
          else assert.equal(figures, 1, route);
          assert.equal(await page.locator('meta[property="og:type"]').getAttribute("content"), "article");
          assert.ok((await page.locator(".blog-sources li").count()) >= (postsWithoutHero.includes(route) ? 1 : 2), `${route} sources`);
          assert.equal(await page.locator('a[href^="#"]').evaluateAll((links) => links.every((link) => document.getElementById(link.getAttribute("href").slice(1)))), true);
          if (figures) {
            const hero = await page.locator(".blog-figure img").first().getAttribute("src");
            assert.equal(await page.locator(".blog-figure a").first().getAttribute("href"), hero);
            assert.ok((await stat(join(root, hero.replace(".svg", ".png")))).size > 0);
          }
          const contentsLink = page.getByRole("navigation", { name: "In this article" }).getByRole("link").first();
          const anchor = await contentsLink.getAttribute("href");
          await contentsLink.press("Enter");
          assert.ok(page.url().endsWith(anchor));
        }
        if (route === "/blog/ai-without-the-jargon/") {
          assert.equal(await page.locator(".blog-body table").count(), 2);
          assert.equal(await page.locator(".blog-routine li").count(), 4);
          assert.equal(await page.locator(".blog-sources li").count(), 4);
        }
        if (developmentRoutes.includes(route)) {
          const downloads = await page.locator(".blog-downloads a").evaluateAll((links) => links.map((a) => a.getAttribute("href")).filter((href) => href.startsWith("/")));
          if (route === developmentRoutes[1]) assert.equal(await page.getByRole("link", { name: "Read Modular Waterless Photovoltaic Cleaning - Revision 02", exact: true }).getAttribute("href"), "https://zenodo.org/records/22865101");
          assert.equal(downloads.length, route === developmentRoutes[0] ? 3 : 4);
          for (const download of downloads) assert.ok((await stat(join(root, download))).size > 0);
        }
        if (route === "/services/") {
          const text = await page.locator("main").innerText();
          assert.deepEqual(text.match(/\[[^\]]+\]/g) ?? [], [], `${route} shows a placeholder`);
          for (const figure of servicesFigures) assert.ok(text.includes(figure), `${route} is missing ${figure}`);
          assert.equal(await page.locator(".service-area").count(), 6);
          for (const [id, hrefs] of Object.entries(servicesAreas)) {
            const links = await page.locator(`#${id} .area-proof a`).evaluateAll((items) => items.map((a) => a.getAttribute("href")));
            assert.deepEqual(links, hrefs, `${route} ${id} proof links`);
            for (const href of hrefs) assert.ok(routes.includes(href.split("?")[0]), `${route} ${id} links to ${href}, which is not a published route`);
          }
          assert.equal(/gendio/i.test(text), false, `${route} names a client`);
          assert.equal(await page.locator("#enquire form").count(), 1, `${route} enquiry form`);
          assert.equal(await page.locator("#enquire select[name=topic]").inputValue(), "Project or consulting work");
          assert.equal(await page.locator(".rate-card > div").count(), 8);
          assert.equal(await page.locator('.site-nav a[href="/services/"]').getAttribute("aria-current"), "page");
        } else {
          const services = page.getByRole("region", { name: "Need technical help?" });
          assert.equal(await services.count(), 1, `${route} services region`);
          const requestLink = services.getByRole("link", { name: "Request a service", exact: true });
          assert.equal(await requestLink.getAttribute("href"), "/services/");
          const bounds = await requestLink.boundingBox();
          assert.ok(bounds && bounds.width >= 44 && bounds.height >= 44);
        }
        const result = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth,
          images: [...document.images].every((i) => i.complete && i.naturalWidth > 0),
          logo: document.querySelector(".brand img")?.getBoundingClientRect().width >= 38,
          title: document.querySelectorAll("h1").length,
          theme: document.documentElement.dataset.theme,
          media: [...document.querySelectorAll(".project-media img, .media-frame img")].every((i) => getComputedStyle(i).objectFit === "contain"),
          smallTargets: [...document.querySelectorAll("header a, header button, header summary, .filters button, .filters input, .footer-links a, .services a, .theme-label select")]
            .filter((el) => el.offsetParent !== null)
            .map((el) => [el.textContent.trim() || el.getAttribute("aria-label"), el.getBoundingClientRect().height])
            .filter(([, h]) => h < 44),
        }));
        if (result.overflow || !result.images || !result.logo || result.title !== 1 || result.theme !== theme || !result.media || result.smallTargets.length)
          failures.push({ width, theme, route, result });
        await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
        const axe = await page.evaluate(async () => {
          const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
          return r.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }));
        });
        if (axe.length) failures.push({ width, theme, route, axe });
      }
      if (errors.length) failures.push({ width, theme, errors });
      await context.close();
    }
    console.log(`Verified ${routes.length} routes at ${width}px in light and dark`);
  }
  if (failures.length) throw new Error(JSON.stringify(failures, null, 2));
  assert.deepEqual(await readFile(join(root, "assets/Resume_Sajeevan_Veeriah.pdf")), await readFile("public/assets/Resume_Sajeevan_Veeriah.pdf"));

  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));

  // Mobile navigation, journal filters and article return path.
  await page.goto(baseURL + "/");
  await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("navigation", { name: "Mobile primary" }).getByRole("link", { name: "Journal", exact: true }).click();
  await page.waitForURL(baseURL + "/blog/");
  assert.equal(await status(page).textContent(), `${blogPosts.length} posts`);
  await page.getByRole("button", { name: "Case studies", exact: true }).click();
  assert.ok(page.url().includes("topic=Case+studies") || page.url().includes("topic=Case%20studies"));
  assert.equal(await status(page).textContent(), "6 posts");
  await page.reload();
  // The journal applies ?topic= after hydration, so wait for the pressed state instead of reading it once.
  await page.locator('button[aria-pressed="true"]', { hasText: /^Case studies$/ }).waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("link", { name: "AI without the jargon: a practical starting point", exact: true }).click();
  await page.waitForURL(baseURL + "/blog/ai-without-the-jargon/");
  await page.getByRole("navigation", { name: "In this article" }).getByRole("link", { name: "Privacy settings: four different questions" }).press("Enter");
  assert.ok(page.url().endsWith("#privacy-settings"));
  await page.getByRole("link", { name: "Back to all posts", exact: true }).click();
  await page.waitForURL(baseURL + "/blog/");
  console.log("Journal navigation, topic filters, URL persistence, article contents and return path passed");

  // Desktop navigation, header contact and keyboard focus on the service link.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(baseURL + "/work/");
  await page.getByRole("navigation", { name: "Primary", exact: true }).getByRole("link", { name: "Journal", exact: true }).press("Enter");
  await page.waitForURL(baseURL + "/blog/");
  await page.getByRole("banner").getByRole("link", { name: "Contact", exact: true }).click();
  await page.waitForURL(baseURL + "/#contact");
  const requestLink = page.getByRole("link", { name: "Request a service", exact: true });
  assert.equal(await requestLink.isVisible(), true);
  await requestLink.focus();
  assert.notEqual(await requestLink.evaluate((el) => getComputedStyle(el).outlineStyle), "none");
  await Promise.all([page.waitForURL(baseURL + "/services/"), requestLink.press("Enter")]);
  assert.equal(await page.getByRole("link", { name: "Start with a Define phase", exact: true }).getAttribute("href"), "#enquire");
  assert.equal(await page.locator("#enquire select[name=topic]").inputValue(), "Project or consulting work");
  await page.goBack({ waitUntil: "networkidle" });
  assert.ok(page.url().endsWith("/#contact"), `back navigation returned to ${page.url()}`);
  if (process.env.VERIFY_LIVE_SERVICE_DESK === "1") {
    const destination = await page.goto(serviceRequestURL, { waitUntil: "networkidle", timeout: 45000 });
    assert.equal(destination.status(), 200);
    await page.locator("#request-form").waitFor();
    console.log("Live service request destination verified; no request submitted");
  }
  await page.goto(baseURL + "/#contact");
  const contactForm = page.locator("#contact form");
  assert.equal(await contactForm.count(), 1);
  assert.equal(await page.locator("#contact").evaluate((el) => /@|\+61|linkedin/i.test(el.innerText)), false, "contact section shows a contact detail");
  await contactForm.getByRole("button", { name: "Send message", exact: true }).click();
  assert.equal(await contactForm.getByLabel("Name").evaluate((el) => el.matches(":invalid")), true, "empty contact form must not send");
  assert.equal(await contactForm.locator(".form-status").first().textContent(), "");
  await contactForm.getByLabel("Name").fill("QA Visitor");
  await contactForm.getByLabel("Your email").fill("qa@example.com");
  await contactForm.getByLabel("Message").fill("Contact form check.");
  await contactForm.getByRole("button", { name: "Send message", exact: true }).click();
  // The static QA server has no /api/contact, so the form must report the failure, keep the message and reveal no address.
  await contactForm.locator('.form-status', { hasText: /could not be sent right now/ }).waitFor();
  assert.equal(await contactForm.getByLabel("Message").inputValue(), "Contact form check.");
  assert.equal(await page.locator("#contact").evaluate((el) => /@/.test(el.innerText)), false, "contact section shows a contact detail");
  assert.equal(await page.locator('a[href^="mailto:"]').count(), 0);
  // Header search opens from the keyboard and goes to the chosen result.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(baseURL + "/about/");
  const search = page.getByRole("combobox", { name: "Search the site" });
  // The shortcut listener attaches on hydration, so a press straight after load can be lost. Retry until the dialog opens.
  for (let attempt = 0; attempt < 20 && !(await search.isVisible()); attempt++) {
    await page.keyboard.press("Control+k");
    await page.waitForTimeout(250);
  }
  await search.fill("navigation rover");
  await search.press("Enter");
  await page.waitForURL(baseURL + "/work/autonomous-navigation-rover/");
  console.log("Header search passed");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL + "/about/");
  await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("navigation", { name: "Mobile primary" }).getByRole("link", { name: "Services", exact: true }).click();
  await page.waitForURL(baseURL + "/services/");
  assert.equal(await page.locator(".nav-disclosure").getAttribute("open"), null);
  console.log("Header contact, contact form, services page link, back navigation and mobile services link passed");

  // Work catalogue: filters, search, URL persistence, empty state and case study links.
  await page.goto(baseURL + "/work/");
  assert.equal(await status(page).textContent(), "26 projects");
  await page.getByRole("searchbox", { name: "Search projects" }).fill("potato");
  assert.equal(await status(page).textContent(), "2 projects");
  await page.getByRole("link", { name: "Industrial Process Simulation", exact: true }).click();
  await page.waitForURL(baseURL + "/work/industrial-process-simulation/");
  assert.ok((await page.locator(".record-meta").innerText()).includes("Independent illustrative simulation"));
  await page.getByRole("link", { name: "All work", exact: true }).click();
  await page.waitForURL(baseURL + "/work/");
  await page.getByRole("searchbox", { name: "Search projects" }).fill("WiFi");
  assert.equal(await status(page).textContent(), "1 project");
  await page.getByRole("link", { name: "NDCC Digital Platform & Public WiFi", exact: true }).press("Enter");
  await page.waitForURL(baseURL + "/work/ndcc-community-systems/");
  await page.getByRole("link", { name: "All work", exact: true }).click();
  await page.waitForURL(baseURL + "/work/");
  await page.getByRole("button", { name: "Embedded", exact: true }).click();
  await page.getByRole("searchbox", { name: "Search projects" }).fill("Industrial Display");
  assert.equal(await status(page).textContent(), "1 project");
  await page.getByRole("link", { name: "Industrial Display Controller", exact: true }).click();
  await page.waitForURL(baseURL + "/work/industrial-display-controller/");
  await page.getByRole("navigation", { name: "More case studies" }).getByRole("link", { name: /Next case study/ }).click();
  await page.waitForURL(baseURL + "/work/waterless-solar-panel-cleaner/");
  assert.equal(await page.getByRole("link", { name: "Read the research paper on Zenodo - Revision 02" }).getAttribute("href"), "https://zenodo.org/records/22865101");
  await page.goto(baseURL + "/work/");
  await page.getByRole("button", { name: "Software", exact: true }).click();
  assert.equal(await status(page).textContent(), "7 projects");
  assert.ok(page.url().includes("category=Software"));
  await page.reload();
  await page.locator('button[aria-pressed="true"]', { hasText: /^Software$/ }).waitFor({ timeout: 10000 });
  await page.getByRole("searchbox", { name: "Search projects" }).fill("no-such-system");
  await page.getByRole("heading", { name: "No matching projects" }).waitFor();
  await page.getByRole("button", { name: "Show all projects" }).click();
  assert.equal(await status(page).textContent(), "26 projects");
  await page.getByRole("searchbox", { name: "Search projects" }).fill("ataxia");
  assert.equal(await status(page).textContent(), "2 projects");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  assert.equal(await status(page).textContent(), "26 projects");
  await page.goto(baseURL + "/work/?q=" + encodeURIComponent("Panelogram Retail Shelf Planner"));
  // The catalogue applies ?q= after hydration, so wait for the filtered count instead of reading it once.
  await page.locator('[role="status"]', { hasText: /^1 project$/ }).first().waitFor({ timeout: 10000 });
  for (const href of Object.values(servicesAreas).flat().filter((h) => h.includes("?q="))) {
    await page.goto(baseURL + href);
    // The catalogue applies ?q= after hydration, so wait for the filtered count instead of reading it once.
    await page.locator('[role="status"]', { hasText: /^1 project$/ }).first().waitFor({ timeout: 10000 }).catch(() => { throw new Error(`services proof search ${href} did not narrow to one project`); });
  }
  console.log("Catalogue filters, search, URL persistence, empty recovery and case study navigation passed");

  // Theme controls stay in step and persist.
  await page.setViewportSize({ width: 1440, height: 1000 });
  // A first visit defaults to system appearance (light under default Playwright context).
  await page.goto(baseURL + "/");
  assert.equal(await page.getByLabel("Colour theme").inputValue(), "system");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await page.getByLabel("Colour theme").inputValue(), "dark");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.getByLabel("Colour theme").selectOption("system");
  assert.equal(await page.getByLabel("Colour theme").inputValue(), "system");
  await page.getByLabel("Colour theme").selectOption("light");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  assert.ok(await page.getByRole("button", { name: "Switch to dark theme" }).isVisible());
  console.log("Header toggle and footer appearance control passed");

  const roverView = page.getByRole("checkbox", { name: "Exploded view" });
  const scanner = page.locator(".rover-assembly > .rover-head");
  const position = await scanner.boundingBox();
  await roverView.press("Space");
  assert.equal(await roverView.isChecked(), true);
  await page.waitForFunction((y) => document.querySelector(".rover-assembly > .rover-head").getBoundingClientRect().top < y - 40, position.y);
  await roverView.press("Space");
  assert.equal(await roverView.isChecked(), false);
  assert.equal(await page.locator(".rover-plate a").getAttribute("href"), "/work/autonomous-navigation-rover/");

  // Interactive engineering lab, bus, dossier drawer, queue simulator and roadmap.
  await page.locator("#lab-tab-slam").click();
  const slamBefore = await page.getByTestId("slam-telemetry").innerText();
  const canvasBox = await page.locator(".eng-lab-canvas").boundingBox();
  assert.ok(canvasBox && canvasBox.width > 200);
  await page.mouse.click(canvasBox.x + canvasBox.width * 0.78, canvasBox.y + canvasBox.height * 0.30);
  await page.waitForTimeout(350);
  const slamAfter = await page.getByTestId("slam-telemetry").innerText();
  assert.notEqual(slamAfter, slamBefore, "SLAM telemetry should update after waypoint click");

  await page.locator("#lab-tab-kinematics").click();
  const armBefore = await page.getByTestId("kinematics-telemetry").innerText();
  await page.mouse.move(canvasBox.x + canvasBox.width * 0.32, canvasBox.y + canvasBox.height * 0.35);
  await page.waitForTimeout(150);
  const armAfter = await page.getByTestId("kinematics-telemetry").innerText();
  assert.equal(await page.locator(".eng-lab").getAttribute("data-lab-mode"), "kinematics");
  assert.notEqual(armAfter, armBefore, "3-DOF telemetry should update after pointer move");

  await page.locator("#lab-tab-pid").click();
  await page.getByRole("button", { name: "Underdamped", exact: true }).click();
  assert.equal(await page.getByTestId("pid-regime").textContent(), "Underdamped");
  await page.getByRole("button", { name: "Overdamped", exact: true }).click();
  assert.equal(await page.getByTestId("pid-regime").textContent(), "Overdamped");
  await page.locator("#lab-tab-slam").click();

  await page.locator(".bus-node").nth(3).click();
  assert.ok((await page.locator(".bus-inspector-head h3").textContent())?.toLowerCase().includes("autonomy"));

  await page.getByRole("button", { name: /All verified \(26\)/ }).click();
  assert.equal(await page.locator(".card-grid.compact .project-card").count(), 26);
  await page.getByRole("button", { name: /Case studies \(11\)/ }).click();
  assert.equal(await page.locator(".card-grid.compact .project-card").count(), 11);

  await page.getByRole("button", { name: "Inspect dossier" }).first().click();
  const dialog = page.locator('[role="dialog"]');
  await dialog.waitFor();
  for (let i = 0; i < 6; i += 1) await page.keyboard.press("Tab");
  assert.equal(await dialog.evaluate((el) => el.contains(document.activeElement)), true, "Focus must remain trapped inside open dossier");
  await page.keyboard.press("Escape");
  assert.equal(await dialog.count(), 0);

  const queueSection = page.locator(".queue-sim");
  await queueSection.scrollIntoViewIfNeeded();
  await queueSection.getByRole("button", { name: "50%", exact: true }).click();
  assert.equal(await queueSection.getByTestId("queue-wait").textContent(), "1.0 min");
  await queueSection.getByRole("button", { name: "80%", exact: true }).click();
  assert.equal(await queueSection.getByTestId("queue-wait").textContent(), "4.0 min");
  await queueSection.getByRole("button", { name: "95%", exact: true }).click();
  assert.equal(await queueSection.getByTestId("queue-wait").textContent(), "19.0 min");

  await page.locator(".roadmap-phase-btn").nth(2).click();
  assert.equal(await page.locator(".roadmap-phase-btn").nth(2).getAttribute("aria-selected"), "true");

  const videoProps = await page.locator("video").evaluateAll((els) =>
    els.map((v) => ({ muted: v.muted, loop: v.loop, playsInline: v.playsInline, hasPoster: Boolean(v.getAttribute("poster")) })),
  );
  assert.ok(videoProps.length >= 2 && videoProps.every((v) => v.muted && v.loop && v.playsInline && v.hasPoster));
  console.log("Interactive lab, bus, dossiers, queue simulator, roadmap and video checks passed");

  // Home page structure follows the agreed information path.
  const order = await page.evaluate(() => ["#hero-title", "#featured-title", ".card-grid.compact", "#experience", "#foundation-title", "#contact", "#project-index"].map((s) => document.querySelector(s)?.getBoundingClientRect().top + scrollY));
  assert.ok(order.every((top, i) => Number.isFinite(top) && (i === 0 || top > order[i - 1])), `home order ${order}`);
  assert.equal(await page.locator("#project-index li").count(), 26);
  assert.equal(await page.locator(".card-grid.compact .project-card").count(), 11);
  assert.equal(await page.locator("#research li").count(), 2);
  assert.equal(await page.locator('#research a[href^="https://"]').count(), 2);
  assert.equal(await page.locator(".compact-timeline").first().locator("li").count(), 9);
  await page.goto(baseURL + "/about/");
  assert.equal(await page.locator(".timeline > li").count(), 9);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText("Menu", { exact: true }).click();
  await page.getByText("Menu", { exact: true }).press("Escape");
  assert.equal(await page.locator("details.nav-disclosure").getAttribute("open"), null);
  await page.goto(baseURL);
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").textContent(), "Skip to content");
  await page.locator(":focus").press("Enter");
  assert.ok(page.url().endsWith("#main"));
  await page.goto(baseURL + "/work/ataxia-assessment-device/");
  assert.equal(await page.locator('.record-figure svg[role="img"]').count(), 1);
  assert.equal((await page.goto(baseURL + "/missing-route/")).status(), 404);
  await page.goto(baseURL + "/work/panelogram/");
  await page.waitForURL(baseURL + "/work/");
  if (pageErrors.length) throw new Error(pageErrors.join("\n"));
  console.log("Home structure, timelines, menu, skip link, full-size media, 404 and legacy redirects passed");
  await context.close();

  // Without JavaScript every project and post is still reachable.
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const plain = await nojs.newPage();
  await plain.goto(baseURL + "/");
  const plainView = plain.getByRole("checkbox", { name: "Exploded view" });
  await plainView.check();
  assert.equal(await plainView.isChecked(), true);
  assert.equal(await plain.locator(".selected-projects a").count(), 3);
  assert.equal(await plain.getByRole("link", { name: "Request a service", exact: true }).getAttribute("href"), "/services/");
  await plain.goto(baseURL + "/services/");
  assert.equal(await plain.locator(".rate-card > div").count(), 8);
  await plain.goto(baseURL + "/work/");
  assert.equal(await plain.locator("[data-project]").count(), 26);
  await plain.goto(baseURL + "/blog/");
  assert.equal(await plain.locator(".post-feature, .post-card").count(), blogPosts.length);
  await plain.getByRole("link", { name: "AI without the jargon: a practical starting point", exact: true }).click();
  assert.equal(await plain.locator(".blog-routine li").count(), 4);
  await nojs.close();
  console.log("No-JavaScript catalogue and journal passed");
  console.log(`All ${routes.length * 14} route/viewport/theme checks passed`);
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
