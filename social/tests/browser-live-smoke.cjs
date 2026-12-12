const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const JSZip = require("jszip");

const repoRoot = path.resolve(__dirname, "../..");
const appRoot = path.join(repoRoot, "social");
const fixtureDir = __dirname;
const branch = "main";
const token = process.env.GH_TOKEN;
if (!token) throw new Error("GH_TOKEN is required for the gated UI integration test.");
const live = JSON.parse(fs.readFileSync(path.join(fixtureDir, "live-result.json"), "utf8"));
const campaignPath = path.join(repoRoot, "strayd/manual-dahl-preview.json");
const campaignRaw = fs.readFileSync(campaignPath, "utf8");
const campaign = JSON.parse(campaignRaw);
const artifactZip = fs.readFileSync(path.join(fixtureDir, "live-tts-artifact.zip"));
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".md": "text/plain; charset=utf-8" };
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "accept, authorization, content-type, x-github-api-version",
  "Access-Control-Max-Age": "86400"
};

(async () => {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    const file = path.resolve(appRoot, "." + pathname);
    if (!file.startsWith(appRoot + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end("Not found"); return;
    }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const pageErrors = [];
  let dahlDispatch = null, ttsDispatch = null;

  await page.route("https://raw.githubusercontent.com/**", async route => {
    const pathname = new URL(route.request().url()).pathname;
    const marker = "/" + branch + "/";
    const index = pathname.indexOf(marker);
    if (index < 0) return route.fulfill({ status: 404, body: "Unknown branch path" });
    const relative = pathname.slice(index + marker.length);
    const file = path.resolve(repoRoot, relative);
    if (!file.startsWith(repoRoot + path.sep) || !fs.existsSync(file)) {
      return route.fulfill({ status: 404, body: "Source file not found: " + relative });
    }
    return route.fulfill({ status: 200, contentType: mime[path.extname(file)] || "text/plain; charset=utf-8", body: fs.readFileSync(file) });
  });

  await page.route("https://api.github.com/**", async route => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (pathname.endsWith("/actions/workflows/dahl-dispatch.yml/dispatches") && req.method() === "POST") {
      dahlDispatch = JSON.parse(req.postData() || "{}");
      return route.fulfill({ status: 204, headers: cors });
    }
    if (pathname.endsWith("/actions/workflows/dahl-dispatch.yml/runs") && req.method() === "GET") {
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify({
        workflow_runs: [{
          id: 99000001, path: ".github/workflows/dahl-dispatch.yml", event: "workflow_dispatch",
          head_branch: branch, created_at: new Date().toISOString(), status: "completed",
          conclusion: "success", html_url: "https://github.com/agent-anna/home/actions/runs/99000001"
        }]
      }) });
    }
    if (pathname.endsWith("/contents/strayd/manual-dahl-preview.json") && req.method() === "GET") {
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify({
        name: "manual-dahl-preview.json", path: "strayd/manual-dahl-preview.json", encoding: "base64",
        content: Buffer.from(campaignRaw, "utf8").toString("base64")
      }) });
    }
    if (pathname.endsWith("/actions/workflows/strayd-edge-tts.yml/dispatches") && req.method() === "POST") {
      ttsDispatch = JSON.parse(req.postData() || "{}");
      return route.fulfill({ status: 204, headers: cors });
    }
    if (pathname.endsWith("/actions/workflows/strayd-edge-tts.yml/runs") && req.method() === "GET") {
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify({
        workflow_runs: [{
          id: live.tts_run_id, event: "workflow_dispatch", head_branch: branch,
          created_at: new Date().toISOString(), status: "completed", conclusion: "success",
          html_url: "https://github.com/agent-anna/home/actions/runs/" + live.tts_run_id
        }]
      }) });
    }
    if (pathname.endsWith("/actions/runs/" + live.tts_run_id + "/artifacts") && req.method() === "GET") {
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify({
        artifacts: [{ id: live.artifact_id, name: "strayd-mp3-output", expired: false }]
      }) });
    }
    if (pathname.endsWith("/actions/artifacts/" + live.artifact_id + "/zip") && req.method() === "GET") {
      return route.fulfill({ status: 200, headers: { ...cors, "Content-Type": "application/zip" }, body: artifactZip });
    }
    return route.fulfill({ status: 404, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify({ message: "Unexpected API request in UI integration test: " + req.method() + " " + pathname }) });
  });

  page.on("pageerror", error => pageErrors.push(error.message));
  try {
    await page.goto("http://127.0.0.1:" + address.port + "/index.html", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#catalogueCount")?.textContent.includes("songs"), null, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelector("#voiceSelect")?.options.length > 100, null, { timeout: 20000 });
    const songCount = await page.locator("#songSelect option").count();
    const voice = await page.locator("#voiceSelect").inputValue();
    if (songCount < 100) throw new Error("Master catalogue failed to load in the app.");
    if (voice !== live.voice) throw new Error("The global voice did not default to the tested Neural voice: " + voice);
    await page.locator("#ghPat").fill(token);

    await page.locator("#generateAi").click();
    await page.waitForFunction(() => document.querySelector("#aiStatus")?.textContent.includes("AI campaign loaded and saved locally."), null, { timeout: 15000 });
    if (!dahlDispatch) throw new Error("The Generate Campaign button did not dispatch the Groq workflow.");
    const campaignRequest = JSON.parse(dahlDispatch.inputs.campaign_json);
    if (campaignRequest.platforms.length !== 7) throw new Error("The UI did not send seven Bible-derived platform briefs.");
    if (campaignRequest.platforms.find(p => p.id === "x")?.character_limit !== 280) throw new Error("The UI campaign payload did not read X's live Bible limit.");
    const ids = ["tiktok", "instagram", "x", "facebook", "reels", "shorts", "youtube"];
    for (const id of ids) {
      const value = await page.locator("#asset_" + id).inputValue();
      if (!value.trim()) throw new Error("The Groq result did not populate the " + id + " editor.");
    }
    const selectedTitle = await page.locator("#songSelect option:checked").innerText();
    const youtubeTitle = await page.locator("#asset_youtubeTitle").inputValue();
    const youtubeDescription = await page.locator("#asset_youtube").inputValue();
    if (!youtubeTitle.includes(selectedTitle) || youtubeTitle.length > 100 || youtubeTitle.includes("#") || !youtubeDescription.includes(selectedTitle)) {
      throw new Error("Groq YouTube title and description were not returned as separate, correctly optimized publishing fields.");
    }
    if (!(await page.locator("#djIntro").inputValue()).trim()) throw new Error("The DJ intro was not loaded as its own asset.");
    if (!(await page.locator("#pressEditor").inputValue()).trim()) throw new Error("The press release was not loaded as its own asset.");
    await page.locator("#previewPress").click();
    await page.waitForFunction(() => document.querySelector("#pressFit")?.textContent.includes("Measured:"));
    const pressFit = await page.locator("#pressFit").innerText();

    const downloadPromise = page.waitForEvent("download");
    await page.locator("#batchMp3").click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    const downloaded = fs.readFileSync(downloadPath);
    if (download.suggestedFilename() !== "STRAYD_" + (await page.locator("#songSelect").inputValue()) + "_ALL_AUDIO.zip") {
      throw new Error("Unexpected campaign ZIP filename: " + download.suggestedFilename());
    }
    if (!ttsDispatch) throw new Error("The batch MP3 button did not dispatch the Neural TTS workflow.");
    const ttsInputs = ttsDispatch.inputs;
    if (ttsInputs.task !== "generate_batch" || ttsInputs.voice !== voice) throw new Error("The batch did not use the single selected global voice.");
    const audioItems = JSON.parse(ttsInputs.batch_json);
    if (audioItems.length !== 9) throw new Error("The UI batch did not include seven platforms, DJ intro and press release.");
    const zip = await JSZip.loadAsync(downloaded);
    const mp3Files = Object.values(zip.files).filter(file => !file.dir && file.name.toLowerCase().endsWith(".mp3"));
    if (mp3Files.length !== 9) throw new Error("The UI download did not contain nine MP3 files.");
    const sizes = [];
    for (const file of mp3Files) sizes.push((await file.async("uint8array")).length);
    if (sizes.some(size => size < 1000)) throw new Error("The UI ZIP contains an empty or undersized MP3.");
    if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
    console.log(JSON.stringify({
      result: "PASS",
      appCatalogueSongs: songCount,
      globalNeuralVoice: voice,
      groqButton: "PASS",
      sevenBibleDerivedPosts: "PASS",
      separateDjIntro: "PASS",
      separatePressRelease: "PASS",
      pressA4Measurement: pressFit,
      batchMp3Button: "PASS",
      singleGlobalVoiceForBatch: ttsInputs.voice,
      campaignAudioFiles: mp3Files.map(f => f.name),
      mp3Bytes: sizes,
      downloadedFilename: download.suggestedFilename(),
      pageErrors
    }, null, 2));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
