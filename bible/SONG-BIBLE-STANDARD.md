# STRAYD SONG BIBLE STANDARD

Status: GOVERNING STANDARD. Applies to every song in `strayd/core-catalog.json`.

## Purpose
The Song Bible is the permanent editorial and evidence record for each individual song. It gives Social Maker, press production, Radio, the artist website, CD/audio sales pages and publishers reliable song-specific context. It is not a second catalogue.

## Authority and source of truth
1. `strayd/core-catalog.json` is the only authoritative song list and the authority for song ID, exact title, artwork, audio/product references and structured catalogue fields.
2. Each song has one Song Bible page keyed by its stable catalogue ID. It stores background, sourced history, achievements, dated statistics, story angles and use cases.
3. A Song Bible page must not redefine catalogue facts, links, artwork, audio or permissions. If it conflicts with the master JSON, flag the conflict; do not silently overwrite.
4. Catalogue presence never authorises Radio playback, promotion, sale or licensing. Radio separately enforces operator ON/OFF choices, approved recording allowlist, schedule and demo exclusion.
5. A research scrape creates candidate evidence, not truth. Only validated/approved changes update the master JSON.

## Permanent page identity
One page per song at `song-bible/STRAYD-ID-NNN.md`. Use the stable catalogue ID, never a title-derived filename. A title change must not break the page identity.

Each page records:
- Catalogue ID and master JSON record reference; exact title is read from JSON.
- Artist-supplied origin, background and recording/version context.
- Achievements and milestones with precise claim, source, date, territory and verification status.
- Current and historical statistics with source and observation date.
- Radio, playlist, chart, press, sync, audience or cultural context where evidence exists.
- Editorial story angles and platform/social use cases, clearly labelled as ideas rather than facts.
- Publisher/music-supervisor context and research gaps.
- Last reviewed date and dated change history.

## Evidence law
Every factual achievement needs its evidence URL or named primary source, publication/observation date, territory/scope, verification status (verified, artist-supplied/unverified, disputed or expired) and last-checked date. A chart claim must name the chart, country, chart week/date and evidence. Never convert inference, fan posts, search snippets or AI suggestions into verified achievements. Statistics are dated snapshots; preserve prior snapshots.

## Editorial use
Maintain usable story material where available: song origin, distinctive recording details, themes/mood/genre, real placements and responses, and tailored angles for TikTok, Instagram, X, Facebook, Reels, Shorts and YouTube. Label interpretation as editorial possibility, not the artist's confirmed intention.

## Generation and preservation
An Action may create missing pages and refresh a clearly marked catalogue-facts block from the master JSON. It must preserve human-written history, evidence, dated statistics and editorial notes. Research candidates must be reviewed before being merged into the master JSON. Never let a scrape silently overwrite the catalogue or verified history.

## Consumer rules
- Social Maker loads the selected song's JSON record and only that song's Song Bible page, then applies the Social Bible, Master Bible, Press Standard and relevant artist/rights references.
- Press uses verified or explicitly approved artist-supplied facts and turns the strongest substantiated story into editorial substance, not generic hype.
- Radio reads the same master catalogue but separately enforces Radio permissions and schedule. Song Bible material may inform dialogue only after fact checking and approval.
- Website and CD/audio sales render song identity, artwork, links and product data from the master JSON.

## No duplicate lists
No app, workflow, HTML page or data file may become a second authoritative list of titles or artwork. Derived caches/views are allowed only when generated from the master JSON, disposable and automatically refreshable. Classify legacy files as cache/view, backup/migration, intake/research, obsolete/retired or operational permission data. Never present them as another catalogue.

## Acceptance tests
1. Add a song once to `strayd/core-catalog.json`.
2. Reject duplicate/missing IDs and malformed records.
3. Create/update its stable-ID Song Bible page without erasing editorial history.
4. Website, Social Maker, Radio and CD/audio sales resolve the same ID/title from master JSON.
5. Social Maker loads only the selected song page plus the Social Bible rules.
6. Radio blocks demos and unapproved recordings regardless of catalogue presence.
7. A single master JSON change propagates to every consumer without editing another song list.
