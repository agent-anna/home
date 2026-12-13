# DVS Radio — 2/10 standalone extraction

**Status correction - 2026-12-12:** The target repository [agent-anna/radio](https://github.com/agent-anna/radio) already exists and contains a staged player, management pages, playback-safety module and tests. Its [current migration manifest](https://github.com/agent-anna/radio/blob/main/MIGRATION-MANIFEST.json) and [current handshake](https://github.com/agent-anna/radio/blob/main/HANDSHAKE.md) are the current target-side records. This file and the local `manifest.json` below are retained as the original source-side preparation plan, not as instructions to create or copy into the target again.

The target README identifies `https://agent-anna.github.io/radio/` as its staging URL and says the custom domain is not connected. The target repository contains a root `CNAME` with `radio.strayd.com`; the source `strayd/CNAME` also contains `radio.strayd.com`. The existence of either file does not establish the active GitHub Pages custom-domain assignment. DNS/HTTPS ownership has not been independently verified. Do not change either CNAME, DNS or the live route without a verified cutover plan and Martin's explicit approval.

The target references sponsor artwork remotely from `agent-anna/home`; the original copy plan below that says to copy four artwork files is superseded. The shared JSON data remains in `agent-anna/home`.

**The live Radio must remain undisturbed until the later, separately approved cutover.**

## Purpose

Create a separate GitHub repository named **radio** for the public DVS Radio player (2/10). The existing `agent-anna/home` repository stays in place. Only the Radio HTML pages and the four sponsor artwork files listed in `manifest.json` are copied.

The target is intended to become:

- Repository: `agent-anna/radio`
- Public page: `https://radio.strayd.com/`
- GitHub Pages source: the target repository's `main` branch, root folder
- Custom domain: `radio.strayd.com`

## Critical 1/10 ↔ 2/10 data handshake

**All shared JSON source-of-truth files stay in `agent-anna/home`. Do not copy them into the new repository.**

This is not optional: the existing `.github/workflows/dahl-dispatch.yml` reads the master catalogue, Radio allowlist and Radio controls, and it reads/writes `strayd/radio-schedule.json`. The Radio YouTube discovery workflow also writes `strayd/radio-youtube-intake.json`. Moving those files would split the data and break the existing workflow contract.

The new Radio player and its management pages must read the canonical files directly from the existing repository:

1. **Master catalogue:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/core-catalog.json`
2. **1/10 campaign dispatch:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/last-dahl-dispatch.json`
3. **Radio controls:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/radio-controls.json`
4. **Radio allowlist:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/radio-allowlist.json`
5. **Radio schedule:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/radio-schedule.json`
6. **Optional Radio YouTube intake:** `https://raw.githubusercontent.com/agent-anna/home/main/strayd/radio-youtube-intake.json`
7. **Shared voice catalogue:** `https://raw.githubusercontent.com/agent-anna/home/main/social/voice-data/edge-tts-voices.json`

The Radio admin pages must continue to download replacement JSON files for upload to the original `agent-anna/home` paths. The existing workflows and JSON ownership do not move.

## Files to copy into the new repository

Copy only the files listed in `manifest.json` under `copyIntoTarget`:

- Public player: copy `strayd/radio.html` to root `index.html`.
- Radio management pages: `radio-admin.html`, `radio-admin-advanced.html`, `radio-schedule-admin.html`, `radio-review.html`.
- Four sponsor images into `assets/ads/`.
- `CNAME` only at the approved domain cutover stage.

Do **not** copy any of the JSON data files. Do not copy the 1/10 Social Campaign Studio, master catalogue, campaign dispatch, shared voice list, unrelated audio files or promo queue.

## Build procedure

1. Create an empty public GitHub repository named `radio` under the same owner as `agent-anna/home`. Do not initialise it with a README or licence.
2. Copy the HTML pages and four sponsor images listed in `copyIntoTarget`, except `CNAME`. Put the public player at the target root as `index.html`.
3. In the target copy of `index.html`, change the required data fetches to the absolute canonical URLs listed above. Keep the YouTube intake fetch optional and non-blocking.
4. In the target copy of `index.html`, change sponsor artwork paths to `assets/ads/<filename>` and update the canonical/schema page URL to `https://radio.strayd.com/`.
5. In the target copy of `radio-admin-advanced.html`, fetch the catalogue and Radio JSON from `agent-anna/home`. Keep its download instructions pointing to the original `strayd/radio-controls.json`.
6. In the target copy of `radio-schedule-admin.html`, fetch the catalogue and Radio JSON from `agent-anna/home`. Keep its download instructions pointing to the original `strayd/radio-schedule.json`.
7. Keep the target copy of `radio-review.html` reading the catalogue and YouTube intake from `agent-anna/home`; its downloaded allowlist and intake files must be uploaded back to their original paths in `agent-anna/home`.
8. Update the copied management pages' public-radio links to the new root page. Do not change the source pages in `agent-anna/home`.
9. Test the player and each management page against the canonical files in `agent-anna/home`.
10. Complete the handshake in `HANDSHAKE.md`. Do not transfer the custom domain before all tests pass and Martin signs off.

## What stays in the old repository

The master catalogue, campaign dispatch, Radio controls, allowlist, daily schedule, YouTube intake, shared voice catalogue, 1/10 Social Campaign Studio, the workflows that generate/update these files, and all existing source copies remain in `agent-anna/home`.

The new repository contains the Radio web interface and its required artwork. It does not become a second data store.

## Domain cutover

The existing `strayd/CNAME` currently assigns `radio.strayd.com` to the old Pages publishing location. The new repository must not claim the domain while the old one still owns it.

Only after approval:

1. Configure GitHub Pages for the new repository.
2. Add `radio.strayd.com` as the target custom domain and place the CNAME file at the new repository root.
3. Complete GitHub's domain/DNS verification and confirm HTTPS.
4. Remove the old `strayd/CNAME` only as part of the approved cutover.
5. Confirm `https://radio.strayd.com/` serves the new root page.
6. Confirm all canonical JSON feeds still load from `agent-anna/home`.
7. Keep the old source page and all source data/workflows as rollback copies.

**Never delete or move the old Radio source, shared JSON data or workflow files as part of this migration.**
