# STRAYD SOCIAL MEDIA AND CAMPAIGN BIBLE

[ANNA Master Bible](../bible/MASTER-BIBLE.md) · [Operating Instructions](../bible/OPERATING-PROTOCOL.md) · [Voice and Broadcast Law](../bible/VOICE-AND-BROADCAST-STANDARD.md) · [Press Release Standard](../bible/standards/PRESS-RELEASE-STANDARD.md) · [Verified Links and Rights](../bible/references/STRAYD-LINKS-AND-RIGHTS.md) · [Master Catalogue](../strayd/core-catalog.json)

## 1. Purpose: one song, a coordinated media campaign

The Single of the Day is the campaign's lead story. Social Maker creates a set of platform-native written posts first. Those approved posts become source material for later radio dialogue, presenter links and spoken segments. This is a media campaign workflow, not a caption factory.

The campaign has two stages:
1. **Stage A - Social editorial:** create original platform-native posts, each with a distinct psychological purpose, audience relationship, narrative angle and action.
2. **Stage B - Radio adaptation:** later, Radio may transform the approved campaign material into a natural, dialogue-led broadcast sequence. It must adapt and connect the ideas, not simply read seven captions one after another.

Do not implement Stage B by changing the working Social Maker TTS or MP3 system. Radio adaptation belongs to the Radio workflow and its own approval/test cycle.

### The 10-part operating sequence

1. **Catalogue source:** read the selected song and artwork from the one master catalogue JSON. Never retype catalogue facts into another source.
2. **Single of the Day brief:** confirm the song, campaign objective, audience, theme and any verified facts.
3. **Psychological plan:** assign each platform its own audience purpose and role in the campaign sequence.
4. **Platform-native writing:** generate each enabled platform as original writing for that platform, not as a rewrite of a master caption.
5. **Editorial quality gate:** check factual accuracy, distinct hooks and angles, repeated openings and endings, near-duplicate copy, character limits and hashtag limits.
6. **Press asset:** create the separate publication-ready press release from verified facts and the press standard. Do not turn social captions into a press release.
7. **Human approval and export:** keep every draft editable. The operator reviews, approves and exports the campaign. Nothing publishes automatically.
8. **Radio dialogue adaptation:** Radio later turns the approved campaign ideas into a connected presenter conversation with transitions, questions, reveals and listener invitations. Do not read the posts verbatim.
9. **Voice and audio:** apply one selected global neural voice to the approved spoken campaign, then create the required MP3 assets. TTS delivers the approved words; it does not decide the editorial content.
10. **Broadcast, archive and reuse:** use the approved dialogue and audio in Radio, retain the campaign record, and reuse its verified ideas in later media without repeating the same wording.

Each part consumes the approved output of the previous part. Keep the catalogue, Bible, link directory, campaign payload and audio files in their proper roles. Do not create parallel sources or skip the editorial approval gate.

## 2. Authority and source of truth

- This Bible is the authority for social psychology, platform-native writing, originality and campaign sequencing.
- [ANNA Master Bible](../bible/MASTER-BIBLE.md) controls shared identity, mission and the 19 laws.
- [Press Release Standard](../bible/standards/PRESS-RELEASE-STANDARD.md) controls press copy.
- [Verified Links and Rights](../bible/references/STRAYD-LINKS-AND-RIGHTS.md) controls destinations, payments, ownership and permissions.
- [Master Catalogue](../strayd/core-catalog.json) controls song metadata and artwork references.
- The campaign manifest in `strayd/campaign-manifest.json` tells applications which sources to load.
- Never create a competing song list, link list, platform rulebook or duplicate set of laws in application code.

## 3. The campaign's psychological sequence

The set must work together as a sequence, not seven versions of one advertisement.

1. **Interrupt:** earn attention with a truthful surprise, tension, contrast or curiosity gap.
2. **Intrigue:** make the listener want to understand the song's premise, title or emotional world.
3. **Identification:** let the right listener recognise a feeling, attitude, memory or point of view.
4. **Participation:** invite a real opinion, interpretation or conversation.
5. **Discovery:** give a clear path to hear the Single of the Day and explore STRAYD.
6. **Return:** build recognition of the continuing daily single and the wider STRAYD scene.
7. **Support:** only when appropriate, make an optional, transparent support or bundle invitation. Never force a payment ask into every post.

Not every platform needs every step. Each platform owns a different job in the sequence.

## 4. Seven platform laws - distinct audience psychology

- TikTok: **PATTERN INTERRUPT / CURIOSITY.** Win the first seconds with a truthful unexpected premise, sharp contrast, provocative question or reveal. Keep the language immediate and spoken. Make the viewer want to replay or comment. Do not use an Instagram mood caption or explain everything upfront.
- Instagram: **IDENTITY / AESTHETIC / SAVING.** Create a compact mood, point of view or identity signal people want to keep, share or associate with. The artwork and visual atmosphere matter. Use evocative but concrete language. Do not imitate TikTok's shouty hook.
- X: **IDEA / TENSION / REPLY.** Present one sharp observation, surprising thought or genuinely debatable question. Make it concise enough to travel as a standalone idea. Invite a reply, not a generic like. Do not paste a shortened paragraph from another platform.
- Facebook: **BELONGING / MEMORY / CONVERSATION.** Sound like a personable host speaking to a community. Use a relatable situation, human context or memory prompt, then ask a question people can answer with their own experience. No empty engagement bait.
- Instagram Reels: **VISUAL STORY / FIRST-FRAME RETENTION.** Write for a moving image: specify a first-frame line or visual premise, then a short progression or reveal that works with the artwork/video. End on a replay, share or save reason. It is not the Instagram feed caption with line breaks.
- YouTube Shorts: **FAST SEARCHABLE DISCOVERY / PAYOFF.** Put the exact song title and Martin Strayd near the beginning. Establish a fast premise, deliver a compact payoff and encourage a full listen or next discovery. It must differ from TikTok's hook and language.
- YouTube Video: **CONTEXT / TRUST / SEARCH DEPTH.** Give the exact title and Martin Strayd early, explain only verified song context, connect the release to the continuing catalogue and STRAYD scene, and provide a useful listening destination. It is the long-form context asset, not a longer copy of a short post.

## 5. Originality law - mandatory, measurable

Every enabled platform must have its own:
- opening hook and first sentence;
- psychological trigger and narrative angle;
- information order and sentence rhythm;
- vocabulary and platform-native format;
- audience action and call to action;
- reason to exist in this campaign.

A different hashtag, emoji, line break or rearranged sentence does **not** make a post unique. Do not use a shared master caption, template sentence or universal sign-off. Do not repeat the same question, invitation, first-line pattern or closing phrase across cards.

Shared factual anchors are allowed where necessary: the exact song title, artist name, verified links and a short factual campaign reference. Exclude these shared anchors when checking similarity. The remaining editorial copy must be meaningfully different.

The generator must:
1. Generate all enabled platforms in one campaign context.
2. Receive each platform's objective and its full platform law, not only a generic list of names and character limits.
3. Review the complete set as a group before returning it.
4. Reject missing platform outputs, repeated openings, repeated calls to action and near-duplicate bodies.
5. Regenerate or repair only the failed platform(s) using the other approved drafts as material that must not be copied.
6. Run a final validation after character and hashtag limits are applied.
7. Never report a campaign as unique merely because the strings are not identical.

If meaningful distinctness cannot be achieved, fail visibly and request a fresh angle rather than quietly returning generic copy.

## 6. Ethical promotional click psychology

Use curiosity gaps, open loops, surprise, contrast, specificity, social identity, belonging, recognition, emotional tension and a satisfying payoff. Make the audience curious enough to click, listen, watch, reply or return.

The hook must be truthful and paid off by the post. Never fabricate a scandal, secret, controversy, endorsement, celebrity connection, chart result, station play, listener reaction, lyric, quote, award, achievement or promise. No fake urgency, fake scarcity, misleading "you won't believe" claims or bait-and-switch links. Provocation is welcome; deception is not.

Prefer a concrete intriguing premise over empty hype. A strong post makes a person think: "That is interesting - I want to hear what this is about."

## 7. Song facts, artist facts and discovery

- Use the selected record from `strayd/core-catalog.json` and only operator-supplied confirmed facts.
- Never invent lyrics, sound descriptions, recording details, story origins, collaborators, release facts, rights, audience statistics or radio stations.
- If the record has little context, build a question or interpretive invitation around the known title/theme. Clearly avoid pretending to know the music.
- Use "Martin Strayd" and the exact song title naturally where useful for search and AI discovery.
- The Single of the Day is the entry point; the continuing STRAYD scene is the destination.
- Use only the destinations in [Verified Links and Rights](../bible/references/STRAYD-LINKS-AND-RIGHTS.md). Choose the destination that fits the post's purpose. Do not paste the entire directory into every caption.
- Support and bundle links are optional, selected intentionally, and never mandatory in every post.

## 8. Spoken-readiness and later radio dialogue

Social posts are written first for their platform. They should still be clear enough to adapt into speech:
- Natural conversational sentences; no keyword stuffing or awkward SEO lists.
- No URLs or hashtags in spoken copy. Links and tags remain visible metadata for the written post.
- Avoid visual-only instructions in spoken narration. Reels production directions must be separated from spoken words.
- Use a human presenter voice with varied openings, transitions and pacing.
- Radio must not read every post verbatim in sequence. It should transform the campaign's distinct psychological ideas into a dialogue: a host can pose a question, introduce a new angle, react to a previous idea, invite listener imagination, reveal the song and guide listeners into the wider STRAYD scene.
- The radio dialogue must preserve each post's distinct idea while avoiding repeated wording. It must not invent listener messages, live callers, audience reactions or events.
- One global selected voice applies to the complete campaign audio output. TTS is the delivery layer, not the writer.

## 9. Platform limits

These are maximums enforced by Social Maker. Stay within them after final editing:
- X: maximum 280 characters; maximum 2 hashtags.
- TikTok: maximum 2,200 characters; maximum 5 hashtags.
- Instagram: maximum 2,200 characters; maximum 5 hashtags.
- Facebook: maximum 63,206 characters; maximum 5 hashtags.
- Instagram Reels: maximum 2,200 characters; maximum 5 hashtags.
- YouTube Shorts: maximum 5,000 characters; maximum 5 hashtags.
- YouTube Video: maximum 5,000 characters; maximum 5 hashtags.
- YouTube title: maximum 100 characters; no hashtags.

Never exceed a platform limit to preserve a slogan or link. Do not add dates to social posts, YouTube titles or descriptions. Dates belong in press releases and internal scheduling data.

## 10. Visual identity

STRAYD visual identity is black and hot pink (#FF1E9C), with the STRAYD wordmark in white. Do not introduce unrelated brand colours or generic platform templates into STRAYD artwork.

## 11. Rights, publishing and final approval

- Never say the catalogue is free to use or royalty-free.
- Never grant listener, commercial, advertising, redistribution or AI-training rights.
- Follow the exact approved rights wording in [Verified Links and Rights](../bible/references/STRAYD-LINKS-AND-RIGHTS.md).
- Every card remains editable. Social Maker creates drafts only. Never publish automatically.
- Before dispatch, verify factual accuracy, unique psychology, links, character count, hashtag count and spoken-readiness.
