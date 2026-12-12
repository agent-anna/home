# ANNA BIBLE

This is the single starting point for ANNA's shared rules and operating references.

## Governing Bibles
- [ANNA Master Bible](MASTER-BIBLE.md) - shared identity, mission and laws.
- [STRAYD Song Bible Standard](SONG-BIBLE-STANDARD.md) - one permanent evidence/editorial page per song, sourced from the master catalogue.
- [STRAYD Social Media Bible](../social/SOCIAL-BIBLE.md) - platform psychology, originality, campaign sequence and social-writing rules.

## Operating and specialist standards
- [Operating Protocol](OPERATING-PROTOCOL.md) - source-of-truth, change control and application boundaries.
- [Voice and Broadcast Standard](VOICE-AND-BROADCAST-STANDARD.md) - presenter identity and spoken content.
- [Press Release Standard](standards/PRESS-RELEASE-STANDARD.md) - publication-ready Single of the Day releases.

## Shared artist references
- [Artist and Radio Profile](references/ARTIST-AND-RADIO-PROFILE.md) - approved artist biography and radio context.
- [STRAYD Links and Rights](references/STRAYD-LINKS-AND-RIGHTS.md) - canonical destinations, ownership and permissions.
- [Daily Singles Ledger Schema](references/DAILY-SINGLES-LEDGER-SCHEMA.md) - optional campaign history; not a song catalogue.

## One data source
- **Master catalogue:** [`strayd/core-catalog.json`](../strayd/core-catalog.json) - only authoritative song list, IDs, titles, artwork and structured product references.
- **Song Bible pages:** [`song-bible/`](../song-bible/README.md) - one stable-ID editorial/evidence page per song; not another catalogue.
- **Campaign manifest:** [`strayd/campaign-manifest.json`](../strayd/campaign-manifest.json) - tells Social Maker which rules and selected-song source to load.
- **Radio permissions:** `strayd/radio-controls.json` and `strayd/radio-allowlist.json` - permissions only, never another song catalogue.

## Authority
The Master Bible governs shared identity and laws. The Song Bible Standard governs song-specific evidence and editorial records. The Social Bible governs platform campaign writing. Specialist standards govern their named subjects. The master JSON controls song identity and structured catalogue facts.

Applications load only the sources they need. Social Maker loads only the selected song's Song Bible page, not every song page. Never ingest the entire Bible folder by default.
