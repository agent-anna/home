# Song Bible Architecture - One Catalogue, One Growing Knowledge Layer

## Purpose

The Song Bible is the living research, lyrics and history layer for the master catalogue. It is not a second catalogue and must never become a competing source for song identity, titles, artwork or release metadata.

## Source authority

- `strayd/core-catalog.json` is the sole authority for each song's stable ID, exact title, artist identity, artwork, catalogue links and existing catalogue fields.
- The Song Bible interface must load that JSON at runtime. It must not maintain a copied list of songs, titles, artwork URLs, release dates or artist names.
- Song knowledge records are additive only. They contain a stable song ID and researched knowledge, never copied title, artist, artwork, portal or release metadata.
- Radio allowlists, controls and schedules remain separate operational overlays keyed by stable song ID. A Song Bible radio-play history entry does not approve a song for Radio playback.

## Human interface

Implemented interface: [Song Bible A-Z index](../song-bible/index.html). Record structure: [record schema](../song-bible/record.schema.json). Agent procedure: [Song Bible README](../song-bible/README.md).

- The table of contents is generated directly from the current master JSON and sorted A to Z by exact song title.
- Search is by song title. Catalogue IDs are internal join keys and must not be required from the operator or displayed as the primary way to find a song.
- Every displayed title, artwork image and catalogue fact comes from the current master JSON record.
- Every master-catalogue song appears in the Song Bible interface, even when it has no research yet. The interface renders an empty, clearly labelled placeholder automatically. No one must create 124 empty files or maintain a second index.
- When a song is added to the master JSON, it appears in the A-Z index automatically. No separate Song Bible catalogue-entry step is permitted.
- The selected song's title and artwork remain sourced from the master JSON while its knowledge sections load by stable ID.

## Knowledge storage

Store only additive research in per-song records under `bible/song-bible/records/<stable-song-id>.json`. A missing record means "not collected yet"; the interface supplies the empty placeholder. Do not create a duplicate title/artwork catalogue.

Each record may contain:

- `songId`: exact stable ID from the master catalogue.
- `lyrics`: text, collection status, source/provenance, collection date, verification status and verification note.
- `story`: artist-supplied meaning, inspiration, background and confirmed context.
- `recording`: versions, collaborators, production and recording facts, each with provenance.
- `radioPlays`: station, programme, city, country, play date, source/evidence and verification status.
- `touring`: city, country, venue, event date, source/evidence and verification status.
- `charts`: chart name, territory, position, chart date, source/evidence and verification status.
- `pressAndMedia`: publication, interview, review, coverage date, source/evidence and verification status.
- `discovery`: themes, moods, genres, keywords and editorial angles, with a clear distinction between artist-confirmed facts and agent suggestions.
- `updatedAt` and a concise change note for auditability.

The schema is defined separately and validated before records are accepted. It must not permit duplicate catalogue fields such as title, artist, artwork URL, release date or catalogue total.

## Evidence and agent rules

- Agents may collect and organize lyrics and public research, but every external factual claim must carry its source URL or a traceable evidence reference.
- Lyrics must record where they came from and whether they were supplied by the artist, collected from an artist-controlled source, or scraped from another source. Do not mark lyrics verified merely because text was found online.
- Use explicit states such as `not_collected`, `collected_unverified`, `verified` and `disputed`. Missing evidence must never be presented as confirmation.
- Radio spins, touring dates, chart positions, awards and press coverage require dated evidence. Never invent a station, city, venue, chart, position or play date.
- Agent suggestions about meaning, themes or SEO may be stored as suggestions, but must not be presented as artist-confirmed biography or fact.
- Preserve previous evidence and history when correcting a record. Do not silently overwrite or discard a disputed claim.

## Completeness and regression gates

1. Every song in the master JSON appears exactly once in the generated A-Z index.
2. The index order is derived from exact titles, not a manually maintained list.
3. Every knowledge record's `songId` exists in the master JSON.
4. No knowledge record duplicates title, artist, artwork, release date or other master-catalogue fields.
5. A missing knowledge record renders the standard empty sections and does not block the song from the index.
6. New master-catalogue records appear without manual index or placeholder edits.
7. Orphan knowledge records are reported for review and are never automatically deleted.
8. Knowledge events do not change catalogue classification, Radio allowlists, playback approval or scheduling.

## Non-negotiable workflow

**Add the song once to the master JSON. Add research only to that song's knowledge record. Let the interface join them.**

No parallel song list. No copied artwork. No hand-maintained A-Z contents. No guessed facts. No automatic Radio approval.
