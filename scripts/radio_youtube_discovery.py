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
CONTROLS = ROOT / "strayd" / "radio-controls.json"
CHANNEL_ID = "UCF_zAC8Wv-9Wqnyebh3W21g"
PLAYLIST_ID = "UU" + CHANNEL_ID[2:]
PLAYLIST_URL = f"https://www.youtube.com/playlist?list={PLAYLIST_ID}"
RELEASES_URL = "https://www.youtube.com/@martinstrayd/releases"
MIN_SECONDS = 60
MAX_SECONDS = 480  # strict policy: > 60 seconds and < 8 minutes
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
    value = re.sub(r"\b(martin strayd|strayd|official music video|official video|official mv|music video|lyric video|visualizer|lyrics|4k|hd|remastered|audio|video|film clip|music clip)\b", " ", value)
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

def fetch_releases():
    """Read the Official Artist Channel Releases tab and expand its release playlists."""
    raw = run_ytdlp(["--flat-playlist", "--dump-single-json", RELEASES_URL], timeout=240)
    page = parse_json_output(raw)
    tracks = []
    release_count = 0
    for item in page.get("entries") or []:
        if not item:
            continue
        item_type = item.get("_type")
        item_url = item.get("url") or ""
        item_id = item.get("id")
        is_release = item_type == "playlist" or "list=" in item_url or (
            item_id and str(item_id).startswith(("OLAK5uy", "PL"))
        )
        if is_release:
            release_url = item_url if item_url.startswith("http") else (
                f"https://www.youtube.com/playlist?list={item_id}" if item_id else ""
            )
            if not release_url:
                continue
            try:
                release_raw = run_ytdlp(
                    ["--flat-playlist", "--dump-single-json", release_url], timeout=180
                )
                release_data = parse_json_output(release_raw)
                release_count += 1
                for track in release_data.get("entries") or []:
                    if track and track.get("id"):
                        track = dict(track)
                        track["straydReleaseTitle"] = item.get("title")
                        tracks.append(track)
            except Exception as exc:
                print(f"Release playlist could not be expanded: {str(exc)[:180]}")
        elif item_id:
            tracks.append(item)
    return page, tracks, release_count


def enrich(entry, discovery_source="uploads"):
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
        "metadataError": details.get("metadataError"),
        "discoverySource": discovery_source,
        "releaseTitle": entry.get("straydReleaseTitle")
    }

def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8-sig"))
    intake = json.loads(INTAKE.read_text(encoding="utf-8-sig"))
    controls = json.loads(CONTROLS.read_text(encoding="utf-8-sig"))
    permanent_exclusions = set(controls.get("permanentExclusions", []))
    songs = catalog.get("songs", [])
    old_queue = {q.get("songId"): q for q in intake.get("catalogueReviewQueue", [])}
    old_candidates = intake.get("candidates", [])
    old_by_video = {c.get("youtubeVideoId"): c for c in old_candidates if c.get("youtubeVideoId")}
    held_ids = {
        n.get("songId") for n in intake.get("catalogueReviewNotes", [])
        if n.get("radioStatus") == "hold"
    }

    playlist, entries = fetch_playlist()
    videos_by_id = {}
    releases_status = "not-read"
    release_count = 0
    release_track_count = 0
    try:
        release_page, release_entries, release_count = fetch_releases()
        releases_status = "read"
        for entry in release_entries:
            if not entry or not entry.get("id"):
                continue
            video = enrich(entry, "official-artist-channel-releases")
            videos_by_id[video["youtubeVideoId"]] = video
        release_track_count = len(videos_by_id)
    except Exception as exc:
        releases_status = "unavailable"
        print(f"Official Artist Channel Releases scan unavailable: {str(exc)[:300]}")

    upload_count = 0
    for entry in entries:
        if not entry or not entry.get("id"):
            continue
        video = enrich(entry, "channel-uploads")
        upload_count += 1
        videos_by_id.setdefault(video["youtubeVideoId"], video)
    videos = list(videos_by_id.values())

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
        review_flags = [
            flag.upper() for flag in ("demo", "outtake", "live")
            if re.search(rf"\b{flag}\b", video.get("title") or "", re.IGNORECASE)
        ]
        duration = video.get("durationSeconds")
        duration_eligible = duration is not None and MIN_SECONDS < duration < MAX_SECONDS
        actual_live = bool(video.get("isLive") or video.get("wasLive") or
                           str(video.get("liveStatus") or "").lower() in
                           {"is_live", "is_upcoming", "was_live", "live", "upcoming"})
        excluded = bool(match and match["id"] in permanent_exclusions)
        eligible_for_review = duration_eligible and not actual_live
        if match and eligible_for_review and not excluded:
            by_song.setdefault(match["id"], []).append((best_score, video))
        status = (
            "permanently-excluded" if excluded else
            "live-stream-excluded" if actual_live else
            "outside-duration-policy" if not duration_eligible else
            "flagged-review-only" if review_flags else
            "suggested-review-only" if match else "unmatched-needs-review"
        )
        suggestions.append({
            **video,
            "matchedSongId": match["id"] if match else None,
            "matchedCatalogueTitle": match["title"] if match else None,
            "matchScore": round(best_score, 3) if match else None,
            "matchStatus": status,
            "reviewFlags": review_flags,
            "radioExcluded": excluded,
            "durationEligible": duration_eligible,
            "eligibleForRadioReview": eligible_for_review and not excluded,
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
        elif sid in permanent_exclusions:
            q.update({"reviewStatus": "permanently-excluded", "approved": False, "youtubeVideoId": None, "durationSeconds": None,
                      "userNote": "Artist permanently switched this song OFF in Radio Operations. A manual ON action is required to clear the exclusion."})
        elif by_song.get(sid) and (not q.get("youtubeVideoId") or q.get("youtubeDiscoverySource") != "official-artist-channel-releases"):
            ranked_videos = sorted(
                by_song[sid],
                key=lambda pair: (
                    pair[1].get("discoverySource") == "official-artist-channel-releases",
                    pair[0]
                ),
                reverse=True
            )
            score, video = ranked_videos[0]
            q.update({
                "youtubeVideoId": video["youtubeVideoId"],
                "youtubeUrl": video["youtubeUrl"],
                "durationSeconds": video["durationSeconds"],
                "discoveredTitle": video["title"],
                "matchScore": round(score, 3),
                "youtubeDiscoverySource": video.get("discoverySource"),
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
            "reviewFlags": s.get("reviewFlags", []),
            "radioExcluded": bool(s.get("radioExcluded") or mapped_id in permanent_exclusions),
            "durationEligible": bool(s.get("durationEligible")),
            "eligibleForRadioReview": bool(s.get("eligibleForRadioReview") and mapped_id not in permanent_exclusions),
            "status": "metadata-found-content-review-required",
            "approved": False,
            "discoverySource": s.get("discoverySource") or "automated-public-uploads-scan",
            "notes": prior.get("notes") or "Automatically discovered. Confirm the actual video is the correct finished song before Radio approval."
        }

    intake["updatedAt"] = datetime.now(timezone.utc).isoformat()
    intake["youtubeSource"] = {
        "channelId": CHANNEL_ID,
        "channelUrl": f"https://www.youtube.com/channel/{CHANNEL_ID}",
        "uploadsPlaylistId": PLAYLIST_ID,
        "uploadsPlaylistUrl": PLAYLIST_URL,
        "officialReleasesUrl": RELEASES_URL,
        "officialReleasesStatus": releases_status,
        "officialReleaseGroupsFound": release_count,
        "officialReleaseTracksFound": release_track_count,
        "uploadsScanned": upload_count,
        "studioUrl": f"https://studio.youtube.com/channel/{CHANNEL_ID}/videos/upload",
        "discoveryStatus": "scan-complete",
        "lastScanAt": datetime.now(timezone.utc).isoformat(),
        "scannedVideoCount": len(videos),
        "playlistTitle": playlist.get("title"),
        "note": "Official Artist Channel Releases are the primary source; channel uploads are secondary. Metadata-only scan. No media downloaded. Radio eligibility is strictly > 60 seconds and < 480 seconds; actual live streams and permanently excluded song IDs are blocked. Demo, Outtake and Live titles are flagged for manual review. Matches are suggestions, never approvals."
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
    print(f"Permanent Radio exclusions enforced: {len(permanent_exclusions)}. Duration rule: > {MIN_SECONDS}s and < {MAX_SECONDS}s.")
    missing = sum(1 for v in videos if v["durationSeconds"] is None)
    print(f"Videos without duration metadata: {missing}. No media files were downloaded.")

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"RADIO DISCOVERY FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
