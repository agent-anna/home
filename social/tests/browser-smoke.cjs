const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const repoRoot = path.resolve(__dirname, "../..");
const serverRoot = repoRoot;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".md": "text/plain; charset=utf-8" };

(async () => {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = path.resolve(serverRoot, "." + pathname);
    if (!file.startsWith(serverRoot + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end("Not found"); return;
    }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.route("https://raw.githubusercontent.com/**", async route => {
    const pathname = new URL(route.request().url()).pathname;
    const marker = "/main/";
    const index = pathname.indexOf(marker);
    if (index < 0) return route.fulfill({ status: 404, body: "Unknown branch path" });
    const relative = pathname.slice(index + marker.length);
    const file = path.resolve(repoRoot, relative);
    if (!file.startsWith(repoRoot + path.sep) || !fs.existsSync(file)) {
      return route.fulfill({ status: 404, body: "Source file not found: " + relative });
    }
    return route.fulfill({ status: 200, contentType: mime[path.extname(file)] || "text/plain; charset=utf-8", body: fs.readFileSync(file) });
  });

  try {
    await page.goto("http://127.0.0.1:" + address.port + "/social/index.html", { waitUntil: "domcontentloaded" });
    await page.locator("#sourceStatus").waitFor({ state: "visible" });
    await page.waitForFunction(() => document.querySelector("#catalogueCount")?.textContent.includes("songs"), null, { timeout: 20000 });
    await page.locator("#todayBtn").focus();
    await page.keyboard.press("Tab");
    const nextKeyboardTarget = await page.evaluate(() => document.activeElement?.id);
    if (!nextKeyboardTarget || nextKeyboardTarget === "todayBtn" || nextKeyboardTarget === "BODY") throw new Error("Keyboard Tab did not move to the next control.");
    const songCount = await page.locator("#songSelect option").count();
    if (songCount < 100) throw new Error("Catalogue did not load: only " + songCount + " song options.");
    const platformCount = await page.locator("[data-asset]").count();
    if (platformCount !== 8) throw new Error("Expected seven platform posts plus a separate YouTube title field; found " + platformCount + " editable fields.");
    const selectedTitle = await page.locator("#songSelect option:checked").innerText();
    const youtubeTitle = await page.locator("#asset_youtubeTitle").inputValue();
    const youtubeDescription = await page.locator("#asset_youtube").inputValue();
    if (!youtubeTitle.includes(selectedTitle) || youtubeTitle.includes("#") || !youtubeDescription.includes(selectedTitle)) throw new Error("YouTube title and description are not separate, song-specific publishing assets.");
    const voices = await page.locator("#voiceSelect option").count();
    if (voices < 100) throw new Error("International Neural voice catalogue did not load; found " + voices + ".");
    await page.locator("#tabButtonProduce").click();
    await page.locator("#asset_tiktok").fill("Browser test draft - editable and locally saved.");
    await page.waitForFunction(() => {
      const key = Object.keys(localStorage).find(k => k.startsWith("strayd_stage1_campaign_v1_") && !k.endsWith("_last"));
      return key && JSON.parse(localStorage.getItem(key)).assets.tiktok.includes("Browser test draft");
    });
    await page.locator("#pressEditor").fill("FOR IMMEDIATE RELEASE\n\nSTRAYD browser test press release.\n\nThis paragraph verifies the A4 press preview and its measurement.");
    await page.locator("#previewPress").click();
    await page.locator("#pressPreview").waitFor({ state: "visible" });
    const previewText = await page.locator("#pressPreview").innerText();
    if (!previewText.includes("STRAYD browser test press release")) throw new Error("A4 preview did not display the editable press text.");
    await page.waitForFunction(() => document.querySelector("#pressFit")?.textContent.includes("Editorial preview") && document.querySelector("#pressFit")?.textContent.includes("A4 page"));
    const fit = await page.locator("#pressFit").innerText();
    if (!fit.includes("A4 page")) throw new Error("A4 preview did not report its page-fit result.");
    const [htmlDownload] = await Promise.all([page.waitForEvent("download"), page.locator("#htmlPress").click()]);
    const htmlPath = await htmlDownload.path();
    const htmlExport = fs.readFileSync(htmlPath, "utf8");
    if (!htmlExport.includes("pr-songtitle") || !htmlExport.includes("DVS RADIO") || !htmlExport.includes("press-sheet")) throw new Error("Standalone press HTML did not preserve the world-media design.");
    const [pdfDownload] = await Promise.all([page.waitForEvent("download"), page.locator("#printPress").click()]);
    const pdfPath = await pdfDownload.path();
    const pdf = fs.readFileSync(pdfPath);
    if (pdf.length < 1000 || pdf.toString("latin1", 0, 5) !== "%PDF-") throw new Error("The SAVE PRESS PDF control did not produce a valid PDF download.");
    const pdfPageMarkers = (pdf.toString("latin1").match(new RegExp("/Type /Page(?!s)", "g")) || []).length;
    if (pdfPageMarkers < 1) throw new Error("The downloaded A4 PDF contains no page objects.");
    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    if (mobile.scroll > mobile.width + 2) throw new Error("Mobile layout has horizontal overflow: " + JSON.stringify(mobile));
    const accessibility = await new AxeBuilder({ page }).analyze();
    const serious = accessibility.violations.filter(v => v.impact === "serious" || v.impact === "critical");
    if (serious.length) throw new Error("Serious accessibility violations: " + serious.map(v => v.id + ": " + v.help).join(" | "));
    const songBiblePage = await context.newPage();
    songBiblePage.on("pageerror", error => pageErrors.push("Song Bible: " + error.message));
    await songBiblePage.goto("http://127.0.0.1:" + address.port + "/bible/song-bible/index.html", { waitUntil: "domcontentloaded" });
    await songBiblePage.waitForFunction(() => document.querySelector("#sourceStatus")?.textContent.includes("Master catalogue loaded"), null, { timeout: 20000 });
    const songBibleButtons = songBiblePage.locator(".song-link");
    const songBibleCount = await songBibleButtons.count();
    if (songBibleCount !== songCount) throw new Error("Song Bible did not show every master catalogue song. Social: " + songCount + ", Song Bible: " + songBibleCount);
    const sorted = await songBiblePage.evaluate(() => {
      const titles = [...document.querySelectorAll(".song-link")].map(node => node.textContent.trim());
      const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
      return titles.every((title, index) => index === 0 || collator.compare(titles[index - 1], title) <= 0);
    });
    if (!sorted) throw new Error("Song Bible A-Z table of contents is not sorted by song title.");
    await songBiblePage.locator("#songSearch").fill("Andaman Escape");
    await songBiblePage.waitForFunction(() => document.querySelectorAll(".song-link").length > 0);
    const searchedTitle = await songBibleButtons.first().innerText();
    if (!searchedTitle.includes("Andaman Escape")) throw new Error("Song Bible title search did not find the requested song.");
    await songBiblePage.locator("#songSearch").fill("");
    await songBibleButtons.first().click();
    await songBiblePage.waitForFunction(() => document.querySelector("#knowledgeStatus")?.textContent.includes("empty placeholder shown") || document.querySelector("#knowledgeStatus")?.textContent.includes("Knowledge record loaded."));
    const selectedBibleTitle = await songBiblePage.locator("#selectedTitle").innerText();
    const bibleArt = await songBiblePage.locator("#cover").getAttribute("src");
    if (!selectedBibleTitle || !bibleArt || !bibleArt.startsWith("https://")) throw new Error("Song Bible did not reuse the master title and artwork URL.");
    const bibleSections = await songBiblePage.locator("#knowledgeSections h3").allTextContents();
    for (const section of ["Lyrics", "Song story and meaning", "Recording and versions", "Radio plays", "Touring and live history", "Charts", "Press and media"]) {
      if (!bibleSections.includes(section)) throw new Error("Song Bible is missing its " + section + " research section.");
    }
    await songBiblePage.setViewportSize({ width: 390, height: 844 });
    const bibleMobile = await songBiblePage.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    if (bibleMobile.scroll > bibleMobile.width + 2) throw new Error("Song Bible mobile layout has horizontal overflow: " + JSON.stringify(bibleMobile));
    const bibleAccessibility = await new AxeBuilder({ page: songBiblePage }).analyze();
    const bibleSerious = bibleAccessibility.violations.filter(v => v.impact === "serious" || v.impact === "critical");
    if (bibleSerious.length) throw new Error("Song Bible serious accessibility violations: " + bibleSerious.map(v => v.id + ": " + v.help).join(" | "));

    if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
    console.log(JSON.stringify({ result: "PASS", catalogueSongs: songCount, songBibleSongs: songBibleCount, songBibleAtoZ: "PASS", songBibleTitleSearch: "PASS", songBibleEmptyPlaceholder: "PASS", songBibleMasterArtwork: "PASS", songBibleResearchSections: bibleSections, songBibleMobile: "PASS", songBibleSeriousAccessibilityViolations: bibleSerious.length, neuralVoices: voices, platformEditors: platformCount, localDraftSave: "PASS", a4Preview: "PASS", a4FitMeasurement: fit, styledHtml: "PASS", a4Pdf: "PASS", a4PdfPageObjects: pdfPageMarkers, pdfFilename: pdfDownload.suggestedFilename(), mobileViewport: "PASS", keyboardNavigation: "PASS", seriousAccessibilityViolations: serious.length, allAccessibilityFindings: accessibility.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help })), pageErrors }, null, 2));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
