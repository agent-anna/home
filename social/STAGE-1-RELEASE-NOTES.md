# STRAYD Social Maker — Stage 1 release candidate

## Promotion scope

This candidate replaces the live `/social/` entry page with the verified Stage 1 Social Maker. The previous page is retained at `/social/index-legacy.html` as a rollback/reference copy. The existing portal link already points to `/social/`, so no portal routing change is required.

The new page reads the existing catalogue, campaign manifest, Social Bible, supporting Bible references and Radio schedule. It does not change the Radio schedule or implement Stage 2 Radio.

## Production wiring

- Source references and workflow dispatches target `main` after promotion.
- Groq and Neural TTS workflow changes remain branch-safe: generated campaign and usage writes follow the workflow's triggering branch.
- The release candidate CI checks the page, source wiring, workflows, embedded Python, browser behaviour and foundation assertions.
- Live Groq/TTS integration is not run by pull-request CI. It was separately verified on the isolated rebuild branch; repeat the live integration after merge only as a deliberate post-release check.

## Verified evidence from the isolated build

- CI: https://github.com/agent-anna/home/actions/runs/47777644516
- Live Groq generation: https://github.com/agent-anna/home/actions/runs/47776549717
- Specification and acceptance record: https://github.com/agent-anna/home/blob/stage1-social-rebuild/social-next/STAGE-1-REBUILD-SPEC.md

The verified browser run loaded 124 catalogue records, seven separate platform editors, the DJ intro and press release, measured the press layout, and downloaded a batch containing nine non-empty MP3s using one selected Neural voice. The browser test reported no page errors.

The live integration test separately verified real Groq generation and a real Neural TTS batch artifact. The UI click-through used those real outputs while mocking the GitHub workflow dispatch/status API responses to avoid duplicate generation costs.

## Data excluded from promotion

The test-generated changes to `strayd/manual-dahl-preview.json` and `strayd/campaign-usage.json` are intentionally excluded. The existing production versions remain authoritative.

## Safety and rollback

- No merge or deployment is performed by creating this release candidate.
- No automatic publishing is added.
- The prior Social Maker remains available as `/social/index-legacy.html`.
- Radio Stage 2, `strayd/radio-schedule.json`, catalogue data and campaign schedule are not modified by this promotion.
