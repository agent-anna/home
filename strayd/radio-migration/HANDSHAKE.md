# DVS Radio 2/10 — migration handshake and sign-off

**No domain cutover and no source deletion until every required check is complete.**

## A. Package integrity

- [ ] Target repository is `agent-anna/radio` (or the owner-approved equivalent).
- [ ] Target contains the exact manifest files; no unrelated Social, catalogue or studio files were copied.
- [ ] The four Radio management pages are present: `radio-admin.html`, `radio-admin-advanced.html`, `radio-schedule-admin.html` and `radio-review.html`.
- [ ] Public player is at root as `index.html`.
- [ ] All four sponsor images load from `assets/ads/`.
- [ ] `radio-controls.json`, `radio-allowlist.json`, `radio-schedule.json` and `radio-youtube-intake.json` are present.
- [ ] Master catalogue is fetched from the existing `agent-anna/home` URL, not a duplicate.
- [ ] 1/10 campaign dispatch is fetched from the existing `agent-anna/home` URL, not a duplicate.
- [ ] Shared voice catalogue is fetched from the existing Social URL, not a duplicate.
- [ ] No source files in `agent-anna/home` were deleted or moved.

## B. Startup and accessibility

- [ ] JavaScript syntax check passes on the target `index.html`.
- [ ] All five required startup data inputs return successfully.
- [ ] The Single of the Day artwork and title load.
- [ ] Full Screen control works.
- [ ] TUNE IN control works.
- [ ] Country selector and rotary dial work with keyboard and touch.
- [ ] Pre-selection receiver static is audible and comfortably present.
- [ ] Country-selection tuning sound is clearly quieter than the receiver static and is not startling or advertisement-loud.
- [ ] Master music/presenter volume remains independent of the dial sound effects.

## C. TTS — real-device tests required

- [ ] Desktop Edge: presenter intro is audible.
- [ ] Android Chrome: presenter intro is audible after tapping TUNE IN.
- [ ] Android Edge: presenter intro is audible after tapping TUNE IN.
- [ ] iPhone Safari: presenter intro is audible after tapping TUNE IN.
- [ ] iPad Safari, if available: presenter intro is audible after tapping TUNE IN.
- [ ] A country with a supported local voice selects a suitable installed voice.
- [ ] If the device voice list is initially empty, the browser default voice still speaks.
- [ ] Voice completion returns to music without stalling or skipping the broadcast.

A syntax check is not a mobile playback test. Mark each device only after listening to the actual presenter intro.

## D. Broadcast sequence — preserve the agreed 2/10 plan

- [ ] Single of the Day presenter intro and artwork appear first.
- [ ] Supporting songs 1, 2 and 3 play.
- [ ] The middle break triggers only after the third supporting song (`supportCount === 3`).
- [ ] Middle break recaps the previous three songs, includes the TikTok spotlight, announces the next song and asks listeners to stay for the Single of the Day.
- [ ] Supporting songs 4, 5 and 6 play.
- [ ] One platform promo plays after the six supporting songs.
- [ ] TikTok is excluded from the end-of-cycle promo rotation because it already has the middle-break spotlight.
- [ ] Radio returns to the Single of the Day and repeats the agreed cycle.
- [ ] Empty supporting plan uses the existing shuffled, no-repeat fallback.
- [ ] Manual date selection and the Asia/Bangkok daily changeover remain intact.
- [ ] No campaign or schedule values were changed just to make the test pass.

## E. Upstream handshake

- [ ] A fresh 1/10 dispatch update is visible to Radio without copying the dispatch file.
- [ ] A new approved catalogue release is visible through the master catalogue feed.
- [ ] Radio still rejects tracks that are not approved/enabled by the allowlist and controls.
- [ ] The daily schedule is read from the Radio schedule file.
- [ ] Radio admin controls read and download the target repository's `radio-controls.json`.
- [ ] Schedule manager reads and downloads the target repository's `radio-schedule.json`.
- [ ] Backstage review reads the target repository's intake and publishes the allowlist/intake files to the target repository.
- [ ] Missing optional YouTube intake does not prevent startup.

## F. Domain cutover — final gate

- [ ] All sections A–E are complete.
- [ ] New repository is serving correctly over HTTPS at its GitHub Pages URL.
- [ ] Target custom domain configuration is ready.
- [ ] Martin explicitly approves the cutover.
- [ ] Only then transfer `radio.strayd.com` by changing the CNAME/Pages assignment.
- [ ] Confirm `https://radio.strayd.com/` serves the new repository.
- [ ] Keep the old `agent-anna/home/strayd/radio.html` and data files as rollback copies.

## Sign-off

**Technical preparation**

- Prepared by: ChatGPT
- Source repository: `agent-anna/home`
- Target repository: `agent-anna/radio`
- Manifest version: 1
- Preparation status: [ ] Ready for target repository creation

**Real-device and broadcast acceptance**

- Desktop playback verified: [ ] Yes  [ ] No
- Android TTS verified: [ ] Yes  [ ] No
- iOS TTS verified: [ ] Yes  [ ] No
- Broadcast sequence verified: [ ] Yes  [ ] No
- Upstream 1/10 handshake verified: [ ] Yes  [ ] No

**Owner approval**

- Martin's approval to cut over domain: [ ] Approved  [ ] Not approved
- Approved date/time:
- Notes:

**Final status:** [ ] NOT SIGNED OFF — keep the existing live radio in place.
