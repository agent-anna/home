import test from 'node:test';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const load = async (name) => JSON.parse(await readFile(resolve(root, name), 'utf8'));
const [core, legacy, allowlist, controls, review, testPool, intake] = await Promise.all([
  load('core-catalog.json'),
  load('songs-db.json'),
  load('radio-allowlist.json'),
  load('radio-controls.json'),
  load('radio-selection-review.json'),
  load('radio-test-pool.json'),
  load('radio-youtube-intake.json')
]);

const uniqueMap = (rows, label) => {
  const map = new Map();
  for (const row of rows) {
    assert.ok(row.id, label + ' record missing stable id');
    assert.ok(!map.has(row.id), label + ' duplicate id: ' + row.id);
    map.set(row.id, row);
  }
  return map;
};
const coreById = uniqueMap(core.songs, 'core');
const legacyById = uniqueMap(legacy.songs, 'legacy');
const datePart = (value) => value == null || value === '' ? null : String(value).slice(0, 10);
const socialHtml = await readFile(resolve(root, '../social/index.html'), 'utf8');
const viewerHtml = await readFile(resolve(root, 'viewer.html'), 'utf8');
const liveRadioHtml = await readFile(resolve(root, 'radio.html'), 'utf8');

test('catalogue viewer reads the master JSON instead of embedding a duplicate song list', () => {
  assert.match(viewerHtml, /fetch\('\.\/core-catalog\.json'/);
  assert.doesNotMatch(viewerHtml, /<script id=['"]j['"] type=['"]application\/json['"]/);
  assert.doesNotMatch(viewerHtml, /songs-db\.json/);
  assert.match(viewerHtml, /Duplicate stable ID in master catalogue/);
  assert.match(viewerHtml, /STRAYD-LINKS-AND-RIGHTS\.md/);
  assert.match(viewerHtml, /official-release/);
  const scripts = [...viewerHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1, 'viewer has one application script and no embedded data script');
  assert.doesNotThrow(() => new Script(scripts[0][1]), 'viewer application script parses');
});

test('production Social and Radio readers use the one master catalogue by stable ID', () => {
  assert.ok(socialHtml.includes('CATALOG_PATH="strayd/core-catalog.json"'));
  assert.ok(!socialHtml.includes('songs-db.json'));
  assert.ok(!liveRadioHtml.includes('songs-db.json'));
  assert.ok(liveRadioHtml.includes('new Map((catalog.songs||[]).map((s,i)=>[s.id'));
  assert.ok(liveRadioHtml.includes('controls.tracks?.[e.songId]'));
});

test('master and legacy catalogues retain unique stable IDs and preserve known unmatched records', () => {
  assert.equal(core.songs.length, core.total, 'master total must match the live records');
  assert.equal(coreById.size, core.songs.length, 'master IDs are unique');
  assert.equal(legacyById.size, legacy.songs.length, 'legacy IDs are unique');
  const shared = [...coreById.keys()].filter(id => legacyById.has(id));
  const coreOnly = [...coreById.keys()].filter(id => !legacyById.has(id));
  const legacyOnly = [...legacyById.keys()].filter(id => !coreById.has(id));
  assert.ok(shared.length > 0, 'the sources retain a shared stable-ID base');
  for (const id of ['STRAYD-ID-123', 'STRAYD-ID-124', 'STRAYD-ID-125']) {
    assert.ok(coreById.has(id) && !legacyById.has(id), id + ' remains a master-only record pending reconciliation');
  }
  assert.ok(legacyOnly.includes('STRAYD-ID-121'), 'legacy-only ID 121 remains visible for no-loss reconciliation');
  assert.equal(new Set([...coreById.keys(), ...legacyById.keys()]).size, coreById.size + legacyById.size - shared.length);
});

test('similar titles with different IDs remain distinct works', () => {
  assert.equal(coreById.get('STRAYD-ID-114').title, 'Anti Pop Rocks (Invitation Only)');
  assert.equal(legacyById.get('STRAYD-ID-121').title, 'Anti Pop Rock (Invitation Only)');
  assert.notEqual('STRAYD-ID-114', 'STRAYD-ID-121');
});

test('all shared stable-ID mappings retain matching common fields', () => {
  for (const [id, c] of coreById) {
    const l = legacyById.get(id);
    if (!l) continue;
    assert.equal(c.catalogCode, l.codes?.catalogCode, id + ' catalogCode');
    assert.equal(c.art, l.artUrl, id + ' artUrl');
    assert.equal(c.portal, l.portalUrl, id + ' portalUrl');
    assert.equal(c.promoStatus, l.promoStatus, id + ' promoStatus');
    if (l.bibleDoc) assert.equal(c.doc, l.bibleDoc, id + ' bibleDoc');
  }
});

test('every legacy platform object and field remains available in the source', () => {
  const expected = {
    appleMusic: ['trackId', 'collectionId', 'url', 'previewUrl', 'artworkUrl', 'artworkUrlHighRes', 'releaseDate', 'genre'],
    spotify: ['trackId', 'url', 'popularity', 'streams'],
    youtube: ['videoId', 'url', 'views', 'likes']
  };
  for (const song of legacy.songs) {
    for (const [platform, keys] of Object.entries(expected)) {
      assert.ok(song.platforms?.[platform], song.id + ' missing ' + platform + ' object');
      for (const key of keys) assert.ok(Object.hasOwn(song.platforms[platform], key), song.id + ' missing ' + platform + '.' + key);
    }
  }
});

test('release-date audit retains one genuine conflict and does not normalize it away', () => {
  let same = 0, coreOnly = 0, appleOnly = 0, dateReviewed = 0;
  const conflicts = [];
  for (const [id, c] of coreById) {
    const l = legacyById.get(id);
    if (!l) continue;
    const cd = datePart(c.releaseDate);
    const ad = datePart(l.platforms?.appleMusic?.releaseDate);
    if (cd || ad) dateReviewed++;
    if (cd && ad && cd === ad) same++;
    else if (cd && !ad) coreOnly++;
    else if (!cd && ad) appleOnly++;
    else if (cd && ad && cd !== ad) conflicts.push({ id, core: c.releaseDate, apple: l.platforms.appleMusic.releaseDate });
  }
  assert.equal(same + coreOnly + appleOnly + conflicts.length, dateReviewed, 'release-date audit accounts for every shared record with a date');
  assert.deepEqual(conflicts, [{
    id: 'STRAYD-ID-061',
    core: '2025-11-28',
    apple: '2025-12-02T12:00:00Z'
  }], 'the known release-date conflict remains explicit and is not normalized away');
});

test('catalogue classifications and audio fields remain explicit without fixed inventory counts', () => {
  assert.ok(core.songs.every(s => typeof s.sourceType === 'string' && s.sourceType.trim()), 'Every song retains an explicit source classification');
  assert.ok(core.songs.every(s => s.audio === null || (typeof s.audio === 'string' && (s.audio.startsWith('https://') || s.audio.startsWith('http://')))), 'Audio is either absent or an explicit URL; never invent a path');
});

test('Radio approval and review records remain operational overlays, not catalogue entries', () => {
  assert.ok(Array.isArray(allowlist.entries) && allowlist.entries.length > 0);
  assert.ok(allowlist.entries.every(e => coreById.has(e.songId)), 'allowlist records reference master song IDs');
  const videoIds = allowlist.entries.map(e => e.youtubeVideoId);
  assert.ok(videoIds.every(Boolean), 'allowlist entries retain exact video identity');
  assert.equal(new Set(videoIds).size, videoIds.length, 'allowlist video IDs are unique');
  assert.ok(Array.isArray(review.entries) && review.entries.length > 0);
  assert.ok(review.entries.every(e => e.selectionStatus === 'pending'), 'review queue remains pending until selected');
  assert.ok(Array.isArray(testPool.tracks) && testPool.tracks.length > 0);
  assert.ok(testPool.tracks.every(t => t.testApproved === true));
  assert.ok(testPool.tracks.every(t => t.productionApproved === false));
  assert.ok(testPool.tracks.every(t => t.contentVerified === false));
});

test('Radio control classifications remain explicit operational settings', () => {
  const entries = Object.entries(controls.tracks);
  assert.ok(entries.length > 0);
  for (const [id, setting] of entries) {
    assert.ok(coreById.has(id), 'Radio control references a master song ID: ' + id);
    assert.equal(typeof setting.enabled, 'boolean', id + ' enabled flag');
    assert.equal(typeof setting.hidden, 'boolean', id + ' hidden flag');
    assert.equal(typeof setting.hold, 'boolean', id + ' hold flag');
    assert.ok(typeof setting.trackType === 'string' && setting.trackType.trim(), id + ' explicit track type');
  }
});

test('YouTube intake candidates remain discovery candidates, not songs', () => {
  assert.ok(Array.isArray(intake.candidates), 'YouTube intake remains a candidate array');
  assert.ok(intake.candidates.length > 0, 'Candidate inventory is not empty');
  const videoIds = intake.candidates.map(c => c.youtubeVideoId);
  assert.ok(videoIds.every(Boolean), 'Each candidate must retain exact video identity');
  assert.equal(new Set(videoIds).size, videoIds.length, 'Candidate video identities must be unique without assuming a fixed inventory count');
});
