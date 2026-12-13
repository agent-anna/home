# DVS BROADCAST RADIO & ENTERTAINMENT GROUP - BIBLE

Welcome. This is the single starting point for DVS's shared strategy, laws and operating references. The three Core Laws are the strategic umbrella; the 19 operating laws and specialist standards put them into practice.

## ANNA's foundation

- [DVS Master Bible](MASTER-BIBLE.md) - group identity, the three Core Laws and 19 supporting operating laws
- [Operating Protocol](OPERATING-PROTOCOL.md) - how the system is run and protected
- [Voice and Broadcast Standard](VOICE-AND-BROADCAST-STANDARD.md) - presenter identity and spoken content

## Specialist standards

- [Press Release Standard](standards/PRESS-RELEASE-STANDARD.md) - publication-ready Single of the Day releases

## Shared references

- [Artist and Radio Profile](references/ARTIST-AND-RADIO-PROFILE.md) - approved artist biography, radio reach and programme context
- [STRAYD Links and Rights](references/STRAYD-LINKS-AND-RIGHTS.md) - canonical destinations, contacts, ownership and permissions
- [Daily Singles Ledger Schema](references/DAILY-SINGLES-LEDGER-SCHEMA.md) - optional campaign-history record; not a song catalogue

## Social Media standard

- [STRAYD Social Media Bible](SOCIAL-BIBLE.md) - platform psychology, originality, campaign sequence and social-writing rules

## Song Bible

- [Open the Song Bible](song-bible/index.html) - live A-Z title search, with titles and artwork read directly from the master JSON.
- [Song Bible Agent Update Rules](song-bible/README.md) - how agents add lyrics, radio plays, touring, chart and media evidence without duplicating catalogue facts.
- [Song Bible Record Schema](song-bible/record.schema.json) - structured additive knowledge record.

## Catalogue governance

- [Catalogue Reconciliation and Migration Map](catalogue/CATALOGUE-RECONCILIATION-MAP.md) - stable-ID field map, source preservation, conflicts and no-loss acceptance gates. Audit/design only until an approved migration is implemented.
- [Song Bible Architecture](catalogue/SONG-BIBLE-ARCHITECTURE.md) - generated A-Z knowledge layer joined to the master JSON; additive facts only, with source and verification status.
- [Catalogue Reader Audit](catalogue/CATALOGUE-READER-AUDIT.md) - maintained and legacy readers, duplicate catalogue risks and controlled migration plan.

## System and data

- [System Map](system/SYSTEM-MAP.md) - generated technical overview; informative, not an authority
- Song facts and artwork: [Master Catalogue](../strayd/core-catalog.json)
- Social Maker source selection: [Campaign Manifest](../strayd/campaign-manifest.json)

## Project operations

- [Project Upgrade and Change-Control Workflow](UPGRADE-WORKFLOW.md) - safe, repeatable upgrades, validation, release gates and rollback.

## Authority

For the new Social Maker, the two connected Bibles are:
- **Social Media Bible** - `SOCIAL-BIBLE.md`; campaign psychology, platform rules, originality and social sequence.
- **Songs Bible** - `song-bible/`; A-Z index generated from the master JSON and additive per-song knowledge records keyed by stable song ID.

The master catalogue JSON remains the only source of song identity and structured metadata. Press and Voice/Broadcast documents are supporting standards, not additional Bibles. The DVS Master Bible remains group-level governance and is not loaded as a third Social campaign rulebook. The campaign manifest tells Social Maker and its workflow which editorial sources to load.

Applications must load only the sources they need. No application should ingest the entire Bible folder by default.
