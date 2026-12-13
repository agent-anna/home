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

test('baseline source counts and stable-ID union are accounted for', () => {
  assert.equal(core.songs.length, 124);
  assert.equal(legacy.songs.length, 122);
  const shared = [...coreById.keys()].filter(id => legacyById.has(id));
  const coreOnly = [...coreById.keys()].filter(id => !legacyById.has(id)).sort();
  const legacyOnly = [...legacyById.keys()].filter(id => !coreById.has(id)).sort();
  assert.equal(shared.length, 121);
  assert.deepEqual(coreOnly, ['STRAYD-ID-123', 'STRAYD-ID-124', 'STRAYD-ID-125']);
  assert.deepEqual(legacyOnly, ['STRAYD-ID-121']);
  assert.equal(new Set([...coreById.keys(), ...legacyById.keys()]).size, 125);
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
  let same = 0, coreOnly = 0, appleOnly = 0;
  const conflicts = [];
  for (const [id, c] of coreById) {
    const l = legacyById.get(id);
    if (!l) continue;
    const cd = datePart(c.releaseDate);
    const ad = datePart(l.platforms?.appleMusic?.releaseDate);
    if (cd && ad && cd === ad) same++;
    else if (cd && !ad) coreOnly++;
    else if (!cd && ad) appleOnly++;
    else if (cd && ad && cd !== ad) conflicts.push({ id, core: c.releaseDate, apple: l.platforms.appleMusic.releaseDate });
  }
  assert.equal(same, 95);
  assert.equal(coreOnly, 21);
  assert.equal(appleOnly, 4);
  assert.deepEqual(conflicts, [{
    id: 'STRAYD-ID-061',
    core: '2025-11-28',
    apple: '2025-12-02T12:00:00Z'
  }]);
});

test('core-only catalogue classifications and empty audio fields are preserved', () => {
  assert.equal(core.songs.filter(s => s.sourceType === 'licensed').length, 117);
  assert.equal(core.songs.filter(s => s.sourceType === 'youtube_only').length, 4);
  assert.equal(core.songs.filter(s => s.sourceType === 'official-release').length, 3);
  assert.ok(core.songs.every(s => s.audio === null), 'Do not fabricate audio paths');
});

test('Radio video approval records remain separate from song records', () => {
  assert.equal(allowlist.entries.length, 121);
  assert.equal(new Set(allowlist.entries.map(e => e.songId)).size, 105);
  assert.equal(review.entries.length, 107);
  assert.equal(review.entries.filter(e => e.alternateVersion).length, 38);
  assert.equal(testPool.tracks.length, 87);
  assert.ok(testPool.tracks.every(t => t.testApproved === true));
  assert.ok(testPool.tracks.every(t => t.productionApproved === false));
  assert.ok(testPool.tracks.every(t => t.contentVerified === false));
});

test('Radio control classifications are not inferred from catalogue sourceType', () => {
  const rows = Object.values(controls.tracks);
  assert.equal(rows.length, 124);
  assert.equal(rows.filter(t => t.trackType === 'demo').length, 35);
  assert.equal(rows.filter(t => t.hidden).length, 36);
  assert.equal(rows.filter(t => t.enabled).length, 85);
  assert.equal(rows.filter(t => t.hold).length, 1);
});

test('YouTube intake candidates remain discovery candidates, not songs', () => {
  assert.ok(Array.isArray(intake.candidates), 'YouTube intake remains a candidate array');
  assert.ok(intake.candidates.length > 0, 'Candidate inventory is not empty');
  const videoIds = intake.candidates.map(c => c.youtubeVideoId);
  assert.ok(videoIds.every(Boolean), 'Each candidate must retain exact video identity');
  assert.equal(new Set(videoIds).size, videoIds.length, 'Candidate video identities must be unique without assuming a fixed inventory count');
});
