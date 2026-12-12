# STRAYD / ANNA System Map

_Generated: 2026-12-05 10:58 UTC. This is an orientation map, not a policy or source of authority._

## Governing documents

- [ANNA Bible index](../INDEX.md) - the only entry point
- [ANNA Master Bible](../MASTER-BIBLE.md) - shared identity, mission and laws
- [Operating Protocol](../OPERATING-PROTOCOL.md) - responsibilities, approvals and change protection
- [Voice and Broadcast Standard](../VOICE-AND-BROADCAST-STANDARD.md) - spoken delivery and radio adaptation
- [Press Release Standard](../standards/PRESS-RELEASE-STANDARD.md) - press editorial requirements
- [Song Bible Standard](../SONG-BIBLE-STANDARD.md) - per-song sourced history and editorial records
- [STRAYD Links and Rights](../references/STRAYD-LINKS-AND-RIGHTS.md) - canonical destinations and permissions

## Social campaign flow

`strayd/core-catalog.json`
  -> selected song ID and structured facts
  -> `song-bible/{songId}.md` (one page; sourced song history, achievements, dated statistics and use cases)
  -> `strayd/campaign-manifest.json`
  -> `social/SOCIAL-BIBLE.md` + press standard + links and rights
  -> Social Maker campaign drafts
  -> human review and approval
  -> approved campaign material for later Radio dialogue adaptation

## Application boundaries

- **ANNA dashboard:** shared identity, command-centre operation and assistant interface.
- **Social Maker:** platform-native campaign drafts, editorial checks and export. It uses the campaign manifest; it does not load the whole Bible.
- **Radio:** radio playback, scheduling and broadcast operation. Social captions are source ideas, not scripts to read verbatim.
- **Catalogue:** `strayd/core-catalog.json` is the only authoritative song list and structured song metadata/artwork source.
- **Song Bible:** `song-bible/{songId}.md` stores song-specific evidence and editorial context; it is not a second catalogue. Social Maker loads only the selected song's page.
- **Voice and audio:** the existing voice preview, TTS and MP3 systems remain separate implementation layers. Editorial-document changes must not modify them.

## Technical automation

- `.github/workflows/dahl-dispatch.yml` reads the campaign manifest and its listed editorial sources.
- `.github/workflows/book-tree-sync.yml` regenerates this map when Bible or Social documentation changes.
- Other workflows retain their own operational scope; this map does not redefine their behaviour.

## Change rule

Change shared facts once in their canonical source. Update references when a document moves. Keep generated documentation out of the governing rules. Preserve working application, radio, catalogue, voice and MP3 behaviour when changing editorial structure.
