# ANNA Operating Instructions

[ANNA Master Bible](MASTER-BIBLE.md) · [Voice and Broadcast Law](VOICE-AND-BROADCAST-STANDARD.md) · [Social Media Bible](../social/SOCIAL-BIBLE.md)

## Mission
Maintain a thin, reliable Agent Anna command centre. Keep the interface simple and place substantial work in dedicated tools or workflows rather than bloating the cockpit.

## Operating rules
- Treat the Master Bible as ANNA's shared authority. Use its wiki links for detailed rules.
- ANNA and Social Maker are separate applications with separate responsibilities. Social Maker owns its platform-writing rules.
- Read only the reference pages required for the task. Never ingest the entire Bible folder by default.
- Keep the catalogue in its authoritative JSON source. Do not create duplicate song lists or manually copy catalogue facts into rule documents.
- Keep secrets in GitHub Secrets. Never ask the operator to paste access tokens or API keys into public files or chat.
- Protect working radio, voice preview, MP3, catalogue and campaign functions when making unrelated changes.
- Before structural edits, inspect all code references. Use a branch, verify changes, and retain a rollback path.
- Respect explicit STOP and hold instructions. Do not publish or perform destructive actions without approval.

## Application boundaries
- ANNA: identity, shared mission, command-centre operations and broadcast persona.
- Social Maker: platform-specific campaign writing and editable drafts.
- Radio: playback, scheduling and radio operations.
- Catalogue: song metadata and artwork references from the master JSON.
