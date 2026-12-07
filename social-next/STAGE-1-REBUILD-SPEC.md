# Stage 1 - STRAYD Social Maker Rebuild Specification

Status: isolated implementation in progress; production Social Maker and Radio remain unchanged.
Branch: `stage1-social-rebuild`
Production baseline: frozen. Stage 2 Radio is out of scope.

## Implementation snapshot - 7 December 2026

Built on the isolated branch:
- Catalogue, Bible/manifest source loading, offline starter drafts and local per-song saves.
- Seven editable platform assets with their laws and limits read from the Social Bible.
- Separate DJ intro and press-release editors.
- Groq campaign dispatch and result retrieval pinned to `stage1-social-rebuild`.
- Targeted originality repair: only the later/failed member of a repeated pair is rewritten, then all seven assets are checked again.
- Platform-length repair: complete draft text is preserved for validation; over-limit assets are rewritten by AI instead of hard-cut. YouTube title identity is preserved or the workflow fails visibly.
- Searchable international Microsoft Neural voice catalogue and one global voice selection.
- Global delivery styles (natural, warm, bright, late-night) passed to the actual Edge TTS rate/pitch settings.
- Per-platform preview and MP3 actions, separate DJ/press MP3 actions, and a campaign batch ZIP action.
- Spoken asset text, selected voice and delivery preference included in local campaign saving/export.
- No publishing action. AI and audio jobs require a GitHub token entered in the browser session; the token is not written to local storage.

Verified:
- GitHub Actions foundation checks pass (10/10 tests on the latest completed run at the time of this update).
- JavaScript and service-worker syntax are checked in CI.
- Tests assert branch-pinned AI/audio calls, branch-safe Groq workflow writes, separate DJ/press controls, global voice/style handling, selective repair, quality-preserving length handling, and no platform publishing endpoints.
- CI parses both the Neural TTS and Groq workflow YAML and parses their embedded Python scripts.
- The Groq workflow's two output/usage push steps now target the triggering branch rather than hard-coded `main`.

Not yet verified:
- No live Groq generation or real MP3 job has been run from the new page in this session; that requires the user's GitHub token and a real Actions run.
- No full browser, mobile, keyboard-only or screen-reader test has been completed.
- A4 press layout preview/fit measurement and HTML publication export are not yet in this rebuild.
- Selective originality repair and quality-preserving length repair are implemented in the branch workflow and statically parsed by CI, but have not yet been exercised in a live Groq generation.
- Speech preview uses a generated Neural MP3 and therefore requires an online Actions run; it is not an offline instant browser-speech preview.

## 1. Purpose

Build a clean, self-contained Stage 1 Social Maker for one selected STRAYD catalogue song. It creates the complete editable campaign and its approved spoken/audio assets. It is not a caption generator and it does not publish automatically.

The new build is isolated from the existing Social Maker. The existing page and workflow remain untouched as reference material until the replacement is verified.

## 2. Authority and source of truth

Use the existing canonical sources, not copied or retyped versions:

- `strayd/core-catalog.json` - song identity, catalogue metadata and artwork references.
- `strayd/campaign-manifest.json` - the one source map for required campaign references.
- `bible/MASTER-BIBLE.md` - shared identity and 19 operating laws.
- `social/SOCIAL-BIBLE.md` - campaign sequence, psychology, platform laws, originality, rights and approval.
- `bible/VOICE-AND-BROADCAST-STANDARD.md` - presenter and spoken delivery.
- `bible/standards/PRESS-RELEASE-STANDARD.md` - publication release.
- `bible/references/ARTIST-AND-RADIO-PROFILE.md` - verified biography and radio facts.
- `bible/references/STRAYD-LINKS-AND-RIGHTS.md` - canonical destinations, ownership and permissions.
- Approved Radio catalogue/allowlist records only where official video metadata is needed.

No second song catalogue, platform rulebook, link directory or competing set of laws may be created in application code. Platform limits and objectives must be sourced from the Bible/configuration authority, not independently hardcoded in multiple places.

## 3. Stage 1 outputs

For the selected song, the campaign must produce separate editable assets:

1. DJ / Veg Anna intro - a standalone presenter introduction.
2. Press release - separate editorial generation, not assembled from social captions.
3. X post.
4. TikTok post.
5. Instagram feed post.
6. Facebook post.
7. Instagram Reels caption / spoken hook, with production directions kept separate.
8. YouTube Shorts copy.
9. YouTube Video title and description.

The seven social platforms remain seven distinct editorial outputs. DJ intro and press release are separate campaign assets, not extra social platforms.

## 4. Main user workflow

1. Load the master catalogue and artwork.
2. Select Today's Single or manually select a catalogue song.
3. Show the selected song identity and source metadata clearly.
4. Set the campaign objective, audience, theme/angle and optional confirmed song facts.
5. Show usable local starter copy immediately, without requiring internet or Groq.
6. Allow AI generation to improve/replace the starter copy when the service is available.
7. Present every asset in its own clearly labelled editable field and preview.
8. Run validation and show exactly which item needs attention.
9. Let the operator edit, reset or regenerate the relevant item.
10. Select one global neural voice for the whole campaign.
11. Preview speech, stop speech, save individual MP3s and download all approved campaign MP3s together.
12. Export the complete editable campaign payload and individual text/press assets.
13. Keep approval manual. Never publish automatically.

An AI failure must never erase the local starter copy or operator edits.

## 5. Platform psychology and editorial law

Every platform must receive its own objective and its full platform law in the AI request.

- TikTok: pattern interrupt, curiosity, replay.
- Instagram: identity, aesthetics, saves and meaningful shares.
- X: sharp idea, tension and replies.
- Facebook: belonging, memory and conversation.
- Instagram Reels: visual-first three-beat micro-story, first-frame retention and loop.
- YouTube Shorts: fast searchable discovery and payoff.
- YouTube Video: context, trust and durable search depth.

All posts share the Veg Anna presenter personality without becoming the same voice pattern or repeating the show name mechanically.

The campaign should move through the useful psychological sequence: interrupt, intrigue, identification, participation, discovery, return and optional support. Each post has one primary job and one primary next action.

## 6. Originality and quality gate

The validator must check the complete enabled campaign as a group:

- Different opening hooks, central angles, information order, rhythm and audience action.
- No repeated openings, generic shared fallback captions or repeated calls to action.
- Compare editorial text after removing shared factual anchors such as exact song title, artist name, verified URLs and necessary campaign identifiers.
- Check spelling, grammar, punctuation, normal word spacing and exact catalogue title/artist identity.
- Check factual accuracy and approved links.
- Check character, hashtag and title ceilings from the authoritative source.
- Recheck after any length repair.

If one platform fails, repair or regenerate only that platform using the other approved posts as material it must not copy. Revalidate the complete set afterwards. Do not reject a good campaign wholesale because one platform needs repair. If the item cannot be repaired truthfully, mark that item clearly as not ready.

Never silently return generic copy or mark a campaign unique simply because the strings differ.

## 7. Length handling

Respect the authoritative platform maximums and native format. Never blindly cut a finished post in a way that destroys its hook, payoff, context, link or call to action.

Prefer editorial rewriting to fit. If a post cannot fit safely, report the exact item and issue rather than silently truncating it.

Historical workflow prompts contained extra target-length ranges that were later removed when the project returned to Bible-led writing. Those ranges are not treated as canonical law and must not be restored automatically. Any future target-length guidance belongs in the Social Bible, after deliberate editorial review, not as hidden prompt constants.

## 8. DJ intro

The DJ intro is a required visible and editable asset.

It must have its own:
- labelled editor and readable preview;
- Copy and Save TXT actions;
- Read / Stop actions using the one global selected voice;
- individual MP3 action;
- inclusion in the campaign-wide MP3 batch;
- inclusion in the campaign export.

Do not replace a real DJ intro with an automatically prepended generic phrase to every social post. Do not duplicate the intro when reading the press release or social assets.

## 9. Press release

- Generate the press release separately from the social platform JSON.
- Use the current campaign publication date in its publication block.
- Treat original catalogue release dates as metadata, not automatic story material.
- Never imply a new release, premiere, debut, exclusive, chart result, endorsement or event unless verified.
- Use only verified song, artist and radio facts.
- Preserve the press standard's editorial structure, headline/deck hierarchy, useful story depth and ownership footer.
- Include approved destinations only in their intended CTA section.
- Provide editable text, publication preview, measured A4 fit, TXT/HTML export, MP3 and archive save.
- Keep the A4 fit result honest; do not alter story quality just to satisfy a page measurement.

## 10. Voice and audio

- One selected global neural voice applies to the complete campaign.
- Keep the international voice catalogue searchable and filterable by language/accent and voice gender.
- Keep voice preview immediate and stoppable.
- The presentation selector must actually affect generated speech; it cannot be a decorative control.
- Strip URLs, hashtags, copyright metadata and visual-only directions from speech where required by the Voice Standard.
- Correct spoken pronunciation of Veg Anna and STRAYD according to the Voice Standard.
- Generate real MP3 files, not a claim that browser speech has created an MP3.
- Individual MP3s and one batch ZIP must use the same selected voice.
- The batch includes DJ intro, press release and all enabled platform assets intended for speech.
- Audio generation must not create a second Radio player, duplicate audio library or change Stage 2 Radio.

## 11. Offline and failure behaviour

- Local starter copy must be present and usable without Groq or network access.
- The offline text must be accurate, specific to the selected song's known metadata and clearly editable.
- Never label usable starter text as unusable, blocked or waiting for AI.
- If catalogue, Bible or links cannot load, show a clear status and retain any already-loaded/local draft data.
- If AI generation fails, retain the starter text and all operator edits.
- If TTS or MP3 generation fails, report the actual audio failure without erasing the text campaign.
- Never blame a missing API key unless the log proves that is the cause.

## 12. Accessible interface requirements

- Keyboard-operable controls and logical reading order.
- Explicit labels for every input, button and asset.
- Semantic headings and live status announcements.
- High-contrast STRAYD black / hot-pink / white visual identity.
- Large, readable text and controls; no tiny status-only instructions.
- No hidden required steps, ambiguous icons or instructions that require visual inspection of source code.
- Clear distinction between generated, edited, validated, ready and exported states.
- Responsive on desktop and mobile.

## 13. Rights, approval and separation from Radio

- Drafts only. No automatic publishing.
- No claim that music is free to use or royalty-free.
- No grant of commercial, advertising, redistribution or AI-training rights.
- Use the exact approved rights wording and canonical destinations.
- Manual Social campaigns must not change the official Radio schedule.
- Stage 1 owns campaign writing, editorial approval, press assets and the agreed campaign MP3 outputs.
- Stage 2 Radio later adapts approved campaign ideas into dialogue. It must not read seven posts verbatim or rebuild Social Maker's editorial system.
- Do not modify Stage 2 Radio, its player, schedule, broadcast sequence or audio architecture in this rebuild.

## 14. Acceptance tests - all required before Stage 1 is called complete

1. Catalogue loads and song selection is correct.
2. Local starter campaign appears and remains usable offline.
3. Groq success replaces only generated fields and preserves edits where intended.
4. Groq failure preserves the complete usable starter campaign.
5. All seven platform assets are present and follow their distinct Bible laws.
6. Each platform objective and full platform law reach the AI.
7. DJ intro is present, editable, readable, exportable and included in MP3 batch.
8. Press release is separate, fact-safe, dated correctly and meets the press standard.
9. No irrelevant original release date is inserted into the press story.
10. Originality repair targets only failed platform items and then revalidates all items.
11. Character, hashtag and YouTube title limits are checked without destructive blind trimming.
12. One global voice is used consistently across preview, individual MP3 and batch MP3.
13. Presentation choice changes the generated delivery.
14. Batch ZIP contains every intended asset, including DJ intro.
15. Export includes the complete campaign, source references, approval state and asset text.
16. Manual campaign cannot alter the official Radio schedule.
17. No publishing action occurs automatically.
18. Mobile layout, keyboard use and screen-reader labels are checked.
19. Every feature is verified by an observable result or a captured workflow log; a visible control alone is not proof.
20. Existing Stage 2 Radio remains unchanged.

## 15. Build isolation and release rule

Build the replacement under a new isolated Stage 1 path and its own test workflow. Do not edit the production Social Maker page or the existing campaign workflow while building it.

The replacement is not linked as the live Social Maker until the acceptance tests pass. Only then may the production entry point be switched deliberately. Keep the old implementation available as a frozen reference until the replacement is accepted.

## 16. Current confirmed gaps to address

- Resolved in the rebuild: the new UI renders and saves the separate DJ intro and includes it in the campaign MP3 batch.
- Resolved in the rebuild branch: the platform-specific `objective` field is now passed with each platform brief.
- Still open: the inherited originality gate rejects the entire campaign when one platform fails; the Bible requires repair/regeneration of only the failed platform(s).
- Still open: inherited character handling uses trimming in some paths rather than quality-preserving editorial repair.
- Resolved in the rebuild branch: a global delivery selector is passed as Edge TTS rate and pitch values to both individual and batch MP3 jobs; live audio output still needs an actual Actions test.

These are confirmed implementation gaps from source inspection, not claims about a particular generated campaign's quality.
