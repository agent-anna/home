# [live-groq-test] Final UI click-through: Groq button, global voice and batch ZIP; isolated branch only.
import base64
import datetime as dt
import io
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path
from zoneinfo import ZoneInfo

OWNER = "agent-anna"
REPO = "home"
BRANCH = "stage1-social-rebuild"
API = f"https://api.github.com/repos/{OWNER}/{REPO}"
TOKEN = (os.environ.get("GH_TOKEN") or "").strip()
if not TOKEN:
    raise SystemExit("Live integration test requires the GitHub Actions token.")

def request(path, method="GET", body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        API + path,
        data=data,
        method=method,
        headers={
            "Accept": "application/vnd.github+json",
            "Authorization": "Bearer " + TOKEN,
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:1200]
        raise RuntimeError(f"GitHub API {method} {path} returned HTTP {exc.code}: {detail}") from exc

def dispatch_and_wait(workflow, inputs, timeout_seconds=900):
    started = dt.datetime.now(dt.timezone.utc)
    status, _ = request(f"/actions/workflows/{workflow}/dispatches", "POST", {
        "ref": BRANCH,
        "inputs": inputs,
    })
    if status not in (200, 201, 204):
        raise RuntimeError(f"GitHub did not accept workflow dispatch for {workflow}: HTTP {status}")
    deadline = time.monotonic() + timeout_seconds
    run = None
    while time.monotonic() < deadline:
        _, raw = request(
            "/actions/workflows/" + urllib.parse.quote(workflow) +
            "/runs?branch=" + BRANCH + "&event=workflow_dispatch&per_page=30"
        )
        runs = json.loads(raw).get("workflow_runs", [])
        matches = []
        for item in runs:
            created = dt.datetime.fromisoformat(item["created_at"].replace("Z", "+00:00"))
            if (
                item.get("path") == ".github/workflows/" + workflow
                and item.get("event") == "workflow_dispatch"
                and item.get("head_branch") == BRANCH
                and created >= started - dt.timedelta(seconds=20)
            ):
                matches.append(item)
        if matches:
            run = max(matches, key=lambda item: item["created_at"])
            if run.get("status") == "completed":
                break
        time.sleep(8)
    if not run:
        raise RuntimeError(f"No matching workflow run appeared for {workflow}.")
    if run.get("status") != "completed":
        raise RuntimeError(f"{workflow} is still running after {timeout_seconds}s: {run.get('html_url')}")
    if run.get("conclusion") != "success":
        _, raw = request(f"/actions/runs/{run['id']}/jobs")
        jobs = json.loads(raw).get("jobs", [])
        failures = [
            job.get("name", "job") + " / " + step.get("name", "step")
            for job in jobs for step in job.get("steps", [])
            if step.get("conclusion") == "failure"
        ]
        raise RuntimeError(
            f"{workflow} failed ({'; '.join(failures) or run.get('conclusion')}). "
            f"Exact run: {run.get('html_url')}"
        )
    print(f"PASS workflow {workflow}: {run.get('html_url')}")
    return run

def source_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))

catalogue = source_json("strayd/core-catalog.json")
songs = catalogue if isinstance(catalogue, list) else catalogue.get("songs") or catalogue.get("tracks") or []
if not songs:
    raise SystemExit("Master catalogue has no songs.")
preferred_title = "Let My Car Drive By Itself Tonight"
song = next((item for item in songs if item.get("title") == preferred_title), None) or next((item for item in songs if str(item.get("description") or "").strip()), songs[0])

print("Live press-release fixture (Bible v3):", song.get("title"), "|", song.get("id"), "| artist-confirmed scale: 150+ songs | operational index:", len(songs))
print("Press prompt context: compact Social Bible for social copy; complete Press Release Standard loaded separately for press copy.")
print("Press quality gate: exact approved Australian singer-songwriter identity sentence required.")
print("Press bio, radio reach and ownership are inserted from the verified artist profile, not model paraphrase.")
print("Bible v6 live check: concise Groq story-only output, exact profile facts, publication anchors and real MP3 exports.")
print("Live preview reuse requires press_template_version=daily-template-v6; stale v2/v3/v4 previews are regenerated.")

social_bible = Path("social/SOCIAL-BIBLE.md").read_text(encoding="utf-8")
labels = [
    ("tiktok", "TikTok"),
    ("instagram", "Instagram"),
    ("x", "X"),
    ("facebook", "Facebook"),
    ("reels", "Instagram Reels"),
    ("shorts", "YouTube Shorts"),
    ("youtube", "YouTube Video"),
]
lines = [line.strip() for line in social_bible.splitlines()]
platforms = []
for asset_id, label in labels:
    law_line = next((line for line in lines if line.startswith("- " + label + ": **")), None)
    limit_line = next((line for line in lines if line.startswith("- " + label + ": maximum ")), None)
    if not law_line or not limit_line:
        raise SystemExit(f"Social Bible is missing the law or limits for {label}.")
    objective_match = re.search(r"\*\*(.+?)\*\*", law_line)
    chars_match = re.search(r"maximum\s+([\d,]+)\s+characters?", limit_line, re.I)
    tags_match = re.search(r"maximum\s+([\d,]+)\s+hashtags?", limit_line, re.I)
    if not objective_match or not chars_match:
        raise SystemExit(f"Social Bible rule format could not be read for {label}.")
    title_line = next((line for line in lines if line.startswith("- YouTube title: maximum ")), "")
    title_match = re.search(r"maximum\s+([\d,]+)\s+characters?", title_line, re.I)
    title_required = asset_id == "youtube" and "use a clear title" in law_line.lower()
    platforms.append({
        "id": asset_id,
        "name": label,
        "objective": objective_match.group(1),
        "character_limit": int(chars_match.group(1).replace(",", "")),
        "hashtag_limit": int(tags_match.group(1).replace(",", "")) if tags_match else 0,
        "title_required": title_required,
        "title_character_limit": int(title_match.group(1).replace(",", "")) if title_required and title_match else None,
    })

campaign = {
    "schema": "strayd.dahl.campaign.v1",
    "song": song,
    "artist": "Martin Strayd",
    "objective": "catalogue_discovery",
    "audience": "International music listeners discovering Martin Strayd's independent catalogue",
    "angle": "A title-led editorial exploration grounded only in the master catalogue and approved references.",
    "platforms": platforms,
}
def read_campaign_payload():
    _, raw = request("/contents/strayd/manual-dahl-preview.json?ref=" + BRANCH)
    file_record = json.loads(raw)
    if file_record.get("encoding") != "base64":
        raise RuntimeError("Groq result file did not return base64 content.")
    return json.loads(base64.b64decode(file_record["content"]).decode("utf-8"))

required = ["tiktok", "instagram", "x", "facebook", "reels", "shorts", "ytTitle", "ytDesc", "djIntro", "press"]
payload = None
try:
    cached = read_campaign_payload()
    created = dt.datetime.fromisoformat(str(cached.get("generated_at") or "").replace("Z", "+00:00"))
    age = (dt.datetime.now(dt.timezone.utc) - created).total_seconds()
    cached_dispatch = cached.get("dispatch") or {}
    if cached.get("api_status") == "http_200" and cached.get("editorial_fact_guard") == "sound-claims-v2" and cached.get("press_template_version") == "daily-template-v6" and cached.get("catalog_id") == song.get("id") and cached.get("track") == song.get("title") and 0 <= age < 3600 and all(str(cached_dispatch.get(k) or "").strip() for k in required):
        payload = cached
        print("PASS reused the immediately preceding live Groq campaign; no second Groq charge.")
except Exception as exc:
    print("No reusable recent Groq campaign; generating a fresh one:", type(exc).__name__)

if payload is None:
    groq_run = dispatch_and_wait("dahl-dispatch.yml", {
        "mode": "text_only",
        "song_index": "0",
        "angle": campaign["angle"],
        "voice": "en-AU-NatashaNeural",
        "seed": "stage1-live-integration-" + str(int(time.time())),
        "campaign_json": json.dumps(campaign, ensure_ascii=False, separators=(",", ":")),
    })
    payload = read_campaign_payload()

if payload.get("api_status") != "http_200":
    raise RuntimeError("Groq did not return HTTP 200. Reported status: " + str(payload.get("api_status")))
dispatch = payload.get("dispatch") or {}
missing = [key for key in required if not str(dispatch.get(key) or "").strip()]
if missing:
    raise RuntimeError("Groq campaign result is missing assets: " + ", ".join(missing))
if payload.get("editorial_fact_guard") != "sound-claims-v2":
    raise RuntimeError("Campaign did not pass the verified song-sound fact guard.")
sound_claim = re.compile(
    r"\b(?:guitar riff|drumbeat|drum beat|bassline|bass line|piano|synth(?:esizer)?|"
    r"violin|strings|horn section|horns|percussion|backing vocals?|lead vocals?|"
    r"vocals?|singing|melody|riff|groove|beat|tempo|rhythm|rhythmic|rhythms|sonic|soundscape|"
    r"sound|sounds|recording|recorded|studio|production|arrangement|instrumental|"
    r"acoustic|electric|catchy|anthem|dedicated following|cult following|loyal following|fanbase|fans worldwide|dance[- ]floor anthem)\b",
    re.I
)
for key in required:
    if key == "press":
        continue
    if sound_claim.search(str(dispatch.get(key) or "")):
        raise RuntimeError("Unsupported sound/recording claim remains in campaign asset: " + key)
press = str(dispatch.get("press") or "")
press_blocks = [part.strip() for part in re.split(r"\n\s*\n", press) if part.strip()]
campaign_date = dt.datetime.now(ZoneInfo("Asia/Bangkok")).strftime("%B %d, %Y")
press_standard = Path("bible/standards/PRESS-RELEASE-STANDARD.md").read_text(encoding="utf-8")
artist_profile = Path("bible/references/ARTIST-AND-RADIO-PROFILE.md").read_text(encoding="utf-8")
def bible_section(source, heading):
    rows = source.splitlines()
    start = next((i for i, line in enumerate(rows) if line.strip() == "## " + heading), -1)
    if start < 0: return ""
    out = []
    for line in rows[start + 1:]:
        if line.lstrip().startswith("## "): break
        if line.strip(): out.append(line.strip())
    return " ".join(out).strip()
def bible_anchor(label):
    rows = press_standard.splitlines()
    section = next((i for i, line in enumerate(rows) if line.strip() == "## Approved daily copy anchors"), -1)
    if section < 0: return ""
    start = next((i for i in range(section + 1, len(rows)) if rows[i].strip() == "**" + label + "**"), -1)
    if start < 0: return ""
    value = next((line.strip() for line in rows[start + 1:] if line.strip()), "")
    return value[1:-1].strip() if len(value) >= 2 and value[0] == chr(34) and value[-1] == chr(34) else ""
release_marker = bible_anchor("Release marker")
song_subhead = bible_anchor("Song subhead template").replace("[exact complete song title]", "“" + str(song.get("title") or "") + "”")
expected_headline = bible_anchor("Campaign headline")
approved_standfirst = bible_anchor("Approved standfirst")
opening_question = bible_anchor("Opening question")
introduction = bible_anchor("STRAYD introduction")
discovery_statement = bible_anchor("Campaign statement")
title_interpretation = bible_anchor("Title-led interpretation")
daily_series_intro = bible_anchor("Single of the Day framing")
listening_invitation = bible_anchor("Listening invitation")
artist_heading = bible_anchor("Artist section heading")
single_heading = bible_anchor("Single of the Day section heading")
presenter_signoff = bible_anchor("Presenter sign-off")
if single_heading not in press_blocks:
    raise RuntimeError("Press release is missing the Single of the Day section heading.")
_single_story_start = press_blocks.index(single_heading) + 1
_signoff_index = press_blocks.index(presenter_signoff) if presenter_signoff in press_blocks else len(press_blocks)
if sound_claim.search(" ".join(press_blocks[_single_story_start:_signoff_index])):
    raise RuntimeError("Press release contains an unsupported sound or recording claim in the song-specific story.")
daily_closing = bible_anchor("Daily closing invitation")
discover_heading = bible_anchor("Discovery destinations heading")
single_label = bible_anchor("Today's Single label")
artist_bio = bible_section(artist_profile, "Artist biography")
catalogue_scale = bible_section(artist_profile, "Verified catalogue scale")
radio_reach = bible_section(artist_profile, "Verified world radio reach")
ownership = bible_section(artist_profile, "Approved ownership wording")
story_range_match = re.search(r"song-specific editorial story should normally be two concise, substantial paragraphs totalling approximately (\\d+)[–-](\\d+) words", press_standard, re.I)
release_range_match = re.search(r"complete release should normally contain (\\d+)[–-](\\d+) words before the destination block", press_standard, re.I)
if not story_range_match or not release_range_match:
    raise RuntimeError("The Bible is missing the press story or total editorial word-count rule.")
story_min, story_max = map(int, story_range_match.groups())
release_min, release_max = map(int, release_range_match.groups())
if "150+ songs" not in catalogue_scale.casefold(): raise RuntimeError("Artist profile does not contain the artist-confirmed 150+ song catalogue scale.")
if len(press_blocks) < 10: raise RuntimeError("Press release is too short or missing its full daily editorial structure.")
if press_blocks[2] != expected_headline: raise RuntimeError("Press release headline does not match the Bible.")
if press_blocks[4] != approved_standfirst: raise RuntimeError("Press release standfirst does not match the Bible.")
if press_blocks[5] != opening_question or press_blocks[6] != introduction: raise RuntimeError("Press release opening does not match the Bible.")
if press_blocks[8] != discovery_statement: raise RuntimeError("Press release campaign statement does not match the Bible.")
if re.search(r"(?i)\bStandfirst\s*:", press): raise RuntimeError("Press release must not print the label Standfirst.")
if re.search(r"(?i)\b(?:guitar lines?|guitar riffs?|synth(?:esizer)? textures?|drum patterns?|bass lines?|instrumentation|arrangement|tempo|recorded|recording|lyrics|melody|riff|chorus)\b", press): raise RuntimeError("Press release contains an unverified claim about the song sound or arrangement.")
if press_blocks[0] != release_marker or press_blocks[1] != campaign_date: raise RuntimeError("Press release does not use the approved two-line release header and current Bangkok campaign date.")
if press_blocks[3] != song_subhead: raise RuntimeError("Press release song subhead does not contain the complete selected title and Martin Strayd.")
if len(press_blocks[4]) < 90: raise RuntimeError("Press release standfirst is not substantial enough.")
for required_press_text in [release_marker, song_subhead, artist_heading, artist_bio, radio_reach, ownership, single_heading, daily_series_intro, title_interpretation, listening_invitation, presenter_signoff, discover_heading, single_label, daily_closing, "MP3 + cover art bundle", "https://radio.strayd.com/", "https://tinyurl.com/martinstrayd", "https://strayd.com", "https://www.youtube.com/@martinstrayd", "© Martin Strayd - All music written and owned by the artist."]:
    if required_press_text.casefold() not in press.casefold(): raise RuntimeError("World-standard press release is missing Bible/profile content: " + required_press_text)

single_heading_index = press_blocks.index(single_heading)
interpretation_index = press_blocks.index(title_interpretation)
story_text = " ".join(press_blocks[single_heading_index + 2:interpretation_index])
story_words = len(re.findall(r"\b[\w’'-]+\b", story_text))
if not story_min <= story_words <= story_max:
    raise RuntimeError(f"Bible song-story length is outside its approved range: {story_words}; allowed {story_min}-{story_max}.")
press_editorial = "\n\n".join(press_blocks[:press_blocks.index(discover_heading)])
press_words = len(re.findall(r"\b[\w’'-]+\b", press_editorial))
if not release_min <= press_words <= release_max:
    raise RuntimeError(f"Bible press editorial length is outside its approved range: {press_words}; allowed {release_min}-{release_max}.")

print(f"PASS world-standard Single of the Day press release: {press_words} words; song={song.get('title')}; artist-confirmed scale=150+ songs; operational JSON index={len(songs)} records.")
print("PASS Groq campaign: seven platform fields, DJ intro, press release and sound-fact guard.")
print("Song selected for private test:", payload.get("track"))

def spoken(text):
    value = str(text or "")
    value = re.sub(r"^FOR IMMEDIATE RELEASE[^\n]*\n?", "", value, flags=re.I | re.M)
    value = re.sub(r"^© Martin Strayd[^\n]*$", "", value, flags=re.I | re.M)
    value = re.sub(r"^SUPPORT & EXPLORE STRAYD[\s\S]*$", "", value, flags=re.I | re.M)
    value = re.sub(r"https?://\S+", "", value)
    value = re.sub(r"#[\w]+", "", value)
    value = re.sub(r"\bSTRAYD\b", "Strayed", value, flags=re.I)
    value = re.sub(r"\bVeg Anna\b", "Vegch Anna", value, flags=re.I)
    return re.sub(r"\s+", " ", value).strip()

if spoken("Hello, I am Veg Anna.") != "Hello, I am Vegch Anna.":
    raise RuntimeError("Live TTS preparation did not apply the spoken-only Vegch Anna pronunciation.")

audio_items = []
for asset_id in ["tiktok", "instagram", "x", "facebook", "reels", "shorts"]:
    text = spoken(dispatch.get(asset_id))
    if text:
        audio_items.append({"filename": asset_id.upper(), "text": text})
youtube_text = spoken(str(dispatch.get("ytTitle") or "") + ". " + str(dispatch.get("ytDesc") or ""))
if youtube_text:
    audio_items.append({"filename": "YOUTUBE", "text": youtube_text})
for name, key in [("DJ_ANNA_INTRO", "djIntro"), ("PRESS_RELEASE", "press")]:
    text = spoken(dispatch.get(key))
    if text:
        audio_items.append({"filename": name, "text": text})
if len(audio_items) != 9:
    raise RuntimeError(f"Expected nine spoken assets for the campaign batch; got {len(audio_items)}.")
batch_json = json.dumps(audio_items, ensure_ascii=False, separators=(",", ":"))
if len(batch_json) > 60000:
    raise RuntimeError("Campaign MP3 batch exceeds GitHub's workflow input budget.")
tts_run = dispatch_and_wait("strayd-edge-tts.yml", {
    "task": "generate_batch",
    "voice": "en-AU-NatashaNeural",
    "batch_json": batch_json,
    "rate": "+0%",
    "pitch": "+0Hz",
})

_, raw = request(f"/actions/runs/{tts_run['id']}/artifacts")
artifacts = json.loads(raw).get("artifacts", [])
artifact = next((item for item in artifacts if item.get("name") == "strayd-mp3-output" and not item.get("expired")), None)
if not artifact:
    raise RuntimeError("Neural TTS run succeeded but the temporary MP3 ZIP artifact is missing.")
req = urllib.request.Request(
    API + f"/actions/artifacts/{artifact['id']}/zip",
    headers={"Authorization": "Bearer " + TOKEN, "Accept": "application/vnd.github+json"},
)
class StripAuthorizationRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        redirected = super().redirect_request(req, fp, code, msg, headers, newurl)
        if redirected is not None:
            redirected.remove_header("Authorization")
            redirected.unredirected_hdrs.pop("Authorization", None)
        return redirected

artifact_opener = urllib.request.build_opener(StripAuthorizationRedirect())
with artifact_opener.open(req, timeout=120) as response:
    outer_bytes = response.read()
Path("social-next/tests/live-tts-artifact.zip").write_bytes(outer_bytes)
Path("social-next/tests/live-result.json").write_text(json.dumps({
    "tts_run_id": tts_run["id"],
    "artifact_id": artifact["id"],
    "voice": "en-AU-NatashaNeural"
}), encoding="utf-8")
with zipfile.ZipFile(io.BytesIO(outer_bytes)) as outer:
    inner_name = next((name for name in outer.namelist() if name.lower().endswith(".zip")), None)
    if not inner_name:
        raise RuntimeError("GitHub artifact did not contain the campaign MP3 ZIP.")
    inner_bytes = outer.read(inner_name)
with zipfile.ZipFile(io.BytesIO(inner_bytes)) as inner:
    mp3s = [name for name in inner.namelist() if name.lower().endswith(".mp3")]
    mp3_sizes = {name: len(inner.read(name)) for name in mp3s}
    bad = [name for name, size in mp3_sizes.items() if size < 1000]
    if len(mp3s) != 9 or bad:
        raise RuntimeError(f"Campaign MP3 ZIP verification failed: {len(mp3s)} files; undersized: {bad}")
print("PASS Neural TTS batch: one selected voice, nine non-empty MP3 files, downloadable ZIP artifact.")
for name in sorted(mp3s):
    print("MP3:", name, mp3_sizes[name], "bytes")
print("LIVE INTEGRATION RESULT: PASS")
