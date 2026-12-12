# Catalogue Reconciliation and Migration Map

Status: **audit baseline and migration design only**. No catalogue JSON or Radio operational JSON has been changed by this work.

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
- All 124 core `audio` values are null. This does not prove that no external audio assets exist.
- The repository's `strayd/audio/` folder contains eight MP3s named for campaign voice assets: `djIntro.mp3`, `facebook.mp3`, `instagram.mp3`, `press.mp3`, `tiktok.mp3`, `x.mp3`, `ytDesc.mp3` and `ytTitle.mp3`. These are campaign narration/export files, not the catalogue's song masters.
- The scraped `strayd/strayd-artist-live.json` inventory contains 76 items: 74 artwork PNGs, one root entry and one QR-code endpoint. It contains no MP3 file entries or song-audio URLs.
- The scraped live portal's rendered text advertises MP3 + cover-art digital editions for 74 limited editions, but the inventory snapshot does not reveal the actual per-song MP3 storage paths. The sales/download implementation and its audio storage therefore still need a separate source-level audit before any song-level `audio` values can be populated.
- Do not mistake the eight campaign MP3s for the 74 or 150+ song masters, and do not invent audio paths.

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

### Legacy sales-page rights copy - discrepancy to review separately

The archived scrape `strayd/strayd-artist-live.json` contains old rendered sales-page language describing personal copying, gifting and sharing within a personal community. That language is not the current approved rights model recorded by the artist in this project. Preserve the scrape as historical evidence, but do not copy its permissive sharing language into the new catalogue, Social, Radio or sales pages. Review the live portal's current sales/download terms separately before migrating or reusing that copy. This audit does not change the external sales page.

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

### Legacy MP3 + artwork collector store

Repository: https://github.com/martinstrayd/artist

Store page: https://github.com/martinstrayd/artist/blob/main/index.html

Read-only tree inventory at the time of inspection:

- 74 artwork PNG files under store-art/.
- 74 title entries in the page's rawTrackTitles array.
- All 74 normalized title strings match a current core-catalog record exactly, one-to-one, and those records are STRAYD-ID-001 through STRAYD-ID-074. This confirms that the old store is a historical 74-record subset of the current master list; it does not add 74 new songs.
- The page's own generated IDs happen to be sequential 001-074, but they are position-derived display IDs. Keep stable STRAYD-ID values from core-catalog.json as the actual join key; do not depend on array order.
- 70 ZIP files under buyer-zips/.
- Four separate root-level MP3 files named track1.mp3 through track4.mp3.
- The page constructs a buyer ZIP path from each title and labels the unlocked download as MP3 + ART. The repository therefore contains a real historic per-title download-bundle mechanism; it is not merely an artwork gallery.
- Of the 74 page titles, 69 have a ZIP filename that matches after conservative normalization. Five page titles have no exact matching ZIP filename in the current tree:
  - Sex with Everyone (Crazy Bitch)
  - Sex with Everyone (Sex Sex Sex)
  - Smile High Club Mix (Free Ride)
  - The End (Addiction)
  - Vegan Millionaire (Cool Hot Sauce)
- One ZIP, Vegan Millionaire.zip, does not exactly match a title in the page's 74-title list. It must remain an unresolved asset rather than being silently assigned to a similarly named song.
- The four root MP3 files are separate from the 70 buyer ZIPs. Their filenames suggest candidate relationships to current records, but they are not yet content-verified:
  - Devils-Gone-Public-Beelzebub.mp3 -> candidate STRAYD-ID-013, Devils Goin Public (Beelzebub).
  - Down-Under-Song-Australian-Anthem-3m00s.mp3 -> candidate STRAYD-ID-014, Down Under (Australian Land).
  - Fall-into-the-circle-Coomoora-3m49s.mp3 -> candidate STRAYD-ID-018, Fall into the Circle (High School).
  - Tuk-Tuk-Secret-Spice-Muay-Thai-Thailand-ตุ๊กตุ๊ก-Martin-Strayd-5m00s.mp3 -> candidate STRAYD-ID-063, Tuk Tuk Secret Spice (Muay Thailand).
  These are filename-based candidates only. Confirm audio identity, version and file metadata before mapping.
- The store page generates its own sequential IDs from title-array position (001-074). Those are not the stable IDs in core-catalog.json. Never join the store's generated IDs to current catalogue IDs by number or order.
- The page's historical sharing/rights copy conflicts with the current artist-approved rights model. Preserve it as historical evidence only; do not copy that language into current sales, Social, Radio or licensing copy.

### Canonical STRAYD website repository audio objects

Repository: https://github.com/martinstrayd/strayd

- The current repository tree contains four root-level MP3 objects, the same four filenames listed above.
- The current repository's public catalog pages route listeners to SongShare and streaming platforms; they do not expose a complete per-song MP3 download map in the inspected files.
- The repository's content/songs directory currently contains only a placeholder file, not an enumerated master-audio library.
- These four MP3s are evidence of individual audio assets, but not evidence of a complete master archive.

### Required reconciliation treatment

1. Add the 141-entry working title index as a discovery source, not as 141 new songs.
2. Reconcile each candidate title against stable IDs, known alternate versions, the existing 70 ZIP names, artwork and verified streaming listings.
3. Preserve original filename and exact asset path for every located ZIP/MP3; keep unmatched and orphan assets in an unresolved-assets register.
4. Inspect archive contents and audio metadata before declaring a ZIP to contain a particular master/version or populating a catalogue audio/download field.
5. Keep streaming preview URLs, YouTube listening URLs, direct MP3 master files and buyer ZIP bundles as distinct asset types.
6. Do not infer that the 25-record gap between the current JSON union (125 stable IDs) and the artist-stated 150+ catalogue represents 25 missing compositions. The working title archive includes aliases, versions and narrative entries, so composition-level reconciliation is still required.
7. Do not change either source JSON, Radio allowlist, controls, schedule, live Radio runtime or legacy store during this discovery phase.


### Title-by-title crosswalk (read-only reconciliation)

The first evidence crosswalk is stored in [RECONCILIATION-CROSSWALK.csv](./RECONCILIATION-CROSSWALK.csv). It is a review artifact only; it does not modify either source catalogue JSON or any Radio data.

Current scan results:

- 124 stable records in the current core catalogue.
- 143 distinct working title-index entries extracted from archive sections 3 and 4.
- 25 additional version/mix entries extracted from archive section 5.
- 45 archive entries have an exact normalized full-title match to a stable catalogue title. Exact match is the only automatic ID assignment in the crosswalk.
- 123 archive title/version rows remain unresolved or candidate-only; token-overlap suggestions are explicitly not assignments.
- 80 current stable records do not have an exact title match in those archive sections. This is not proof that they are missing from the broader archive; it marks them for reconciliation.
- 74 artwork files have exact normalized matches to catalogue titles in the legacy store artwork directory.
- 69 of 70 buyer ZIP filenames have exact normalized matches to catalogue titles. One ZIP, `Martin Strayd - Vegan Millionaire.zip`, remains unmatched and must not be assigned by guess.
- Four root-level MP3s are recorded as filename-based candidates against STRAYD-ID-013, -014, -018 and -063. They are not confirmed master/version matches.
- 101 records in songs-db contain Apple Music track URLs. These are catalogue metadata matches; the crosswalk does not claim region-independent live availability without checking the individual release pages.

Crosswalk rules:

1. The CSV preserves archive wording, section provenance, stable IDs, catalogue title, artwork, ZIP, MP3 and Apple Music evidence in separate columns.
2. Exact normalized title matches may be linked; candidate IDs and candidate assets are review suggestions only.
3. No title-only fuzzy match is allowed to merge records. In particular, near-identical titles and versions remain separate until audio or authoritative release metadata confirms their relationship.
4. Apple Music preview URLs are not master-download URLs. Buyer ZIP bundles, direct MP3s, streaming links and Radio YouTube versions remain distinct asset types.
5. The 143 title index and 25 version entries are discovery inputs, not additional-song counts. Narrative chapters, aliases, mixes and stems must be classified before counting compositions.
6. This scan inventories filenames and public metadata; it has not unpacked the buyer ZIPs or listened to/compared audio. ZIP contents and MP3 identity therefore remain unverified.

No source catalogue JSON, Radio allowlist, Radio controls, schedule, live Radio runtime, legacy store, CNAME or DNS was changed.


### Artist-approved song-duration and social-format rules

The artist has clarified the composition eligibility rules for this reconciliation and for future catalogue intake:

- **Under 1 minute 10 seconds (under 70 seconds):** not a song for the master music catalogue. Treat as a short-form/social clip or other non-song asset, not a composition record.
- **From 1:10 through 8:00 inclusive:** eligible for song review, subject to normal identity, rights, release and quality checks.
- **Over 8 minutes (over 480 seconds):** classify as a live concert/performance item, not a required song-catalogue entry. Keep it visible if discovered so the artist can tick it off, but do not count it as a song.
- **Reels and Shorts are wanted promotional outputs:** create Instagram Reels and YouTube Shorts to promote the artist-selected/released song. They are content deliverables only, never catalogue song records or Radio playback selections. A promotional excerpt can be under 1:10; that does not change the classification of the full song.

The thresholds apply to actual audio/video duration, not title, filename, artwork, social-platform label or inferred format. Duration must come from a verified media asset or reliable platform metadata. Do not estimate it. Exact boundary values 1:10 and 8:00 remain inside the song-review window.

The crosswalk now includes `duration_seconds`, `duration_source`, `song_eligibility` and `artist_review_tickoff` columns. Durations are deliberately blank until verified. Existing entries are marked pending, version-review, or catalogue-record-duration-review as appropriate; no item is silently deleted. The artist can mark the review column after inspecting any unusual or borderline entry.

This rule separates **full-song eligibility** from promotional format, release status, platform availability, Radio approval and master-download availability. Reels and Shorts are promotional cuts, not playable song entries; their short duration must never be used to classify the underlying full song. A YouTube/social-only release lasting 1:10-8:00 can still be a real song and a catalogue candidate; it must not be dismissed as a demo merely because it is social-only. Playback selection is controlled by the artist: only released songs the artist selects or adds to the master JSON may be considered for catalogue playback, with Radio's separate source-verification and approval controls still required.
