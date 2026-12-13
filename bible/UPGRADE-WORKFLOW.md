# Project Upgrade and Change-Control Workflow

**Status:** Governing operating procedure  
**Applies to:** Bibles, master catalogue, Social Maker, visual catalogue and DVS RADIO  
**Architecture law:** Three areas. One catalogue. One set of Bibles. No duplicated song lists.

This workflow is designed to make routine upgrades safe, repeatable, reversible and easy to understand. Prefer the smallest change that solves the problem. Do not rebuild working systems merely to make them look new.

## 1. Non-negotiable controls

1. **Preserve before changing.** Never overwrite, move, rename or delete a useful source until it has been inventoried, its dependencies are understood and its replacement has passed acceptance checks.
2. **One source of truth.** Song facts live in the master catalogue JSON. Apps render and operate on that data; they do not maintain their own song lists.
3. **Stable identity.** Join and reconcile songs by immutable song ID, never title alone. Do not silently discard unmatched records or conflicting values.
4. **Keep decisions distinct.** Discovery, review, user approval, content verification, test approval, production approval and radio selection are separate states.
5. **Separate content from presentation.** Keep rules in Markdown Bibles, song facts in the catalogue, and interface behaviour in the relevant application. Avoid embedding large data lists or policy copies in HTML.
6. **Protect the live service.** No Social or catalogue upgrade may change the running Radio service. Radio migration is a separate, later release with its own sign-off.
7. **No secrets in public code.** Never commit tokens, passwords or private credentials; never place a GitHub PAT in a public page, URL, source file or browser persistent storage. Use an approved secure workflow for privileged writes.
8. **Accessible by default.** Every essential action must work by keyboard, have a clear accessible name and state, maintain visible focus, and be understandable with a screen reader. Do not make colour or artwork the only status indicator.
9. **No unverified success claims.** A change is complete only after the deployed result and the relevant acceptance checks have been verified.

## 2. Repository and area ownership

| Area | Owns | Must not own |
|---|---|---|
| `bible/` | Authoritative Markdown rules, procedures and index | Duplicate song facts or app-specific song lists |
| Catalogue | One master JSON and its visual reader | A second hand-maintained catalogue |
| Social | Social Maker interface, its focused tests and necessary app assets | A private copy of catalogue records or a competing Bible |
| Radio | Public player and Radio-specific interface/runtime | A forked master catalogue or copied campaign feed |

Legacy and source repositories may retain rollback copies during migration. A retained copy is an archive or recovery source, not a second live authority. Mark it clearly and document which copy is authoritative.

## 3. Standard change procedure

### Gate 0 - Define the change
- State the problem, expected behaviour and the smallest affected area.
- Identify the owning source file(s), readers, workflows, URLs and dependent applications.
- Record what must remain unchanged.
- If scope or source ownership is unclear, stop and audit before editing.

### Gate 1 - Establish a baseline
- Read the current authoritative Bible instructions.
- Fetch the current default-branch versions and record commit/blob SHAs.
- Record catalogue record count, unique IDs, classification counts and important metadata coverage when catalogue data is in scope.
- Record current app behaviour and run existing tests before modifying code.
- Check open pull requests and in-progress changes so work does not overwrite another change.
- Preserve the original source and a known-good rollback reference.

### Gate 2 - Plan the smallest safe patch
- Prefer one logical change per commit.
- Keep unrelated formatting, renaming and refactoring out of a functional fix.
- Update the governing Bible when a lasting rule or workflow changes; do not leave policy only in chat or code comments.
- Update the index when adding or moving a Bible page.
- Do not create a new data file if an existing canonical source can safely hold the information.
- If a new file is necessary, document its owner, schema, readers and retirement/migration plan.

### Gate 3 - Implement without data loss
- Read the latest version immediately before editing.
- For file updates, use the latest blob SHA and stop on a conflict; fetch and reconcile rather than force-overwrite.
- Preserve unknown fields and unrecognised records during JSON transformations.
- Merge records by stable ID. Keep all unique IDs, including records present in only one source.
- Preserve source URLs, artwork, platform metadata, codes, dates, notes, review history and approval distinctions.
- Record conflicts and unresolved matches for human review. Never invent metadata to fill gaps.
- Do not delete or retire a source merely because a new reader has been created.

### Gate 4 - Automated validation
Run the checks relevant to the changed area:

**Catalogue**
- JSON parses; schema is valid; IDs are unique and stable.
- Every pre-existing unique song ID remains represented or is explicitly accounted for in a reviewed migration report.
- No merge is based on title alone.
- Licensed releases and social-only bonus songs remain correctly classified; social-only does not mean demo.
- Platform metadata, identifiers, artwork and source references survive the transformation.
- Video is optional; artwork remains available as the visual fallback.
- Discovery, approval, verification, test and production states remain distinct.

**Social**
- App loads the authoritative catalogue and required Bible sources.
- Artwork grid, search, selection and all workflow stages work.
- Selected voice persists and the test-voice action uses the selected voice.
- Platform selection and platform-specific output rules work.
- Press release uses the approved Single of the Day standard and DVS RADIO identity.
- Offline/fallback behaviour is usable and clearly reports when live generation is unavailable.
- No credentials are exposed in source, browser storage, logs or generated output.
- Keyboard navigation, focus order, labels, announcements and screen-reader operation pass.

**Radio (only during the later Radio migration)**
- Existing live Radio remains untouched until explicit cutover approval.
- Selected tracks have a verified playable source; a discovered URL alone is not approval.
- Schedule, Single of the Day, selection, controls and campaign feeds agree.
- Missing optional video/intake data does not break startup.
- Real-device playback and TTS are tested on the required devices.
- Rollback route and data sources remain available.

### Gate 5 - Review and release
- Review the diff, not just the rendered page.
- Confirm only intended files changed and no unrelated files or secrets were added.
- Run all existing tests plus new regression tests.
- Test the actual deployed URL, not only a local preview.
- Record commit, changed files, test results, known limitations and rollback instructions.
- Use a pull request/review gate for substantial changes or migrations.
- Do not merge or publish when a required check fails or when data loss is unexplained.

### Gate 6 - Post-release verification
- Open the deployed page in a fresh session and confirm it loads the intended current sources.
- Test the critical user journey end to end, including keyboard-only operation.
- Confirm there are no console/runtime failures that block essential behaviour.
- Compare key record counts/IDs and feed timestamps with the baseline when data changed.
- Keep the previous known-good version and rollback path available until the release is accepted.
- Report verified results separately from checks that still require the owner's device or approval.

## 4. Catalogue migration protocol

The current source inventory, field-level mapping, known conflicts, reader audit and no-loss acceptance gates are maintained in the [Catalogue Reconciliation and Migration Map](catalogue/CATALOGUE-RECONCILIATION-MAP.md). Update that map as evidence changes; do not treat it as approval to write or merge source JSON.

The catalogue is the highest-risk shared dependency. Its migration must be staged:

1. Inventory every current catalogue-like JSON and every reader that consumes it.
2. Build a field-level mapping and ID reconciliation report before writing a replacement.
3. Merge by stable song ID; retain unique records from every source.
4. For conflicting fields, preserve provenance and flag for review. Do not silently prefer whichever file is newer or larger.
5. Preserve platform-specific IDs/URLs and source metadata in structured fields.
6. Preserve multiple versions/recordings without creating another song list.
7. Keep radio selection and approval history intact, even if their operational representation is later consolidated.
8. Validate old-versus-new IDs, counts, fields and representative records.
9. Switch one reader at a time, beginning with Social. Keep old readers and source files available for rollback.
10. Migrate Radio only after Social and the master catalogue have passed acceptance.

## 5. Bible maintenance protocol

- `bible/INDEX.md` is the single entry point.
- `bible/MASTER-BIBLE.md` contains governing principles and architecture law.
- Specialist Markdown pages contain detailed procedures for their subject and are linked from the index.
- Consolidate overlapping guidance by preserving useful rules and resolving contradictions explicitly.
- Do not erase historical decisions that explain why a rule exists; retain concise decision notes where useful.
- Write clean, portable Markdown: meaningful headings, descriptive links, simple tables and no GitBook-specific markup.
- GitBook is a later publishing layer. Markdown remains the source.

## 6. Rollback protocol

Rollback is mandatory when a release causes data loss, breaks a critical journey, exposes a secret, corrupts the catalogue, or affects the live Radio unexpectedly.

1. Stop further writes and deployments.
2. Keep the failing version and logs for diagnosis; do not destroy evidence.
3. Restore the last known-good application version or route.
4. Restore canonical data only from a verified backup/commit, never from an unverified local copy.
5. Re-run the affected acceptance checks.
6. Document cause, impact, recovery and the additional test required to prevent recurrence.
7. Resume only after the owner-facing status is clear and the failed change is corrected.

## 7. Release record template

For every material upgrade, record:

- **Change:** what is being fixed or added.
- **Owner area:** Bible / Catalogue / Social / Radio.
- **Baseline:** source commit and relevant file SHAs.
- **Files changed:** exact paths.
- **Data impact:** record counts, IDs, fields and migration notes.
- **Tests:** commands/checks and pass/fail results.
- **Accessibility:** keyboard and screen-reader checks performed.
- **Security:** credential and public-source review.
- **Deployment:** exact URL and commit.
- **Rollback:** known-good commit/version and recovery steps.
- **Outstanding:** anything not tested or requiring owner approval.

## 8. Definition of done

A change is done only when:
- the authoritative source has been updated without losing useful information;
- dependent readers use the intended single source;
- relevant automated and real-world acceptance checks pass;
- accessibility and security checks are complete for the changed journey;
- the deployed result is verified;
- rollback remains possible; and
- the change record states exactly what was and was not verified.

**Default operating rule: audit first, preserve everything useful, change the smallest surface, test the whole affected journey, release deliberately, and keep rollback available.**
