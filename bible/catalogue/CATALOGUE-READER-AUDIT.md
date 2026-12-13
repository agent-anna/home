# Catalogue Reader Audit - Draft Branch

Audit snapshot: 2026-12-13  
Branch: `cleanup/consolidate-social-bible`  
Purpose: identify maintained readers, legacy duplicate readers and operational overlays without changing live Radio.

## Maintained readers using the master catalogue

- `social/index.html` - loads `strayd/core-catalog.json`; the Social Maker's song list and artwork are rendered from its records.
- `strayd/radio.html` - loads `core-catalog.json` and uses Radio allowlist, controls and schedule as operational overlays.
- `radio-backstage.html` - loads the master catalogue plus Radio allowlist and controls.
- `strayd/viewer.html` - loads `core-catalog.json`.

The main Radio page does not load `songs-db.json`. The allowlist entries are keyed by `songId` and contain playback-source and approval fields, not a second title/artwork catalogue. Radio controls and schedule are operational settings, not alternate song identities.

## Legacy duplicate readers still present

These pages still read `songs-db.json` alongside `core-catalog.json` or another song source:

| File | Current behaviour | Risk / disposition |
|---|---|---|
| `strayd/catalog-filter.html` | Loads both JSON files and merges records by cleaned title. | Title-based merge can join distinct songs or versions. Legacy reader; migrate only after reconciliation. |
| `strayd/radio-stream.html` | Loads both JSON files and merges records by cleaned title. | Radio-adjacent legacy page; do not change until its live/legacy status is confirmed and a no-loss cutover is approved. |
| `strayd/social.html` | Merges `songs-db.json`, `core-catalog.json` and `strayd-artist-live.json` by normalized title; contains a hard-coded ADHD fallback if loading produces no songs. | Legacy Social implementation with a competing song source and hard-coded fallback. The maintained Social Maker is `social/index.html`; do not treat this page as authoritative. |

`body/index.html` contained stale ANNA dashboard prompts for `strayd/songs-db.json` and `04-song-catalog.md`. Those prompts have now been redirected to `strayd/core-catalog.json` and the current Bible index/master rules.

## Confirmed catalogue discrepancy

- Master: `strayd/core-catalog.json` - 124 records.
- Legacy: `strayd/songs-db.json` - 122 records.
- Shared stable IDs: 121.
- Master-only IDs: `STRAYD-ID-123`, `STRAYD-ID-124`, `STRAYD-ID-125`.
- Legacy-only ID: `STRAYD-ID-121`.

Do not merge by title. The legacy-only ID 121 must be reviewed against the master record with a similar-looking title; it is not safe to assume they are the same song. Preserve the legacy file until every unique field and source is reconciled and a migration is approved.

## Operational queues are not the master catalogue

- `radio-allowlist.json`: source/video approval and playback eligibility keyed by song ID.
- `radio-controls.json`: per-track playback controls.
- `radio-schedule.json`: scheduled song IDs and dates.
- `radio-selection-review.json`, `radio-test-pool.json` and `radio-youtube-intake.json`: discovery and approval queues. These may retain observed titles as evidence while candidates are being reconciled; they must not become a second production catalogue.
- A review, test or intake record does not imply production approval or playback eligibility.

## Work completed in this audit

- Maintained Social Maker now validates the master catalogue's artist, total, song array, stable IDs and titles at load time.
- Maintained Social Maker no longer contains a hard-coded catalogue-count claim or default DVS RADIO URL.
- Social Maker's runtime Bible source list is separated from the full campaign workflow source list, avoiding unnecessary browser downloads.
- Offline source cache is versioned, timestamped and visibly warns when fallback data is older than seven days.
- Added the Song Bible A-Z interface. It loads title and artwork from the master JSON and automatically renders empty knowledge placeholders when a per-song research record does not yet exist.
- Added the additive knowledge-record schema and agent update instructions.
- Main Radio and protected catalogue/Radio JSON files were not changed in this work.

## Verified test results

At commit `ed75b312efca717eb323f14c99c721cd6d587be5`, the Stage 1 browser and foundation checks passed:

- Social Maker and Song Bible each loaded all 124 current master records.
- Song Bible A-Z sorting, title search, automatic empty placeholders, master artwork and all research sections passed.
- Song Bible mobile layout passed with zero serious or critical accessibility violations.
- Social Maker keyboard navigation, mobile layout, local draft saving, A4 preview, styled HTML export and PDF generation passed.
- Foundation tests passed.
- Catalogue reconciliation baseline and Press Release Bible Contract passed on the subsequent validation commit `10be2e812854e8734d30fbf65eadee3fa6e4899b`.

The later branch update only refreshed the generated system map. The PR remains draft and unmerged.

## Remaining controlled work

1. Confirm whether `strayd/radio-stream.html`, `strayd/catalog-filter.html` and `strayd/social.html` are still linked or deployed before redirecting or retiring them.
2. Reconcile `songs-db.json` against the master by stable ID and field-level evidence; do not delete or merge away ID 121.
3. Redirect stale prompts and legacy pages to the maintained master-catalogue readers only after the user approves the cutover.
4. Add per-song knowledge records only as researched material is collected. Do not create empty record files; the interface supplies placeholders automatically.
