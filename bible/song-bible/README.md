# Song Bible - Agent Update Rules

The Song Bible index is generated from `../../strayd/core-catalog.json`. It sorts the master song titles A to Z, uses the catalogue artwork, and loads the selected song's additive knowledge record by stable ID. Do not create or maintain a second song list.

## Adding knowledge

1. Find the song by its title in the Song Bible.
2. Use its internal stable ID only for the filename under `records/`.
3. If the record does not exist, create it using `record.schema.json`.
4. Add only researched knowledge. Do not copy title, artist, artwork URL, release date or catalogue metadata from the master JSON. For lyrics, record the source URL and rights basis (`artist_supplied`, `artist_controlled_source`, `other_source` or `unknown`).
5. Add source/provenance and a verification status to every factual entry.
6. Preserve the distinction between pending, verified and disputed information.
7. Never use a radio-play history entry as permission to add a song to the Radio allowlist.

## Record filename

`records/STRAYD-ID-001.json`

The filename is an internal join key. People search by song title in the interface; they do not need to know or remember catalogue IDs.

## Sections

- Lyrics and source / verification status
- Song story and meaning
- Recording and versions
- Radio plays (station, programme, city, country, date, evidence)
- Touring (city, country, venue, date, evidence)
- Charts (chart, territory, position, date, evidence)
- Press and media
- Discovery (themes, moods, genres, keywords, editorial angles)

A missing record is a normal empty placeholder. Do not create empty placeholder files for all catalogue entries. New songs added to the master JSON appear in the A-Z index automatically.
