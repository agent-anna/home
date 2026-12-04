# DVS Radio — 2/10 standalone extraction

**Status: preparation only. The live radio has not been moved.**

## Purpose

Create a separate GitHub repository named **radio** for the public DVS Radio player (2/10). The existing `agent-anna/home` repository stays in place. Only the files listed in `manifest.json` are candidates to copy.

The target is intended to become:

- Repository: `agent-anna/radio`
- Public page: `https://radio.strayd.com/`
- GitHub Pages source: the target repository's `main` branch, root folder
- Custom domain: `radio.strayd.com`

## Source-of-truth rules

Radio is a consumer of upstream data, not the owner of every upstream system:

1. **Master catalogue:** read `https://agent-anna.github.io/home/strayd/core-catalog.json`. Do not copy it into the Radio repository.
2. **1/10 campaign dispatch:** read `https://agent-anna.github.io/home/strayd/last-dahl-dispatch.json`. Do not copy it or create a second campaign feed.
3. **Shared voice catalogue:** read `https://agent-anna.github.io/home/social/voice-data/edge-tts-voices.json`. Keep the source with Social.
4. **Radio controls, allowlist, schedule and YouTube intake:** copy the current Radio-owned files listed in the manifest. The new Radio repository becomes the place to maintain these files after cutover.
5. **Sponsor artwork:** copy only the four artwork files listed in the manifest into `assets/ads/`.

## Build procedure

1. Create an empty public GitHub repository named `radio` under the same owner as `agent-anna/home`. Do not initialise it with a README or licence.
2. Copy the exact files listed under `copyIntoTarget` in `manifest.json`, except `CNAME`. Put the player HTML at the target root as `index.html`. Also copy the four Radio management pages (`radio-admin.html`, `radio-admin-advanced.html`, `radio-schedule-admin.html`, `radio-review.html`) so the separated Radio can still be maintained.
3. Copy the four sponsor images into `assets/ads/`.
4. In the target copy of `index.html` only, replace the local fetch paths for the master catalogue, campaign dispatch and voice catalogue with the absolute source URLs in `manifest.json`.
5. In the target copy only, update sponsor artwork paths to `assets/ads/<filename>` and update the canonical/schema page URL to `https://radio.strayd.com/`.
6. Update the copied management pages so their public-radio links, GitHub settings links, data reads and publish instructions point to the new `agent-anna/radio` repository. In `radio-review.html`, keep the master catalogue URL pointed at `agent-anna/home`, but point its Radio intake read to the new repository.
7. Test each management page against the target files before domain cutover.
8. Do not change the source files in `agent-anna/home` to make the new repository work. The old copy must remain intact as the fallback.
9. Complete the handshake in `HANDSHAKE.md`. Do not transfer the custom domain before all tests pass and Martin signs off.

## Runtime data files

The player currently requires these five data inputs during startup:

- `core-catalog.json`
- `radio-allowlist.json`
- `radio-controls.json`
- `last-dahl-dispatch.json`
- `radio-schedule.json`

The large `radio-youtube-intake.json` file is deliberately optional and non-blocking, but it should be copied to preserve current live-video exclusions and discovery behaviour.

## What stays in the old repository

The master catalogue, 1/10 Social Campaign Studio, campaign dispatch source, shared voice catalogue and Social tools remain in `agent-anna/home`. The original Radio admin/review pages also remain there as rollback copies, while separate working copies of the four Radio management pages are included in `agent-anna/radio`.

## Domain cutover

The existing `strayd/CNAME` currently assigns `radio.strayd.com` to the old Pages publishing location. The new repository must not claim the domain while the old one still owns it.

Only after approval:

1. Configure GitHub Pages for the new repository.
2. Add `radio.strayd.com` as the target custom domain and place the CNAME file at the new repository root.
3. Complete GitHub's domain/DNS verification and confirm HTTPS.
4. Remove the old `strayd/CNAME` only as part of the approved cutover.
5. Confirm `https://radio.strayd.com/` serves the new root page.
6. Confirm the old source copy remains available by its GitHub Pages source URL as a rollback reference.

**Never delete the old Radio source or its data as part of this migration.**
