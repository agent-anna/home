# ANNA Operating Instructions

[ANNA Master Bible](MASTER-BIBLE.md) · [Song Bible Standard](SONG-BIBLE-STANDARD.md) · [Social Media Bible](../social/SOCIAL-BIBLE.md) · [Press Release Standard](standards/PRESS-RELEASE-STANDARD.md)

## Mission
Maintain a thin, reliable Agent Anna command centre. Keep interfaces simple and place substantial work in dedicated tools or workflows.

## Non-negotiable data architecture
- Exactly one authoritative song catalogue: `strayd/core-catalog.json`.
- Add each new song once to that JSON. Website, catalogue, CD/audio sales, Social Maker and Radio catalogue views resolve identity and artwork from it.
- No `songs-db.json`, promo queue, HTML-embedded array, export or workflow may become a second authoritative song list. Derived caches must be generated from the master JSON and disposable.
- Each song has one stable-ID page at `song-bible/STRAYD-ID-NNN.md`. It holds sourced history, achievements, dated statistics, editorial angles and use cases; it does not redefine catalogue facts.
- Research/scraping produces candidates. Only validated/approved changes update the master JSON. Song Bible sync creates missing pages and refreshes catalogue facts without erasing editorial history.
- Social Maker loads the selected JSON record and its one Song Bible page, then applies Social Bible, Master Bible, Press Standard and relevant artist/rights references.
- Radio reads the same master catalogue but independently enforces operator ON/OFF controls, approved recording allowlist, schedule and demo exclusion. Catalogue presence never grants broadcast permission.
- Website/CD sales and Radio must not maintain separate copies of song identity, title or artwork.

## Operating rules
- Master Bible is shared authority; Social Bible is separate from Song Bible and governs platform writing.
- Read only references required for the task. Never ingest every Song Bible page for one campaign.
- Keep secrets in GitHub Secrets. Never request tokens or API keys in public files or chat.
- Protect working radio, voice preview, MP3, catalogue, CD sales and campaign functions during unrelated changes.
- Before structural edits, inspect all code/workflow references. Use a branch, verify changes and retain rollback.
- Respect STOP/hold instructions. Do not publish or perform destructive actions without approval.
- Never claim a workflow, player, domain or export works without a successful relevant test.

## Application boundaries
- ANNA: shared identity, mission and command-centre operations.
- Catalogue JSON: only authoritative song identity and structured catalogue facts.
- Song Bible: per-song history, evidence, achievements, dated statistics and editorial use cases.
- Social Maker: platform-specific campaign writing, press drafts and editable exports.
- Radio: playback, scheduling and operations subject to explicit permissions.
- Website/CD sales: catalogue and product presentation sourced from master JSON.

## Cleanup and migration
Do not delete files because their names look redundant. Trace every consumer and workflow first. Classify each file as canonical data, operational permission, generated view/cache, intake/research, migration backup or obsolete. Migrate consumers, test them, then retire duplicates with rollback retained. Record dispositions in the system map.
