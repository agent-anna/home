const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const repoRoot = path.resolve(root, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const catalogue = JSON.parse(fs.readFileSync(path.join(repoRoot, "strayd/core-catalog.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "strayd/campaign-manifest.json"), "utf8"));
const socialBible = fs.readFileSync(path.join(repoRoot, "bible/SOCIAL-BIBLE.md"), "utf8");
const pressStandard = fs.readFileSync(path.join(repoRoot, "bible/standards/PRESS-RELEASE-STANDARD.md"), "utf8");
const groqWorkflow = fs.readFileSync(path.join(repoRoot, ".github/workflows/dahl-dispatch.yml"), "utf8");
const pressContractWorkflow = fs.readFileSync(path.join(repoRoot, ".github/workflows/press-release-contract-check.yml"), "utf8");
const radioSchedule = JSON.parse(fs.readFileSync(path.join(repoRoot, "strayd/radio-schedule.json"), "utf8"));
const inline = html.match(/<script>([\s\S]*?)<\/script>/);

test("application JavaScript and service worker parse", () => {
  assert.ok(inline, "inline application script exists");
  assert.doesNotThrow(() => new vm.Script(inline[1]));
  assert.doesNotThrow(() => new vm.Script(sw));
});

test("campaign facts and canonical destinations are read from approved sources, not hard-coded in the app", () => {
  assert.doesNotMatch(html, /150\+/);
  assert.doesNotMatch(html, /radio\.strayd\.com/);
  assert.doesNotMatch(html, /DISCOVER STRAYD/);
  assert.match(html, /function approvedCampaignHeadline\(\)/);
  assert.match(html, /function approvedDiscoveryHeading\(\)/);
  assert.match(html, /function catalogueArtist\(\)/);
  assert.match(html, /function validateMasterCatalogue\(data\)/);
  assert.match(html, /The canonical DVS RADIO destination is missing from Links and Rights/);
  assert.doesNotMatch(groqWorkflow, /catalogue of more than 150 songs/);
  assert.doesNotMatch(groqWorkflow, /track\.get\("artist"\) or "Martin Strayd"/);
  assert.match(groqWorkflow, /Bible-approved discovery heading and destinations/);
});

test("the live master catalogue is the app's song source", () => {
  assert.equal(catalogue.songs.length, catalogue.total);
  assert.ok(catalogue.songs.length > 100);
  assert.match(html, /strayd\/core-catalog\.json/);
  assert.match(html, /catalogue\.songs/);
});

test("the Social Maker loads only the Bible sources it consumes", () => {
  assert.deepEqual(manifest.clientRequiredFiles, [
    "bible/SOCIAL-BIBLE.md",
    "bible/standards/PRESS-RELEASE-STANDARD.md",
    "bible/references/ARTIST-AND-RADIO-PROFILE.md",
    "bible/references/STRAYD-LINKS-AND-RIGHTS.md"
  ]);
  assert.match(html, /manifest\.clientRequiredFiles/);
  assert.match(html, /clientFiles\.some\(path=>!manifest\.requiredFiles\.includes\(path\)\)/);
});

test("offline source cache is versioned and stale data is visibly flagged", () => {
  assert.match(html, /CACHE_MAX_AGE_MS=7\*24\*60\*60\*1000/);
  assert.match(html, /savedAt:Date\.now\(\)/);
  assert.match(html, /older than 7 days/);
});

test("the maintained Social Maker and main Radio use the same master catalogue, not songs-db", () => {
  const radioHtml = fs.readFileSync(path.join(repoRoot, "strayd/radio.html"), "utf8");
  assert.match(html, /strayd\/core-catalog\.json/);
  assert.doesNotMatch(html, /songs-db\.json/);
  assert.match(radioHtml, /core-catalog\.json/);
  assert.doesNotMatch(radioHtml, /songs-db\.json/);
});

test("Song Bible A-Z interface is generated from the master catalogue", () => {
  const songBibleHtml = fs.readFileSync(path.join(repoRoot, "bible/song-bible/index.html"), "utf8");
  const schema = JSON.parse(fs.readFileSync(path.join(repoRoot, "bible/song-bible/record.schema.json"), "utf8"));
  const inline = songBibleHtml.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(inline, "Song Bible interface has an application script");
  assert.doesNotThrow(() => new vm.Script(inline[1]));
  assert.match(songBibleHtml, /strayd\/core-catalog\.json/);
  assert.match(songBibleHtml, /Search by song title/);
  assert.match(songBibleHtml, /sortedSongs/);
  assert.match(songBibleHtml, /No research record yet - empty placeholder shown/);
  assert.match(songBibleHtml, /resolveArtwork\(song\.art\)/);
  assert.match(songBibleHtml, /function renderMasterMeta\(song\)/);
  assert.match(songBibleHtml, /lyrics\.rightsBasis/);
  assert.match(songBibleHtml, /aria-live="polite"/);
  assert.doesNotMatch(songBibleHtml, /STRAYD-ID-001|150\+/);
  assert.equal(schema.properties.lyrics.properties.sourceUrl.type, "string");
  assert.ok(schema.properties.lyrics.properties.rightsBasis.enum.includes("artist_supplied"));
  assert.equal(schema.properties.title, undefined);
  assert.equal(schema.properties.artist, undefined);
  assert.equal(schema.properties.art, undefined);
  assert.equal(schema.properties.songId.type, "string");
});

test("campaign references are driven by the manifest", () => {
  assert.ok(manifest.requiredFiles.includes("bible/SOCIAL-BIBLE.md"));
  assert.ok(manifest.requiredFiles.includes("bible/MASTER-BIBLE.md"));
  assert.ok(manifest.requiredFiles.includes("bible/VOICE-AND-BROADCAST-STANDARD.md"));
  assert.ok(manifest.requiredFiles.includes("bible/standards/PRESS-RELEASE-STANDARD.md"));
  assert.match(html, /manifest\.requiredFiles/);
});

test("all seven platform laws and limits are read from the Social Bible", () => {
  const names = ["TikTok", "Instagram", "X", "Facebook", "Instagram Reels", "YouTube Shorts", "YouTube Video"];
  for (const name of names) {
    assert.ok(socialBible.includes("- " + name + ": **"), "missing editorial law: " + name);
    assert.ok(socialBible.includes("- " + name + ": maximum "), "missing platform limit: " + name);
  }
  assert.match(html, /function platformRule\(p\)/);
  assert.match(html, /sources\["bible\/SOCIAL-BIBLE\.md"\]/);
  assert.doesNotMatch(inline[1], /law:"(?:PATTERN INTERRUPT|IDENTITY|IDEA|BELONGING|VISUAL STORY|FAST SEARCHABLE|CONTEXT)/);
});

test("Groq campaign objectives and limits are derived from the live Social Bible", () => {
  const start = inline[1].indexOf("function campaignRequest(){");
  const end = inline[1].indexOf("\nasync function runGroqCampaign", start);
  assert.ok(start >= 0 && end > start, "campaignRequest function is present");
  const fn = inline[1].slice(start, end);
  const artistHelperStart = inline[1].indexOf("function catalogueArtist(){");
  const artistHelperEnd = inline[1].indexOf("\nfunction approvedCampaignHeadline", artistHelperStart);
  assert.ok(artistHelperStart >= 0 && artistHelperEnd > artistHelperStart, "master-catalogue artist helper is present");
  const artistHelper = inline[1].slice(artistHelperStart, artistHelperEnd);
  assert.doesNotMatch(fn, /2200|63206|PATTERN INTERRUPT|IDENTITY \/ AESTHETIC|FAST SEARCHABLE DISCOVERY/);
  const rights = "- DVS RADIO / STRAYD SCENE: https://radio.strayd.com/";
  const profile = "## Artist biography\nMartin Strayd is an Australian artist.\n## Verified world radio reach\nArtist-confirmed international radio activity: 11 countries across six continents, with 12 radio spins. Countries: Montenegro, Nigeria, Philippines, Australia, Chile, Canada, Indonesia, France, Thailand, USA and Ecuador.";
  const result = vm.runInNewContext(artistHelper + "\n" + fn + "; campaignRequest()", {
    selected: { id: "test-song", title: "Test Song", description: "Verified test description" },
    campaignSong: { id: "test-song", title: "Test Song", description: "Verified test description" },
    campaignVoice: "en-US-AriaNeural",
    verifiedVideos: {},
    sources: {
      "bible/SOCIAL-BIBLE.md": { text: socialBible },
      "bible/references/STRAYD-LINKS-AND-RIGHTS.md": { text: rights },
      "bible/references/ARTIST-AND-RADIO-PROFILE.md": { text: profile }
    },
    catalogue: { artist: "Martin Strayd", songs: [{ id: "test-song", title: "Test Song", description: "Verified test description" }] },
    $: id => ({ value: id === "objective" ? "catalogue_discovery" : "" })
  });
  assert.equal(result.platforms.length, 7);
  const expected = [
    ["tiktok", "TikTok", 2200, 5],
    ["instagram", "Instagram", 2200, 5],
    ["x", "X", 280, 2],
    ["facebook", "Facebook", 63206, 5],
    ["reels", "Instagram Reels", 2200, 5],
    ["shorts", "YouTube Shorts", 5000, 5],
    ["youtube", "YouTube Video", 5000, 5]
  ];
  for (const [id, label, chars, tags] of expected) {
    const item = result.platforms.find(p => p.id === id);
    const law = socialBible.split("\n").find(line => line.trim().startsWith("- " + label + ": **"));
    const limits = socialBible.split("\n").find(line => line.trim().startsWith("- " + label + ": maximum "));
    assert.ok(item && law && limits, "Bible contains " + label + " law and limit");
    assert.equal(item.objective, law.match(/\*\*(.+?)\*\*/)[1]);
    assert.equal(item.character_limit, chars);
    assert.equal(item.hashtag_limit, tags);
  }
  assert.equal(result.platforms.find(p => p.id === "youtube").title_character_limit, 100);
  assert.equal(result.platforms.find(p => p.id === "youtube").title_required, true);
});

test("publishable social copy always receives Bible-limited hashtags", () => {
  assert.match(socialBible, /Every publishable social caption must include relevant, searchable hashtags/);
  assert.match(socialBible, /X: include 1-2 relevant hashtags/);
  assert.match(socialBible, /include 3-5 relevant hashtags/);
  assert.match(groqWorkflow, /_tag_specs =/);
  assert.match(groqWorkflow, /_minimum_tags = min\(2 if _field == "x" else 3, _tag_limit\)/);
  assert.match(groqWorkflow, /required hashtags were added/);
  assert.match(groqWorkflow, /_song_tag = "#"/);
});

test("daily press is song-first and excludes ownership boilerplate", () => {
  assert.match(pressStandard, /song-specific story should normally contain approximately 70-100 words/);
  assert.match(pressStandard, /approximately 220-320 words of editorial copy before destinations/);
  assert.match(pressStandard, /ownership or rights-management language/);
  assert.match(groqWorkflow, /song-specific story should normally contain approximately/);
  assert.match(groqWorkflow, /11 countries across six continents, with 12 radio spins/);
  assert.doesNotMatch(groqWorkflow, /more than 10 global radio stations/);
  assert.match(pressContractWorkflow, /11 countries across six continents, with 12 radio spins/);
  for (const country of ["Montenegro", "Nigeria", "Philippines", "Australia", "Chile", "Canada", "Indonesia", "France", "Thailand", "USA", "Ecuador"]) {
    assert.ok(pressContractWorkflow.includes(country), "press contract validates radio country: " + country);
  }
  assert.doesNotMatch(pressContractWorkflow, /more than 10 global radio stations/);
  assert.match(groqWorkflow, /Never include masters, publishing, ownership, licensing/);
  assert.match(groqWorkflow, /press_anchor\("Approved standfirst"\)/);
  assert.match(groqWorkflow, /_press_blocks_assembled = \[/);
  assert.match(groqWorkflow, /forbidden ownership or rights-management copy/);
  assert.doesNotMatch(groqWorkflow, /approved_ownership|ownership_footer|Approved ownership wording|ownership footer|© Martin Strayd/);
  assert.doesNotMatch(groqWorkflow, /protected_before|protected_after|radio_blocks/);
  assert.doesNotMatch(groqWorkflow, /300-450 words|45-55 words|exact approved ownership wording/);
  assert.match(pressStandard, /The written presenter name is \*\*Veg Anna\*\*/);
});

test("offline press fallback follows the current standard and contains no ownership footer", () => {
  const source = inline[1];
  const helpersStart = source.indexOf("function catalogueArtist(){");
  const helpersEnd = source.indexOf("function buildFallbackDjIntro", helpersStart);
  const fallbackStart = source.indexOf("function fallbackPressStory");
  const fallbackEnd = source.indexOf("function fillStarterExtras", fallbackStart);
  assert.ok(helpersStart >= 0 && helpersEnd > helpersStart, "current press anchor helpers exist");
  assert.ok(fallbackStart >= 0 && fallbackEnd > fallbackStart, "offline press builder exists");
  const functions = source.slice(helpersStart, helpersEnd) + source.slice(fallbackStart, fallbackEnd);
  const release = vm.runInNewContext(
    functions + '; buildFallbackPressRelease({id:"test-song",title:"Test Song",description:""})',
    {
      sources: {
        "bible/references/ARTIST-AND-RADIO-PROFILE.md": { text: fs.readFileSync(path.join(repoRoot, "bible/references/ARTIST-AND-RADIO-PROFILE.md"), "utf8") },
        "bible/references/STRAYD-LINKS-AND-RIGHTS.md": { text: fs.readFileSync(path.join(repoRoot, "bible/references/STRAYD-LINKS-AND-RIGHTS.md"), "utf8") },
        "bible/standards/PRESS-RELEASE-STANDARD.md": { text: pressStandard }
      },
      catalogue: { artist: "Martin Strayd" },
      verifiedVideos: {},
      $: () => ({ value: "" })
    }
  );
  assert.match(release, /FOR IMMEDIATE RELEASE/);
  const approvedHeadline = pressStandard.match(/^\*\*Campaign headline\*\*\s*\n\s*"([^"]+)"/m)?.[1];
  assert.ok(approvedHeadline, "the Press Release Standard supplies the campaign headline");
  assert.ok(release.includes(approvedHeadline), "the fallback release uses the Bible-approved headline");
  assert.match(release, /Martin Strayd's Test Song takes the spotlight/);
  assert.match(release, /11 countries across six continents, with 12 radio spins/);
  for (const country of ["Montenegro", "Nigeria", "Philippines", "Australia", "Chile", "Canada", "Indonesia", "France", "Thailand", "USA", "Ecuador"]) {
    assert.ok(release.includes(country), "press release includes confirmed radio country: " + country);
  }
  assert.doesNotMatch(release, /more than 10 global radio stations/);
  assert.match(release, /The Daily Very Show with Veg Anna/);
  assert.match(release, /DVS RADIO/);
  assert.match(release, /DISCOVER DVS RADIO/);
  assert.doesNotMatch(release, /\\b(?:masters?|publishing|ownership|licensing|royalt(?:y|ies)|permissions?|rights management)\\b/i);
  const editorial = release.split("DISCOVER DVS RADIO")[0];
  const words = (editorial.match(/\b[\w’'-]+\b/g) || []).length;
  assert.ok(words >= 220 && words <= 320, "offline editorial copy has 220-320 words; received " + words);
  const story = source.slice(fallbackStart, fallbackEnd);
  assert.match(story, /count<70\|\|count>100/);
  assert.match(source.slice(helpersStart, helpersEnd), /Approved recurring copy/);
});

test("GitHub PAT is session-only and never persisted with drafts or cache", () => {
  assert.match(html, /id="ghPat" type="password"/);
  assert.match(html, /GITHUB PAT \/ SESSION ONLY/);
  assert.match(inline[1], /const sessionToken=\(\)=>\$\("ghPat"\)\.value\.trim\(\)/);
  assert.doesNotMatch(inline[1], /localStorage\.(?:getItem|setItem)\([^)]*(?:ghPat|token|\bpat\b)/i);
  assert.doesNotMatch(inline[1], /localStorage\.(?:getItem|setItem)\([^)]*sessionToken/i);
});

test("offline source cache, per-song drafts and exports are present", () => {
  assert.match(html, /CACHE_MAX_AGE_MS=7\*24\*60\*60\*1000/);
  assert.match(html, /savedAt:Date\.now\(\),text:value/);
  assert.match(html, /older than 7 days/);
  assert.ok(html.includes("localStorage.setItem(DRAFT_KEY+\"_\"+selected.id"));
  assert.ok(html.includes("localStorage.getItem(DRAFT_KEY+\"_\"+targetId"));
  assert.ok(html.includes('id="exportText"'));
  assert.ok(html.includes('id="exportJson"'));
  assert.ok(inline[1].includes('$("exportText").addEventListener("click"'));
  assert.ok(inline[1].includes('$("exportJson").addEventListener("click"'));
  assert.match(sw, /caches\.open\(CACHE\)/);
  assert.match(sw, /k\.startsWith\("strayd-stage1-shell-"\)/, "service worker must not delete other site caches");
});

test("press release has an A4 preview, measured fit status and print-to-PDF path", () => {
  for (const id of ["previewPress", "printPress", "pressFit", "pressPreviewWrap", "pressPreview"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing press layout control: " + id);
  }
  assert.match(html, /@page\{size:A4/);
  assert.match(html, /page\.scrollHeight/);
  assert.match(inline[1], /function renderPressPreview\(\)/);
  assert.match(inline[1], /page\.scrollHeight/);
  assert.match(inline[1], /function makePdfBlob\(title,text,kind\)/);
  assert.match(inline[1], /const pressMode=String\(kind/);
  assert.match(inline[1], /document\.querySelector\("#pressPreview \.pr-art"\)/);
  assert.ok(html.includes('id="htmlPress"'), "standalone styled HTML export control exists");
  assert.match(inline[1], /STRAYD-SINGLE-OF-THE-DAY-PRESS-RELEASE\.html/);
  assert.match(inline[1], /function savePdf\(title,text,kind\)/);
});

test("the app remains draft-only and does not publish", () => {
  assert.match(html, /publish manually/);
  assert.match(inline[1], /approval:"draft - not approved",publishing:"manual only"/);
  assert.match(html, /publishing:"manual only"/);
  assert.match(html, /approval:"draft - not approved"/);
  assert.ok(inline[1].includes("actions/workflows/dahl-dispatch.yml/dispatches"));
  assert.ok(inline[1].includes("actions/workflows/strayd-edge-tts.yml/dispatches"));
  assert.doesNotMatch(inline[1], /api\.instagram\.com|graph\.facebook\.com|api\.tiktok\.com|publish_video|create_post/i);
});

test("seven separate editable platform assets are defined", () => {
  const start = inline[1].indexOf("const platforms=[");
  const end = inline[1].indexOf("];", start);
  const ids = [...inline[1].slice(start, end).matchAll(/id:"([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(ids, ["tiktok", "instagram", "x", "facebook", "reels", "shorts", "youtube"]);
  for (const id of ids) assert.ok(html.includes('data-asset='));
  assert.match(inline[1], /youtubeTitle:title\+/);
  assert.match(inline[1], /data-asset='youtubeTitle'/);
  assert.match(inline[1], /YOUTUBE VIDEO TITLE - 100-CHARACTER LIMIT/);
  assert.match(inline[1], /next\.youtubeTitle=dispatch\.ytTitle/);
  assert.match(inline[1], /values\.youtubeTitle/);
  assert.match(inline[1], /platforms\.forEach\(platform=>\{drafts\[platform\.id\]=withFallbackHashtags/);
  assert.doesNotMatch(inline[1], /withFallbackHashtags\("youtubeTitle"/);
  assert.doesNotMatch(inline[1], /next\.youtube=\[dispatch\.ytTitle,dispatch\.ytDesc\]/);
});

test("Reels and Shorts produce separate editable video-production briefs", () => {
  assert.match(inline[1], /INSTAGRAM REELS \/ EDITABLE PRODUCTION BRIEF/);
  assert.match(inline[1], /YOUTUBE SHORTS \/ EDITABLE PRODUCTION BRIEF/);
  for (const marker of ["SHOT SEQUENCE:", "ON-SCREEN TEXT:", "APPROVED SONG EXCERPT:", "END CARD:"]) {
    assert.ok(inline[1].includes(marker), "missing short-form video brief element: " + marker);
  }
  assert.match(inline[1], /REELS VIDEO EDIT BRIEF \+ CAPTION/);
  assert.match(inline[1], /SHORTS VIDEO EDIT BRIEF \+ TITLE \+ DESCRIPTION/);
  assert.match(socialBible, /Required video-production brief structure/);
  assert.match(socialBible, /stable catalogue ID and title/);
  assert.match(socialBible, /Do not invent excerpt timestamps/);
});


test("Today's Single is read from the Radio schedule, not guessed", () => {
  assert.ok(radioSchedule.current);
  assert.ok(radioSchedule.days);
  assert.match(html, /strayd\/radio-schedule\.json/);
  assert.match(html, /timeZone:"Asia\/Bangkok"/);
  assert.match(html, /No verified scheduled single/);
});

test("DJ intro, press release, one global Neural voice and MP3 export are separate assets", () => {
  for (const id of ["djIntro", "pressEditor", "voiceSelect", "voiceSearch", "delivery", "generateAi", "singleMp3", "previewDj", "stopPreview", "audioPreview", "djMp3", "pressMp3", "batchMp3"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing control: " + id);
  }
  assert.ok(inline[1].includes("function loadGlobalVoices"));
  assert.ok(inline[1].includes("function allAudioItems"));
  assert.ok(inline[1].includes("function deliverySettings()"));
  assert.ok(inline[1].includes("rate:delivery.rate,pitch:delivery.pitch"));
  assert.ok(inline[1].includes("strayd_stage1_voice"));
  assert.ok(inline[1].includes("strayd_stage1_delivery"));
  assert.ok(inline[1].includes("data-preview"));
  assert.ok(inline[1].includes("data-mp3"));
  assert.ok(inline[1].includes("async function previewCampaignText"));
  assert.ok(inline[1].includes("async function saveCampaignMp3"));
  assert.ok(inline[1].includes("djIntro:$(\"djIntro\")?.value"));
  assert.ok(inline[1].includes("press:$(\"pressEditor\")?.value"));
  assert.ok(inline[1].includes("addEventListener(\"input\",scheduleSave)"));
  assert.ok(inline[1].includes('previewCampaignText($("voiceTestText").value,"VOICE_TEST")'));
  assert.match(inline[1], /audio\.play\(\)/);
  assert.ok(inline[1].includes('task:"generate_batch"'));
  assert.ok(inline[1].includes("voice,batch_json"));
});

test("AI and audio jobs target the production main branch", () => {
  assert.ok(!inline[1].includes('x.path===".github/workflows/dahl-dispatch.yml"&&x.path===".github/workflows/strayd-edge-tts.yml"'));
  assert.ok(inline[1].includes('x.path===".github/workflows/dahl-dispatch.yml"&&x.event==='));
  assert.ok(inline[1].includes("ref:BRANCH_NAME"));
  assert.match(inline[1], /const BRANCH="main"/);
  assert.match(inline[1], /const BRANCH_NAME="main"/);
  assert.ok(inline[1].includes("head_branch===BRANCH_NAME"));
  const groq = fs.readFileSync(path.join(repoRoot, ".github/workflows/dahl-dispatch.yml"), "utf8");
  const tts = fs.readFileSync(path.join(repoRoot, ".github/workflows/strayd-edge-tts.yml"), "utf8");
  assert.ok(tts.includes("rate=rate, pitch=pitch"));
  assert.equal(tts.split("TTS_RATE: ${{ inputs.rate }}").length - 1, 2);
  assert.equal(tts.split("TTS_PITCH: ${{ inputs.pitch }}").length - 1, 2);
  assert.ok(groq.includes('git push origin "HEAD:$GITHUB_REF_NAME"'));
  assert.ok(groq.includes("len(request_body) > 31000 or estimated_input_tokens > 7400"));
  assert.ok(groq.includes("31 KB / 7,400 estimated input-token safety budget"));
  assert.ok(groq.includes('_canonical_signoff = press_anchor("Presenter sign-off")'));
  assert.ok(groq.includes("approved_artist_bio = dash_clean"));
  assert.ok(groq.includes("daily-template-v9"));

  assert.ok(groq.includes("_press_blocks[_signoff_index] = _canonical_signoff"));
  assert.ok(groq.includes("def sanitize_unverified_sound_claims(value, safe_replacement):"));
  assert.ok(groq.includes('"editorial_fact_guard": "sound-claims-v2"'));
  assert.ok(groq.includes("Editorial fact guard removed unsupported sound/recording claims."));
  assert.ok(!groq.includes("Campaign rejected: canonical Veg Anna / Daily Very Show sign-off could not be applied."));
  assert.ok(groq.includes("def _find_similarity_issues():"));
  assert.ok(groq.includes("targeted_platform_originality_repair"));
  assert.ok(groq.includes("(no meaningful editorial text)"));
  assert.ok(groq.includes("def apply_platform_field("));
  assert.ok(groq.includes("def _find_length_issues():"));
  assert.ok(groq.includes("The canonical identity will not be cut or altered."));
  assert.ok(!groq.includes('final_d["ytTitle"] = smart_trim(_yt_title'));
  assert.ok(groq.includes('"id", "name", "objective"'));
  assert.ok(!groq.includes("git push origin HEAD:main"));
});


test("DVS three Core Laws govern the retained 19 operating laws", () => {
  const master = fs.readFileSync(path.join(repoRoot, "bible/MASTER-BIBLE.md"), "utf8");
  const index = fs.readFileSync(path.join(repoRoot, "bible/INDEX.md"), "utf8");
  for (const law of [
    "CORE LAW 1 - MEDIA COMPANY FIRST: ALWAYS-ON AMPLIFICATION",
    "CORE LAW 2 - CURIOSITY BEFORE INFORMATION: STORY AND ATTENTION",
    "CORE LAW 3 - CATALOGUE, SEO AND NETWORK FOREVER: EVERY CHANNEL ADDS A PIECE"
  ]) {
    assert.ok(master.includes(law), "missing DVS strategic law: " + law);
  }
  assert.match(master, /DVS BROADCAST RADIO & ENTERTAINMENT GROUP/);
  assert.match(master, /DVS RADIO is its broadcast identity/);
  assert.match(master, /Martin Strayd is the first featured artist/);
  assert.match(master, /We amplify the signal, not merely the song/);
  assert.match(master, /Future multilingual campaigns should preserve each platform's psychology/);
  assert.match(master, /Platform psychology is not confined to written posts/);
  assert.match(master, /The \*\*19 operating laws\*\* below are the practical behaviours/);
  const operatingLaws = master.match(/^## LAW #\d+ - /gm) || [];
  assert.equal(operatingLaws.length, 19, "all 19 detailed operating laws remain beneath the Core Laws");
  assert.match(index, /three Core Laws and 19 supporting operating laws/);
});
