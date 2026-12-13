# Catalogue Reconciliation and Migration Map

Status: **audit baseline and migration design only**. No catalogue JSON or Radio operational JSON has been changed by this work.

## Scope boundary - master catalogue, Bible and Social production

This work builds from the authoritative catalogue JSON, reconciled release/platform metadata, the Bibles and the Social Maker. The legacy buyer ZIP bundles, MP3 download bundles and old store download implementation belong to a separate sales system. They are **out of scope** for this catalogue/Social build and must not be inspected, imported, used to infer song duration, or treated as Radio playback sources. Leave that legacy sales system intact and separate. Social promotional media must come from artist-selected/released songs and approved platform assets; Radio continues to use its own verified video and playback-approval records.

The crosswalk retains historical `artwork_file`, `buyer_zip_file` and `mp3_file` columns for traceability only. Those columns are not inputs to the master JSON, Social Maker or Radio.

## Governing rule

The eventual catalogue has one master JSON source. Reconcile by immutable `song.id`, never by title. Preserve every distinct record, field, source value, approval, alternate video and unresolved conflict. Do not delete or overwrite either source until a reviewed migration and no-loss validation pass. The existing live Radio remains untouched until a replacement is separately tested and an explicit cutover is approved.

## Baseline snapshot

Audited on 2026-12-12 from branch `cleanup/consolidate-social-bible`:

| Source | Records | Purpose |
|---|---:|---|
| `strayd/core-catalog.json` | 124 songs | Current primary catalogue reader source |
| `strayd/songs-db.json` | 122 songs | Legacy/enriched catalogue with platform metadata |
| Stable-ID intersection | 121 | Same song IDs in both files |
| Core-only | 3 | `STRAYD-ID-123`, `124`, `125` |
| Legacy-only | 1 | `STRAYD-ID-121` |
| Unique-ID union | **125** | Must be represented after reconciliation |

Neither file contains duplicate song IDs. The union is 125 unique IDs, not 124 and not 122. This is still short of the artist-confirmed public 150+ catalogue figure; the 285 YouTube intake candidates are video candidates, not 285 confirmed distinct songs.

### Identity exception - never title-merge

- `STRAYD-ID-121`: “Anti Pop Rock (Invitation Only)” exists only in `songs-db.json` and has its own Apple Music metadata.
- `STRAYD-ID-114`: “Anti Pop Rocks (Invitation Only)” exists in the core catalogue.
- Similar titles do not establish the same work. Preserve both IDs as separate records until the artist explicitly confirms otherwise.

### Core-only records

Preserve `STRAYD-ID-123`, `STRAYD-ID-124` and `STRAYD-ID-125` exactly as present in core. They are classified `official-release` and have YouTube URLs. Do not discard them because they are absent from the legacy database.

## Field-by-field mapping

The following is the proposed reconciliation map. It is not permission to overwrite source values. Keep the original source files as immutable migration backups until every row is reconciled.

| Legacy `songs-db.json` field | Current core equivalent | Proposed master treatment |
|---|---|---|
| `id` | `id` | Primary stable key. Exact match only. Never derive from title. Preserve legacy-only ID 121. |
| `title` | `title` | Preserve exact source spelling. ID-001 has capitalization variation; retain the chosen display title plus source variant in audit provenance until approved. |
| `artist` | top-level `artist` only | Preserve per-record artist field; do not assume top-level artist makes the per-record value redundant. |
| `art` | no direct equivalent | Preserve relative artwork path as a separate field, e.g. `artwork.localPath`; do not replace with URL. |
| `artUrl` | `art` | Preserve canonical artwork URL; validate exact equality for the 121 shared IDs before mapping. |
| `portalUrl` | `portal` | Preserve URL exactly; all 121 shared records currently match. |
| `promoStatus` | `promoStatus` | Preserve exact status; all 121 shared records currently match. |
| `bibleDoc` | `doc` | Preserve document path; all 74 populated shared paths currently match. |
| `codes.catalogCode` | `catalogCode` | Preserve exact code; all 121 shared records currently match. |
| `codes.isrc` | `isrc` | Preserve source representation and value. Legacy uses null for missing values; core uses empty strings. Do not invent identifiers or silently normalize away provenance. |
| `codes.iswc` | `iswc` | Same null/empty handling as ISRC. |
| `platforms.appleMusic.trackId` | none | Preserve under `platforms.appleMusic.trackId`. |
| `platforms.appleMusic.collectionId` | none | Preserve under `platforms.appleMusic.collectionId`. |
| `platforms.appleMusic.url` | none | Preserve exact URL under Apple Music. |
| `platforms.appleMusic.previewUrl` | none | Preserve exact preview URL. |
| `platforms.appleMusic.artworkUrl` | none | Preserve exact artwork URL. |
| `platforms.appleMusic.artworkUrlHighRes` | none | Preserve exact high-resolution artwork URL. |
| `platforms.appleMusic.releaseDate` | `releaseDate` | Preserve original timestamp and timezone/precision; compare date portions only for reconciliation, but never discard the full source value. |
| `platforms.appleMusic.genre` | none | Preserve exact genre value. |
| `platforms.spotify.trackId` | none | Preserve the full object even when its values are null. |
| `platforms.spotify.url` | none | Preserve. |
| `platforms.spotify.popularity` | none | Preserve. |
| `platforms.spotify.streams` | none | Preserve. |
| `platforms.youtube.videoId` | `youtube` may be a separate core field | Preserve platform object and distinguish platform metadata from Radio-approved video rows. |
| `platforms.youtube.url` | `youtube` may be a separate core field | Preserve exact URL; do not infer playback approval. |
| `platforms.youtube.views` | none | Preserve. |
| `platforms.youtube.likes` | none | Preserve. |

Core-only fields must also remain:

| Core field | Treatment |
|---|---|
| `sourceType` | Preserve as its own classification. It is not the same as Radio track type or social/radio bonus status. |
| `releaseDate` | Preserve original core value; flag disagreements rather than choosing automatically. |
| `audio` | Preserve as null until a verified audio asset/path exists. Do not invent MP3 paths. |
| `liveAlbum` | Preserve separately from YouTube platform metadata and Radio allowlist entries. |
| `youtube` | Preserve separately; inspect meaning and consumers before mapping into platform metadata. |
| `minSeconds` | Preserve as catalogue-level configuration, not a song field. |
| `total` | Recompute only after a validated merge; do not treat the stale count as the source of truth. |
| `updatedAt` | Preserve source timestamp in migration provenance; do not pretend the two source timestamps are the same event. |

Legacy top-level fields `moniker`, `salesPortal`, `totalSongs`, `appleMatchedCount`, `appleAddedCount` and `updatedAt` are source metadata. Preserve them in the migration audit/archive. Do not turn ingestion counters into per-song facts or silently discard them.

## Verified field comparison

For the 121 shared IDs:

- `catalogCode`, `artUrl` vs core `art`, `portalUrl` vs core `portal`, and `promoStatus` match for all 121.
- All 74 populated `bibleDoc` paths match core `doc`.
- Legacy contains three platform objects for each of its 122 records: Apple Music, Spotify and YouTube.
- Apple Music has eight known fields: `trackId`, `collectionId`, `url`, `previewUrl`, `artworkUrl`, `artworkUrlHighRes`, `releaseDate`, `genre`.
- Spotify has `trackId`, `url`, `popularity`, `streams`.
- YouTube has `videoId`, `url`, `views`, `likes`.
- The 122 legacy records currently have null ISRC and ISWC values; the 124 core records use empty strings. Keep the distinction visible in provenance.
- All 124 core `audio` values are null. Local song-master/download paths are not required for the Social Maker or the current YouTube-based Radio reader. Do not populate this field from the legacy sales/download system.
- The repository's `strayd/audio/` folder contains eight MP3s named for campaign voice assets: `djIntro.mp3`, `facebook.mp3`, `instagram.mp3`, `press.mp3`, `tiktok.mp3`, `x.mp3`, `ytDesc.mp3` and `ytTitle.mp3`. These are campaign narration/export files, not song masters.
- Keep song-master storage and sales/download links outside this Social/Radio catalogue build unless a separate, explicitly approved requirement is raised. Do not infer song audio paths.

### Current core JSON field coverage - read-only

The current `core-catalog.json` contains 124 records, but several fields required for complete catalogue governance are not yet populated:

| Field | Populated | Treatment |
|---|---:|---|
| Stable ID, title, catalogue code | 124 / 124 | Present for every record |
| Artwork URL | 124 / 124 | Present for every record |
| Portal URL, source type, promo status | 124 / 124 | Present for every record |
| Release date | 117 / 124 | Seven records need source-backed date review |
| Bible document path | 74 / 124 | Preserve existing paths; do not fabricate missing documents |
| ISRC and ISWC | 0 / 124 | Keep blank until authoritative identifiers are supplied |
| Song duration | 0 / 124 | Add only from verified full-recording/platform metadata |
| Song description / verified campaign facts | 0 / 124 | Social Maker currently has no per-song factual description in this JSON; do not invent song stories |
| Direct YouTube URL in the core record | 3 / 124 | Radio's approved video versions remain in their separate register |
| Local audio/download path | 0 / 124 | Not required for the current Social/YouTube Radio architecture; do not import legacy sales assets |

The catalogue-level `minSeconds: 70` setting exists, but no song record currently carries a `durationSeconds` field. This means the 1:10-8:00 classification cannot yet be checked from the master JSON alone. Verified Radio video durations provide useful evidence for the review list below, but the exact canonical full-song version must be selected before a duration is copied into the master catalogue.

**Social production consequence:** the Social Maker can display each song's title and artwork, but the current JSON contains no song-specific description or verified narrative facts. Keep generated copy grounded in the selected title and approved artist facts until song-specific facts are added to the master JSON. A blank description must never be filled with invented lyrics, genre, recording history or meaning.

### Release-date reconciliation

Compare date portions while retaining complete source values:

- 95 shared records have matching date portions in core and Apple Music.
- 21 have a core date and no Apple Music date.
- 4 have an Apple Music date and no core date.
- One date conflict needs artist decision: `STRAYD-ID-061`, “Tropical Island (Monkey)”: core `2025-11-28`; Apple Music `2025-12-02T12:00:00Z`.
- ID-001 also has a title capitalization difference. Do not silently rewrite the source title.

The many values formatted as `YYYY-MM-DD` versus `YYYY-MM-DDT12:00:00Z` are not conflicts when the date portion matches. Preserve timestamp precision in the platform field.

## Classification model - keep independent dimensions

The core `sourceType` counts are:

- `licensed`: 117
- `youtube_only`: 4
- `official-release`: 3

The four `youtube_only` IDs are 047, 049, 084 and 085. IDs 047, 049 and 084 have Radio allowlist entries; ID-085 does not currently have one.

Social-only YouTube/social bonus songs are complete songs, not demos by default. The present core schema has no explicit bonus classification. Add a separate artist-reviewed classification in a later schema change; do not infer it from `sourceType`, missing licensing, or video presence.

### Proposed independent bonus classification - design only

A future field such as `catalogueRole` may use explicit values like `main_catalogue`, `social_radio_bonus` and `unclassified`. This is a proposal, not an implemented schema. Keep it independent from `sourceType`, platform availability, demo/recording status and Radio approval. A `social_radio_bonus` song remains a complete song; the label must not silently make it a demo, a licensed release, or an automatically approved Radio track. Populate only after the artist reviews each affected ID.

Keep these dimensions separate:
1. Work/source classification (`sourceType`).
2. Bonus/distribution classification (future explicit field, artist-reviewed).
3. Recording/video version identity.
4. Discovery status.
5. Artist selection/review status.
6. Content verification.
7. Test approval.
8. Production approval.
9. Current Radio enable/hidden/hold controls.

No state should be inferred from another state.

## Radio operational data is not a song catalogue

These files remain separate operational registers and must reference stable song IDs plus exact video IDs:

| File | Baseline | Meaning |
|---|---:|---|
| `radio-allowlist.json` | 121 video rows / 105 unique song IDs | Exact approved video versions; includes 16 additional video-version rows. Preserve every video ID and its approval fields. |
| `radio-selection-review.json` | 107 video rows / 85 unique song IDs | Artist review worksheet; all pending at audit time; 38 alternate versions. Not playback authority. |
| `radio-test-pool.json` | 87 rows | Test-approved only; zero production-approved and zero content-verified. Never promote automatically. |
| `radio-youtube-intake.json` | 285 unique video candidates | Discovery queue, not 285 confirmed songs. At audit time 37 user-approved, 35 content-verified, 33 both; 283 lack `contentType`. |
| `radio-controls.json` | 124 song settings | 85 enabled, 36 hidden, 1 held; 35 marked demo. Operational controls, not catalogue source classification. |
| `radio-schedule.json` | schedule state | DVS RADIO daily Single of the Day and playlist plan. Keep independent and do not alter during catalogue reconciliation. |

The 35 `trackType: "demo"` control entries are currently hidden and disabled. Do not relabel them or social-only bonus songs without artist review. Allowlist approval, content verification, review worksheet selection, test approval and production approval are not interchangeable.

### Duration evidence requiring artist review - no automatic changes

The 121 rows in `radio-allowlist.json` each contain a verified video `durationSeconds` value. They cover 105 unique song IDs. This is useful duration evidence, but it is video/version metadata, not permission to copy Radio approvals into the master catalogue. Multiple official videos can have different lengths for the same song.

- 99 unique IDs have one consistent duration across their allowlist video rows.
- 6 IDs have conflicting video durations between versions.
- 7 IDs have an out-of-range video duration: six are under 70 seconds and one is over 480 seconds. All seven rows are currently enabled and not held in the Radio allowlist. This conflicts with the artist's song-duration rule and needs review, but **do not change the live allowlist or Radio controls as part of this work**.
- 92 IDs have a consistent, in-range video duration. The other 13 IDs below need artist review before any duration is copied into the master JSON.

**Out-of-range review list**

| Artist review | Stable ID | Catalogue title | Observed video duration | Reason |
|---|---|---|---:|---|
| [ ] | STRAYD-ID-064 | Two Best Friends | 1:02 | Under 1:10 |
| [ ] | STRAYD-ID-084 | Hit Song Mini (Wet & Ready) [Outake] | 1:06 | Under 1:10 |
| [ ] | STRAYD-ID-089 | Aussie Oz Born | 9:23 | Over 8:00 |
| [ ] | STRAYD-ID-092 | If You See Kay | 1:04 | Under 1:10 |
| [ ] | STRAYD-ID-094 | Maybe Im Wronge | 1:03 | Under 1:10 |
| [ ] | STRAYD-ID-118 | We Just Had Contact (Ufo Invasion) | 1:05 | Under 1:10 |
| [ ] | STRAYD-ID-119 | We Just Had Ufo Contact (Uap Arrival Angels) | 1:00 | Under 1:10 |

**Conflicting video-version durations**

| Artist review | Stable ID | Observed video durations | Required decision |
|---|---|---|---|
| [ ] | STRAYD-ID-016 | 5:54, 2:12 | Identify the canonical full-song version |
| [ ] | STRAYD-ID-024 | 3:56, 2:43 | Identify the canonical full-song version |
| [ ] | STRAYD-ID-043 | 4:38, 2:48 | Identify the canonical full-song version |
| [ ] | STRAYD-ID-060 | 3:08, 2:13 | Identify the canonical full-song version |
| [ ] | STRAYD-ID-068 | 2:24, 3:55 | Identify the canonical full-song version |
| [ ] | STRAYD-ID-075 | 1:55, 3:33, 2:01, 2:20 | Identify the canonical full-song version |

Do not remove or relabel these records based only on a video duration. The artist's decision and exact source/version identity must be recorded first.

### Archived sales-page rights copy - legacy sales system only

The archived scrape `strayd/strayd-artist-live.json` contains old rendered sales-page language describing personal copying, gifting and sharing within a personal community. That language is not the current approved rights model recorded by the artist in this project. Preserve the scrape as historical evidence, but do not copy its permissive sharing language into the new catalogue, Social, Radio or sales pages. This sales-system question is outside the current catalogue, Social and Radio build. This audit does not change the external sales page.

## Cross-repository Radio staging audit - read-only

The connected GitHub account currently exposes three repositories under `agent-anna`: `home`, `radio` and `social`.

- `agent-anna/radio` already exists on `main`. It contains the staged public player, four Radio management pages, `radio-safety.js`, safety tests, and a Social route that redirects to the canonical Social Maker in `agent-anna/home`.
- Its README identifies `https://agent-anna.github.io/radio/` as the staging URL and says the custom domain is not connected yet.
- The target repository root contains a `CNAME` file with `radio.strayd.com`. The source repository also contains `strayd/CNAME` with the same value. A CNAME file alone does not prove which GitHub Pages site currently owns the domain. GitHub Pages custom-domain settings and DNS/HTTPS could not be independently verified through the available read-only repository endpoints. **Do not edit either CNAME or change DNS without a verified cutover plan and explicit owner approval.**
- The target repository's latest inspected Actions records show its Radio playback-safety workflow passed and its GitHub Pages build/deployment workflow completed successfully. This verifies the workflow result, not public-domain serving or real-device playback.
- The target's safety module explicitly blocks held, hidden, unverified, unapproved, live/upcoming and demo recordings and has no direct MP3 fallback. Its test suite does not currently test the preference rule that official releases must win over additional artist-selected uploads.
- Deferred schedule-manager mismatch: the staged `radio-schedule-admin.html` currently treats `youtubeVideoId`, `mediaUrl` or `audioUrl` as sufficient playback-source evidence when building its eligible list. The public player's safety filter requires an exact YouTube video ID and has no direct audio fallback. The schedule manager can therefore offer a track that the public player will reject. Later Radio hardening must make schedule eligibility use the same YouTube-only predicate as the player and safety tests.
- The same selection-priority mismatch exists in the staged `radio-safety.js`: it sorts artist-selected uploads before official releases and then deduplicates by song ID, keeping the first. The allowlist rule says to prefer the official release. Defer correction to a separately reviewed Radio change; do not modify the staged or source Radio runtime during Social/catalogue foundation work.
- `agent-anna/home/strayd/radio-migration/README.md` and its manifest still describe the target repository as not yet created and prescribe copying sponsor artwork. The staged target instead exists and references the four sponsor artworks remotely. Those source migration notes need a status correction; this audit does not change the target player or domain.

The staged Radio repository remains a separate runtime, not a second catalogue. All canonical catalogue, dispatch, controls, allowlist, schedule, intake and voice data must continue to come from `agent-anna/home`.

## Reader audit and required code migration

Current reader findings:

- Social Maker `social/index.html` reads `strayd/core-catalog.json` as its only song list. Its verified-video register is separate and selected by stable `songId`.
- Current DVS Radio `strayd/radio.html` reads `core-catalog.json` and joins approved Radio video rows and controls by stable song ID. This is the live Radio page; leave it undisturbed during the Social-first migration.
- Deferred live-Radio review finding: `radio-allowlist.json` declares `preferOfficialReleaseOverAdditionalUpload: true`, but current `radio.html` sorts `artist-confirmed-channel-upload` entries before `official-artist-channel-releases`, then deduplicates by `songId` keeping the first row. If both versions are eligible for one song, the additional upload can win over the official release. This is a real rule/code mismatch to address in a separately tested Radio change, not in this Social/catalogue foundation branch.
- The same Radio builder currently relies on the present enabled flags to exclude hidden/held controls. Add explicit regression checks for entry hold, control hold, hidden state and content verification in the later Radio hardening work, even though the current snapshot has the held/hidden entries disabled.
- `strayd/catalog-filter.html` reads both catalogue files and merges by normalized title. Its browser preferences are keyed by title and it also writes a title list. Similar or duplicate titles can collide.
- `strayd/radio-stream.html` reads both catalogue files and merges by normalized title. Its saved allow/deny preferences are title-keyed. It is a legacy/alternate page, not the live Radio page.
- Legacy `strayd/social.html` merges several sources by title and stores a GitHub PAT in localStorage. Do not reuse blindly; inspect and preserve its useful functions and settings before any retirement.
- The old pages may contain useful filter, preview or playback behaviour. Preserve and inventory that behaviour before refactoring or archiving; do not delete them as part of this audit.
- `strayd/viewer.html` previously embedded a stale 121-record catalogue snapshot. In this branch it now fetches `strayd/core-catalog.json`, rejects duplicate stable IDs, uses the canonical Links and Rights mapping for portal URLs, and includes the `official-release` filter. Its visual table and LIVE/YT/PORTAL actions are retained. A regression test now checks that the embedded data block does not return.
- `strayd/studio.html` is another legacy campaign builder; it reads `songs-db.json`, `core-catalog.json` and `strayd-artist-live.json`, merging records by normalized title. It also retains legacy sales/payment copy and an old artist-hub URL. It remains untouched and must be inventoried before reuse or retirement.
- `strayd/press.html` uses the same three-source, normalized-title merge as the legacy Studio. It is not the current Social Maker press-release workflow.
- `strayd/dispatch.html` and `strayd/voice-code.html` read `songs-db.json` directly. They belong to the older dispatch/voice toolchain and are not the current Social Maker.
- These old tools are preserved for audit and rollback. They are not approved sources of song facts. Before reuse, migrate each retained reader to `core-catalog.json` and stable IDs, or retire it only after its functions and dependencies have been preserved and tested.

- The repository root landing page links to `social/` as its Social entry point; it does not link to the older `strayd/dispatch.html`, `strayd/studio.html`, `strayd/social.html`, `strayd/press.html` or `strayd/voice-code.html` tools. Keep those as legacy/reference surfaces pending full dependency and saved-state migration, not as alternate production entry points.
- Additional legacy readers found: `strayd/dispatch.html` reads `songs-db.json`; `strayd/catalog-filter.html` and `strayd/radio-stream.html` load both JSON files and merge by normalized title; `strayd/press.html` and `strayd/social.html` merge three catalogue-like files by normalized title; `strayd/studio.html` merges three files by normalized title. These are title-keyed duplicate readers and must not be used as catalogue authorities.
- `strayd/voice-code.html` does not write `songs-db.json`; its Save action writes `strayd/last-dahl-dispatch.json` on `main`. That is campaign-output state, not catalogue data. Preserve it as a distinct legacy output until Social Maker's equivalent save/export workflow is confirmed.
- The legacy/manual Promo Gate is a separate, currently inconsistent workflow: `.github/workflows/daily-song-promo.yml` stages and commits `strayd/songs-db.json`; `promo-gate/build-daily-promo.js` reads and writes that second JSON's `promoStatus`. It does not read the master catalogue.
- That workflow currently invokes `node A1/promo-gate/build-daily-promo.js`, but the checked-in builder is at `promo-gate/build-daily-promo.js`; the path does not match. The companion `promo-gate/promo-gate-bot.js` also defaults to repository `anna-v2` and displays an `A1/promo-gate/` package path, not this repository's current layout. Treat this as dormant/legacy until its owner and intended use are confirmed. Do not trigger or repair it as part of Social Maker work.
- The legacy Promo Gate embeds a separate five-rule `PROMO_BIBLE` in JavaScript and contains older promotional wording and sales references. It is not an authority for the current campaign. If that workflow is ever reactivated, it must be migrated to the canonical Bible and master JSON first, with explicit no-loss tests; it must not remain a second catalogue writer.
- The two-record `strayd/promo-queue.json` contains IDs STRAYD-ID-001 and STRAYD-ID-003; both IDs exist in the master catalogue. Queue state is campaign workflow state, not a second song record. Keep it separate from song metadata.
- The current `core-catalog.json` contains 124 unique IDs and no repeated titles. `songs-db.json` contains 122 unique IDs: 121 overlap with core, and STRAYD-ID-121 is the only legacy-only record. This is an unresolved source merge, not permission to leave two live catalogues indefinitely.
- Core's `liveAlbum` field repeats the same YouTube URL on 121 records and is null on the three newest records. The catalogue viewer displays this field as a shared LIVE link, while Social Maker and the live Radio page do not read it. Its intended scope (per-song versus shared album reference) remains unverified; preserve it unchanged until its meaning is confirmed.

Title joins are unsafe. Refactor any retained catalogue joins to stable ID before switching data sources. Keep video-version joins keyed by exact YouTube video ID, with `songId` as the parent work reference. Never collapse alternate video versions into one allowlist row.

### Legacy browser preference migration

The old filter/stream pages store choices under normalized titles, not stable IDs. Do not translate those preferences automatically where a title is ambiguous or duplicated. Preserve the original localStorage keys and values; build a reviewed one-time mapping to stable IDs, and keep unresolved preferences in a recoverable export. A title-based preference must never be allowed to enable or disable a different song that happens to share its title.

## Acceptance gates before any source merge

1. Freeze and record source SHAs; retain both original JSON files unchanged as rollback backups.
2. Approve the field map and all unresolved title/date/ID conflicts.
3. Decide the explicit social/radio bonus classification vocabulary with the artist; do not infer classifications.
4. Inventory real audio assets and verify their relationship to song IDs before populating `audio`.
5. Implement a deterministic, repeatable, non-destructive merge by stable ID.
6. Assert the resulting song-ID set equals the union of both source ID sets; assert every source field has an explicit destination or a documented archive-only disposition.
7. Assert every Apple Music, Spotify and YouTube metadata field is preserved byte-for-value where applicable.
8. Assert all Radio video IDs, alternate versions, approval states, content-verification states and control states remain unchanged.
9. Refactor all title-based joins and run consumer tests for Social, catalogue UI and Radio.
10. Verify adding one new song to the master JSON makes it appear in catalogue and Social without another song list; Radio remains governed by its separate exact-video approval/control registers.
11. Only after all checks pass, request approval for a separate Radio migration and later cutover. Do not alter the live Radio during this work.

## Source baseline SHAs

- `strayd/core-catalog.json`: `d1391c0d85a6c6d3afe049ada6a94e11356fa9c8`
- `strayd/songs-db.json`: `c3a431babb61d88ba8e9c0402ac92deea95152b5`
- `strayd/radio-allowlist.json`: `e81783cc083ce07d7a8b51d1ed1526c99e6351e5`
- `strayd/radio-controls.json`: `3764ad2dc66634c48d17235ff6b01ebd9d95f509`

These SHAs identify the audited baseline, not a claim that the files have been migrated.


## Additional catalogue and downloadable-audio source trace (read-only, 2026-12-12)

This section records newly located source repositories and downloadable assets. It is an evidence inventory only. No catalogue JSON, Radio operational file, live Radio page, CNAME, DNS record, or external sales page was changed.

### Working title archive

Repository: https://github.com/martinstrayd/strayd-ai-brain

File: https://github.com/martinstrayd/strayd-ai-brain/blob/main/songarchive.md

- The file contains 141 bullet entries in its working title index and additional narrative, album, release-specific, version-family and production-asset sections.
- Normalizing punctuation, case and accents yields 139 distinct title strings in those index sections. This is not a count of unique compositions: the file explicitly warns that some entries are aliases, versions, narrative chapters, subtitles or working titles.
- The archive contains candidate names not represented as exact titles in the two current JSON files. Exact-string differences must not be treated as missing unique songs without version/alias review.
- It documents the existence of WAV/MP3 finished-track files, production stems, CD1/CD2/CD3 folders and album/compilation folders, but does not provide a verified per-song path inventory in this file.
- The archive's stated source priority is artist-confirmed information and actual master archive first, then official streaming metadata, official site/release documentation, and other discography sources.
- This is a valuable title-discovery and relationship source, not a replacement master JSON and not proof that every listed title is a separately released composition.

### Legacy sales system - excluded from this build

The former `martinstrayd/artist` buyer/download store is a separate legacy sales product. Its ZIP bundles, MP3 download assets, sales artwork paths and historical sales-page rights language are not catalogue, Social or Radio source data. No further inspection or reconciliation of those files is required for this project. Keep the repository and its sales workflow separate; do not migrate its download logic or infer playable assets from it.

### Required reconciliation treatment

1. Use the 141-entry working title index as a discovery source, not as 141 new songs.
2. Reconcile candidate titles against stable IDs, known alternate versions, artist-confirmed releases and verified platform listings.
3. Preserve exact source titles, stable IDs, platform references and provenance. Keep unresolved or ambiguous candidates visible for artist review.
4. Use verified media/platform metadata for duration classification. Never infer duration from a title, filename or artwork.
5. Keep platform metadata, Social promotional excerpts and Radio-approved playback video records as separate data dimensions.
6. Do not infer that the 25-record gap between the current JSON union (125 stable IDs) and the artist-stated 150+ catalogue represents 25 missing compositions. The working title archive includes aliases, versions and narrative entries, so composition-level reconciliation is still required.
7. Do not change either source JSON, Radio allowlist, controls, schedule or live Radio runtime during this discovery phase.


### Title-by-title crosswalk (read-only reconciliation)

The first evidence crosswalk is stored in [RECONCILIATION-CROSSWALK.csv](./RECONCILIATION-CROSSWALK.csv). It is a review artifact only; it does not modify either source catalogue JSON or any Radio data.

Current scan results:

- 124 stable records in the current core catalogue.
- 143 distinct working title-index entries extracted from archive sections 3 and 4.
- 25 additional version/mix entries extracted from archive section 5.
- 45 archive entries have an exact normalized full-title match to a stable catalogue title. Exact match is the only automatic ID assignment in the crosswalk.
- 123 archive title/version rows remain unresolved or candidate-only; token-overlap suggestions are explicitly not assignments.
- 80 current stable records do not have an exact title match in those archive sections. This is not proof that they are missing from the broader archive; it marks them for reconciliation.
- 101 records in songs-db contain Apple Music track URLs. These are catalogue metadata matches; the crosswalk does not claim region-independent live availability without checking the individual release pages.

Crosswalk rules:

1. The CSV preserves archive wording, source-section provenance, stable IDs, catalogue title and platform metadata. Its legacy sales-system artwork/ZIP/MP3 columns are retained for historical traceability only; they are excluded from master-catalogue, Social and Radio ingestion.
2. Exact normalized title matches may be linked; candidate IDs and candidate assets are review suggestions only.
3. No title-only fuzzy match is allowed to merge records. In particular, near-identical titles and versions remain separate until audio or authoritative release metadata confirms their relationship.
4. Apple Music preview URLs are platform metadata, not master-download URLs. Keep platform references separate from Radio-approved YouTube video records and Social promotional excerpts.
5. The 143 title index and 25 version entries are discovery inputs, not additional-song counts. Narrative chapters, aliases, mixes and stems must be classified before counting compositions.
6. This crosswalk is title and metadata evidence only. It does not verify audio identity or duration; use artist-approved release information and verified platform/media metadata for those fields.

No source catalogue JSON, Radio allowlist, Radio controls, schedule, live Radio runtime, legacy sales system, CNAME or DNS was changed.


### Artist-approved song-duration and social-format rules

The artist has clarified the composition eligibility rules for this reconciliation and for future catalogue intake:

- **Under 1 minute 10 seconds (under 70 seconds):** not a song for the master music catalogue. Treat as a short-form/social clip or other non-song asset, not a composition record.
- **From 1:10 through 8:00 inclusive:** eligible for song review, subject to normal identity, rights, release and quality checks.
- **Over 8 minutes (over 480 seconds):** classify as a live concert/performance item, not a required song-catalogue entry. Keep it visible if discovered so the artist can tick it off, but do not count it as a song.
- **Reels and Shorts are wanted promotional outputs:** create Instagram Reels and YouTube Shorts to promote the artist-selected/released song. They are content deliverables only, never catalogue song records or Radio playback selections. A promotional excerpt can be under 1:10; that does not change the classification of the full song.

The thresholds apply to actual audio/video duration, not title, filename, artwork, social-platform label or inferred format. Duration must come from a verified media asset or reliable platform metadata. Do not estimate it. Exact boundary values 1:10 and 8:00 remain inside the song-review window.

The crosswalk now includes `duration_seconds`, `duration_source`, `song_eligibility` and `artist_review_tickoff` columns. Durations are deliberately blank until verified. Existing entries are marked pending, version-review, or catalogue-record-duration-review as appropriate; no item is silently deleted. The artist can mark the review column after inspecting any unusual or borderline entry.

This rule separates **full-song eligibility** from promotional format, release status, platform availability, Radio approval and master-download availability. Reels and Shorts are promotional cuts, not playable song entries; their short duration must never be used to classify the underlying full song. A YouTube/social-only release lasting 1:10-8:00 can still be a real song and a catalogue candidate; it must not be dismissed as a demo merely because it is social-only. Playback selection is controlled by the artist: only released songs the artist selects or adds to the master JSON may be considered for catalogue playback, with Radio's separate source-verification and approval controls still required.

## Legacy reader dependency and saved-state inventory (read-only, 2026-12-12)

This pass traces what each remaining old page reads, writes, and preserves. The pages remain untouched. The current production path remains `social/index.html` plus the canonical Bible and `strayd/core-catalog.json`.

| Legacy surface | Catalogue inputs | Saved state / writes | Migration disposition |
|---|---|---|---|
| `strayd/catalog-filter.html` | Loads `songs-db.json` and `core-catalog.json`; merges on cleaned, lowercased title. | `anna_studio_allowed_tracks_v1` (title-keyed map); `anna_studio_allowed_titles_v1` (title list); also contains a separate `anna_sticky_selection_v1` handler. Exports a local `broadcast-allowlist.json`. | Preserve the two original selection keys for reviewed migration. The trailing sticky handler refers to `window.ALL_TRACKS`, `window.ALLOWED_MAP` and status elements that are not exposed by the page's lexical variables/DOM, so it does not reliably save the displayed selection. Do not treat its sticky key as a verified current selection. |
| `strayd/radio-stream.html` | Loads both catalogue JSON files and merges by cleaned title. | Reads `anna_studio_allowed_tracks_v1`, expecting title keys. | Legacy alternate player, not production DVS Radio. Its playback resolver accepts audio/MP3/stream URL fields and its social-break copy contains old MP3/free-sharing language. Do not reuse its playback or rights behaviour. Preserve only any separately approved interface ideas. |
| `strayd/studio.html` | Reads `songs-db.json`, `core-catalog.json` and `strayd-artist-live.json`; merges by normalized title. | `anna_seen_posts_v21`, `anna_female_voice_name`, `anna_post_<channel>`, `anna_strayd_release_history`, `anna_gh_pat`, `anna_custom_hub`; exports release-history JSON. | Useful historical campaign/editorial state may exist in browser storage. PAT is persisted in localStorage. Preserve campaign history, edited posts and voice preference through a deliberate export/import path before retirement. Do not carry forward old hub/payment fields or title-based song selection. |
| `strayd/press.html` | Reads all three catalogue-like JSON sources and merges by normalized title; also attempts to load old body/Bible folders. | Shares `anna_gh_pat` and `anna_dahl_key` in localStorage. Generates press copy and speech audio. | Legacy press generator, not current publication workflow. Preserve no unique catalogue authority. Do not copy its old prompt or link rules into the canonical system. |
| `strayd/social.html` | Same three-source title merge and old body/Bible loading as legacy Press. | Shares `anna_gh_pat` and `anna_dahl_key`; platform text is generated/edited in-page. | Legacy social generator, not current Social Maker. Keep its old keys recoverable; do not treat it as a second active campaign path. |
| `strayd/dispatch.html` | Loads `songs-db.json` directly; separately loads Bible documents, `record-brain.json` and `last-dahl-dispatch.json`. | Uses `antipop_gh_pat_v1`, `antipop_voice_v1`, `antipop_voice_label_v1`; dispatch output is workflow state, not catalogue metadata. | Older one-page dispatch/workflow tool. Preserve its dispatch output and voice preference until equivalent Social export/history is confirmed. Migrate catalogue reads to the master only if a specific function is retained. |
| `strayd/voice-code.html` | Loads `songs-db.json` directly and reads `last-dahl-dispatch.json`. | Uses `anna_dispatch_pat`; Save writes `strayd/last-dahl-dispatch.json` on `main`; voice selection and editable campaign text belong to dispatch state. | Companion legacy editor. Its write target is not the catalogue. Preserve the latest dispatch payload and any useful edits before retirement; do not merge it into song records. |

### Current Social Maker source and local working state

- `social/index.html` loads the catalogue from `strayd/core-catalog.json` only. The campaign manifest selects the canonical Bible files; the verified-video register is loaded separately from `strayd/radio-allowlist.json` and joined by stable song ID. The daily schedule is read separately from `strayd/radio-schedule.json`.
- The Social Maker caches downloaded source text in browser localStorage under its cache prefix so it can recover when offline. It saves editable campaign drafts per stable song ID and remembers the last selected draft. These are campaign working files, not another catalogue.
- It also persists platform selection, delivery choice and voice selection locally. The GitHub token is labelled session-only in the current interface; do not migrate old legacy PAT keys into it. Keep authentication separate from catalogue and campaign content.
- Social Maker's selected song, artwork and metadata must continue to come from the one master JSON. A verified Radio video row is supporting eligibility data, not a second song record. Reels and Shorts remain promotional outputs derived from artist-selected releases, never playback/catalogue entries.

### Safe consolidation order

1. Keep all legacy pages and their browser keys untouched while they remain available for rollback.
2. Export recoverable legacy campaign drafts/history/voice preferences where practical; never migrate title-keyed allow/deny settings automatically.
3. Map any retained selection to stable song IDs only after a reviewed title-to-ID reconciliation. Keep ambiguous values in a separate unresolved export.
4. Retire duplicate readers from navigation only after checking links, workflow triggers and saved-state recovery. Do not delete source files as part of this step.
5. Keep the active production chain simple: **one master catalogue JSON → canonical Bibles and reference files → Social Maker → artist-approved campaign outputs**. Radio approval, schedule and playback registers stay separate operational data.
6. Run the existing Social, catalogue and Bible contract checks after each migration step. Do not change the live Radio runtime or its operational JSON as part of this work.



## Social Maker loading and knowledge audit - 2026-12-12

### Verified current behaviour

- `social/index.html` loads `strayd/campaign-manifest.json` first, then loads the master catalogue, every path in `requiredFiles`, and the verified-video register using `Promise.all`. It separately attempts to load the daily Radio schedule.
- The current manifest lists six required Markdown files: the Social Bible, Master Bible, Voice and Broadcast Standard, Press Release Standard, Artist and Radio Profile, and Links and Rights reference.
- The application then reads the loaded Markdown sources directly for fallback copy, platform rules, profile facts, links, rights and campaign-generation constraints.
- The catalogue is read from `strayd/core-catalog.json`; the verified-video register remains a separate approval/source register and is not a second song catalogue.
- Source requests currently use `cache: "no-store"`. Successful responses are copied into localStorage; failed requests fall back to those saved copies. This is a custom offline fallback, not a version-aware cache.
- Voice data is loaded separately from `social/voice-data/edge-tts-voices.json`.
- Campaign drafts, selected voice and output preferences are saved separately in localStorage.

### Findings requiring correction or design

1. **Over-fetching risk:** all six required Markdown files are fetched on every startup, although some are only needed for particular output types. Define task-specific source bundles so the app loads the minimum authoritative sections needed for the selected workflow, without weakening required rules.
2. **Cache efficiency:** replace unconditional no-store loading with a version-aware strategy (for example, manifest revision plus ETag/Last-Modified where available), retain an explicit offline fallback, and show source freshness clearly. Do not silently use stale rules as if they were current.
3. **Manifest contract:** validate every required path, declared section, platform rule and limit before enabling generation. Missing, renamed or duplicated rule definitions must fail clearly and be covered by tests.
4. **Hard-coded factual copy:** the fallback YouTube copy currently contains the literal claim "150+ song STRAYD catalogue". This is not a safe source of truth while the approved public count is unresolved. Replace only after the artist approves the authoritative wording/count; do not infer a count from incomplete catalogue records.
5. **Rule parsing duplication:** platform rules and character/hashtag limits are parsed in more than one place from Markdown text. Consolidate this parsing into one tested loader/parser so the UI and generation request cannot disagree.
6. **Startup status and accessibility:** report which sources loaded online versus offline, identify stale or missing sources, and keep a clear keyboard/screen-reader status. Do not block basic catalogue selection on optional sources that are not needed for that action.
7. **No duplicated song facts:** keep song titles, IDs, artwork and other song metadata in the master JSON only. The manifest should reference rule sources and workflow configuration, not copy song facts or platform content.

### Acceptance gates for the clean knowledge workflow

- One obvious Bible entry point: `bible/INDEX.md`.
- One governing shared law source: `bible/MASTER-BIBLE.md`.
- One Social campaign authority: `bible/SOCIAL-BIBLE.md`.
- Specialist standards remain linked, scoped and non-contradictory.
- One manifest declares the minimum source bundle and expected sections for each task.
- The app loads only the required bundle, validates it, and reports freshness/source status.
- One parser supplies platform objectives, character limits and hashtag limits to both display and generation.
- A clean new browser session can load the workflow without relying on undocumented localStorage state.
- Offline mode can recover saved drafts and source snapshots while visibly identifying their age/version.
- Automated tests cover broken Bible links, missing/duplicate rules, invalid manifest paths, source-loading failure, stale offline fallback and the hard-coded catalogue-count regression.
- No change to the master catalogue, Radio allowlist, controls, schedule or live Radio runtime is authorized by this audit.

These are audit findings and acceptance requirements, not a completed loader refactor.


### Follow-up: manifest-to-loader trace

A direct source trace found additional concrete mismatches:

- `campaign-manifest.json` declares six required Markdown files. The app currently fetches all six, but direct runtime reads in `social/index.html` reference only four of those paths: Social Bible, Press Release Standard, Artist and Radio Profile, and Links and Rights. Master Bible and Voice and Broadcast Standard are fetched but have no direct read in this app file. Confirm whether their laws are already represented in the Social Bible or whether they should be loaded only for a specific task.
- The manifest declares `campaignSections` and `campaignSubsections`, but the loader does not validate or consume those declarations. They currently provide metadata rather than an enforced loading contract.
- The manifest's declared section names must be checked against the actual Markdown headings. A missing or renamed heading currently cannot be detected by the loader before production.
- The Bible index links to `OPERATING-PROTOCOL.md`, while the current manifest does not list it as a Social Maker source. That is not automatically a defect: the index is a human navigation map, not an instruction to load every linked page. Keep it out of the app bundle unless a defined task requires it.
- The loader has two `cache: "no-store"` source-fetch sites in the application (the shared source loader and voice catalogue loader). Any cache improvement must preserve deliberate voice refresh and current source freshness.

**Implementation order recommended:** first build a test-only manifest validator that verifies every required path exists, declared headings exist exactly once, and each app-consumed source is declared. Then use that validator to simplify the runtime loader. Do not remove Master Bible or Voice Standard from the manifest until their purpose has been resolved and the artist-approved source contract is updated.


## DVS strategic umbrella - three Core Laws

The Master Bible now establishes DVS BROADCAST RADIO & ENTERTAINMENT GROUP as the media and entertainment umbrella; DVS RADIO as its broadcast identity; The Daily Very Show as its daily presenter-led programme; ANNA as its voice; and Martin Strayd as its first featured artist and current launch focus.

The three Core Laws are now the top-level strategic authority:

1. **Media Company First - Always-On Amplification:** coordinate broadcast, presenter dialogue, press, podcast-style storytelling and platform-native social around the daily SINGLE OF THE DAY. The product is amplification of the signal, not merely the song.
2. **Curiosity Before Information - Story and Attention:** use ethical platform-aware storytelling to earn attention, then provide verified context and a useful action. No invented facts or inflated claims.
3. **Catalogue, SEO and Network Forever:** build durable search assets and make each channel a distinct piece of one connected campaign. Carry platform psychology into broadcast dialogue through natural adaptation, not caption-reading. Future multilingual work must adapt cultural and platform use cases, not merely translate generic copy.

The existing 19 operating laws are retained as implementation laws beneath the three Core Laws, not discarded or treated as a competing umbrella. The Social Bible, Voice and Broadcast Standard, Press Release Standard, artist profile and master catalogue keep their specialist authority.

Important factual guardrail: the approved artist profile verifies radio activity across 11 countries and six continents, with 12 radio spins. It does not currently verify chart positions. Campaign copy must not upgrade radio activity into chart claims without a separate verified source.
