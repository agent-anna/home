#!/usr/bin/env python3
"""Metadata-only YouTube uploads discovery for STRAYD Radio.
Revision marker: trigger the first scheduled-discovery validation run.
Never downloads media. Never approves a song. Writes only Radio intake JSON.
"""
import difflib
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "strayd" / "core-catalog.json"
INTAKE = ROOT / "strayd" / "radio-youtube-intake.json"
CHANNEL_ID = "UCF_zAC8Wv-9Wqnyebh3W21g"
PLAYLIST_ID = "UU" + CHANNEL_ID[2:]
PLAYLIST_URL = f"https://www.youtube.com/playlist?list={PLAYLIST_ID}"
MIN_SECONDS = 60
MAX_SECONDS = 600
TIMEOUT = 55

def run_ytdlp(args, timeout=TIMEOUT):
    cmd = ["yt-dlp", "--no-warnings", "--ignore-errors", *args]
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    if p.returncode not in (0, 1):
        raise RuntimeError((p.stderr or p.stdout or "yt-dlp failed")[-1600:])
    return p.stdout

def clean_title(value):
    value = (value or "").lower()
    value = re.sub(r"https?://\S+", " ", value)
    value = re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", value)
    value = re.sub(r"\b(martin strayd|strayd|official music video|official video|official mv|music video|lyric video|visualizer|lyrics|4k|hd|remastered|live|audio|video|film clip|music clip)\b", " ", value)
    value = re.sub(r"[^a-z0-9]+", " ", value)
    return " ".join(value.split())

def similarity(a, b):
    aa, bb = clean_title(a), clean_title(b)
    if not aa or not bb:
        return 0.0
    seq = difflib.SequenceMatcher(None, aa, bb).ratio()
    aset, bset = set(aa.split()), set(bb.split())
    overlap = len(aset & bset) / max(1, len(aset | bset))
    # Token overlap helps when titles contain subtitles or SEO text.
    return max(seq, overlap * 0.92)

def parse_json_output(raw):
    lines = [line for line in raw.splitlines() if line.strip()]
    for line in reversed(lines):
        try:
            return json.loads(line)
        except json.JSONDecodeError:
            continue
    raise RuntimeError("yt-dlp returned no readable JSON metadata")

def fetch_playlist():
    raw = run_ytdlp(["--flat-playlist", "--dump-single-json", PLAYLIST_URL], timeout=240)
    data = parse_json_output(raw)
    return data, data.get("entries") or []

def enrich(entry):
    vid = entry.get("id")
    url = entry.get("url") or (f"https://www.youtube.com/watch?v={vid}" if vid else "")
    duration = entry.get("duration")
    details = entry
    if vid and (duration is None or not entry.get("title")):
        try:
            raw = run_ytdlp(["--dump-single-json", "--skip-download", url], timeout=TIMEOUT)
            details = parse_json_output(raw)
            duration = details.get("duration", duration)
        except Exception as exc:
            details = dict(entry)
            details["metadataError"] = str(exc)[:300]
    return {
        "youtubeVideoId": vid,
        "youtubeUrl": f"https://www.youtube.com/watch?v={vid}" if vid else url,
        "title": details.get("title") or entry.get("title") or "",
        "durationSeconds": int(duration) if isinstance(duration, (int, float)) else None,
        "channelId": details.get("channel_id") or entry.get("channel_id") or CHANNEL_ID,
        "channel": details.get("channel") or entry.get("channel") or "Martin Strayd",
        "uploadDate": details.get("upload_date") or entry.get("upload_date"),
        "availability": details.get("availability") or entry.get("availability"),
        "liveStatus": details.get("live_status") or entry.get("live_status"),
        "wasLive": bool(details.get("was_live") or entry.get("was_live")),
        "isLive": bool(details.get("is_live") or entry.get("is_live")),
        "playableInEmbed": details.get("playable_in_embed"),
        "metadataError": details.get("metadataError")
    }

def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8-sig"))
    intake = json.loads(INTAKE.read_text(encoding="utf-8-sig"))
    songs = catalog.get("songs", [])
    old_queue = {q.get("songId"): q for q in intake.get("catalogueReviewQueue", [])}
    old_candidates = intake.get("candidates", [])
    old_by_video = {c.get("youtubeVideoId"): c for c in old_candidates if c.get("youtubeVideoId")}
    held_ids = {
        n.get("songId") for n in intake.get("catalogueReviewNotes", [])
        if n.get("radioStatus") == "hold"
    }

    playlist, entries = fetch_playlist()
    videos = []
    for entry in entries:
        if not entry or not entry.get("id"):
            continue
        videos.append(enrich(entry))

    # Build conservative, review-only title matches. Exact IDs are never auto-approved.
    suggestions = []
    by_song = {}
    for video in videos:
        ranked = sorted(
            ((similarity(video["title"], song["title"]), song) for song in songs),
            key=lambda item: item[0], reverse=True
        )
        best_score, best_song = ranked[0] if ranked else (0.0, None)
        second_score = ranked[1][0] if len(ranked) > 1 else 0.0
        match = None
        if best_song and best_score >= 0.76 and (best_score - second_score >= 0.045 or best_score >= 0.96):
            match = best_song
            by_song.setdefault(match["id"], []).append((best_score, video))
        suggestions.append({
            **video,
            "matchedSongId": match["id"] if match else None,
            "matchedCatalogueTitle": match["title"] if match else None,
            "matchScore": round(best_score, 3) if match else None,
            "matchStatus": "suggested-review-only" if match else "unmatched-needs-review",
            "approved": False
        })

    # Keep queue stable and attach a video suggestion only where one clear best candidate exists.
    queue = []
    for song in songs:
        sid = song["id"]
        q = dict(old_queue.get(sid) or {
            "songId": sid, "title": song["title"],
            "reviewStatus": "needs-youtube-video-match", "approved": False,
            "userNote": "No Radio approval. Confirm exact video, duration and content."
        })
        q["title"] = song["title"]
        if sid in held_ids:
            q.update({"reviewStatus": "hold-demo", "approved": False, "youtubeVideoId": None, "durationSeconds": None})
        elif not q.get("youtubeVideoId") and len(by_song.get(sid, [])) == 1:
            score, video = by_song[sid][0]
            q.update({
                "youtubeVideoId": video["youtubeVideoId"],
                "youtubeUrl": video["youtubeUrl"],
                "durationSeconds": video["durationSeconds"],
                "discoveredTitle": video["title"],
                "matchScore": round(score, 3),
                "reviewStatus": "metadata-match-pending-content-review",
                "approved": False,
                "contentVerified": False,
                "userApproved": False,
                "userNote": "Automatically matched by title. Review the linked video; discovery is not approval."
            })
        queue.append(q)

    # Preserve manually confirmed historical candidates and merge fresh discoveries by video ID.
    merged_candidates = {}
    for c in old_candidates:
        if c.get("youtubeVideoId"):
            merged_candidates[c["youtubeVideoId"]] = dict(c)
    for s in suggestions:
        vid = s.get("youtubeVideoId")
        if not vid:
            continue
        prior = merged_candidates.get(vid, {})
        # Never overwrite a user's confirmed song mapping with an automatic guess.
        confirmed = bool(prior.get("userConfirmed"))
        mapped_id = prior.get("songId") if confirmed else s.get("matchedSongId")
        merged_candidates[vid] = {
            **prior,
            "youtubeVideoId": vid,
            "youtubeUrl": s["youtubeUrl"],
            "discoveredTitle": s["title"],
            "discoveredChannel": s["channel"],
            "songId": mapped_id,
            "matchedCatalogueTitle": next((x["title"] for x in songs if x["id"] == mapped_id), s.get("matchedCatalogueTitle")),
            "durationSeconds": s["durationSeconds"],
            "availability": s["availability"],
            "liveStatus": s["liveStatus"],
            "wasLive": s["wasLive"],
            "isLive": s["isLive"],
            "playableInEmbed": s["playableInEmbed"],
            "matchScore": s.get("matchScore"),
            "status": "metadata-found-content-review-required",
            "approved": False,
            "discoverySource": "automated-public-uploads-scan",
            "notes": prior.get("notes") or "Automatically discovered. Confirm the actual video is the correct finished song before Radio approval."
        }

    intake["updatedAt"] = datetime.now(timezone.utc).isoformat()
    intake["youtubeSource"] = {
        "channelId": CHANNEL_ID,
        "channelUrl": f"https://www.youtube.com/channel/{CHANNEL_ID}",
        "uploadsPlaylistId": PLAYLIST_ID,
        "uploadsPlaylistUrl": PLAYLIST_URL,
        "studioUrl": f"https://studio.youtube.com/channel/{CHANNEL_ID}/videos/upload",
        "discoveryStatus": "scan-complete",
        "lastScanAt": datetime.now(timezone.utc).isoformat(),
        "scannedVideoCount": len(videos),
        "playlistTitle": playlist.get("title"),
        "note": "Metadata-only scan. No media downloaded. Matches are suggestions, never approvals."
    }
    intake["discoveredVideos"] = suggestions
    intake["candidates"] = list(merged_candidates.values())
    intake["catalogueReviewQueue"] = queue
    intake["catalogueReviewQueueSummary"] = {
        "totalSongs": len(queue),
        "matchedSuggestions": sum(1 for q in queue if q.get("youtubeVideoId")),
        "held": sum(1 for q in queue if q.get("reviewStatus") == "hold-demo"),
        "approved": 0,
        "note": "Automated matches require human content verification and explicit approval."
    }
    INTAKE.write_text(json.dumps(intake, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Scanned {len(videos)} uploads; {len(suggestions)} metadata records; {intake['catalogueReviewQueueSummary']['matchedSuggestions']} song suggestions; 0 approvals.")
    missing = sum(1 for v in videos if v["durationSeconds"] is None)
    print(f"Videos without duration metadata: {missing}. No media files were downloaded.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"RADIO DISCOVERY FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
