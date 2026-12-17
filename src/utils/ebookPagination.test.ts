import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { INITIAL_CHARACTERS, STYLE_REFERENCE_FRAMES } from '../data/uyuyanKanData';
import {
  buildIllustratedEbook,
  buildPublishableBookHtml,
  getOrderedVisualJumpItems,
  parseManuscriptChapters,
} from './ebookPagination';

const MANUSCRIPT_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/Paste_December_16__2026_-_2_35PM_466f9482'
);

test('parseManuscriptChapters extracts all 23 chapters and 3 books of Uyuyan Kan cleanly', () => {
  const raw = fs.readFileSync(MANUSCRIPT_PATH, 'utf8');
  const chapters = parseManuscriptChapters(raw);

  assert.equal(chapters.length, 23);
  assert.equal(chapters[0].chapterNumber, 1);
  assert.match(chapters[0].title, /Kanın Hafızası/);
  assert.match(chapters[0].act, /I\. Kitap/);
  assert.match(chapters[8].act, /II\. Kitap/);
  assert.match(chapters[14].act, /III\. Kitap/);
  assert.equal(chapters[22].chapterNumber, 23);
  assert.match(chapters[22].title, /Toprağa Dönüş/);
  assert.ok(chapters.every((c) => c.paragraphs.length > 0));
  assert.ok(
    chapters.every((c) =>
      c.paragraphs.every((p) => !/^(BİRİNCİ|İKİNCİ|ÜÇÜNCÜ)\s+KİTAP:/i.test(p))
    )
  );
});

test('characters appear at their first physical sighting by others, not earlier name mentions', () => {
  const raw = fs.readFileSync(MANUSCRIPT_PATH, 'utf8');
  const ebook = buildIllustratedEbook({
    rawManuscript: raw,
    characters: INITIAL_CHARACTERS,
    referenceFrames: STYLE_REFERENCE_FRAMES,
  });

  // Verify sequential 1-based page numbers with zero gaps
  ebook.pages.forEach((page, idx) => {
    assert.equal(page.pageNumber, idx + 1);
  });

  // 12 characters physically appear in the 23-chapter revision (Anu & Antu never descend in Ch. 22)
  assert.equal(ebook.characterDebuts.length, 12);

  for (const debut of ebook.characterDebuts) {
    assert.equal(
      debut.debutPageNumber,
      debut.platePageNumber + 1,
      `${debut.characterName} visual plate must be immediately before sighting page`
    );

    const platePage = ebook.pages[debut.platePageNumber - 1];
    const storyPage = ebook.pages[debut.debutPageNumber - 1];
    assert.equal(platePage.kind, 'character-plate');
    assert.equal(storyPage.kind, 'story');
  }

  const chapterOf = (id: string) =>
    ebook.characterDebuts.find((d) => d.characterId === id)?.chapterNumber;

  // Verify exact physical sighting chapters (not name-drop chapters)
  assert.equal(chapterOf('ozan-adamu'), 1);
  assert.equal(chapterOf('tugce'), 1);
  const tugceDebut = ebook.characterDebuts.find((d) => d.characterId === 'tugce');
  assert.match(tugceDebut?.imageUrl ?? '', /char_tugce_young/);
  assert.equal(chapterOf('inanna'), 3, 'Inanna is first physically seen on the obsidian throne in Ch. 3');
  assert.equal(chapterOf('dumuzi'), 4, 'Dumuzi is first seen on the drop platform in Ch. 4');
  assert.equal(chapterOf('anzu-igigi'), 5, 'Anzu is first seen emerging from lava waterfall in Ch. 5');
  assert.equal(chapterOf('general-alper'), 6, 'General Alper exits the command tank in Ch. 6');
  assert.equal(chapterOf('ningishzida'), 11, 'Ningishzida steps from behind basalt rock in Ch. 11');
  assert.equal(chapterOf('marduk'), 12, 'Marduk is first physically seen descending at Derinkuyu in Ch. 12');
  assert.equal(chapterOf('tan'), 15, 'Grown warrior Tan is physically seen in Ch. 15');
  assert.equal(chapterOf('beste'), 15, 'Grown warrior Beste is physically seen in Ch. 15');
  assert.equal(chapterOf('sirius'), 18, 'Sirius steps out of Gobeklitepe pillar in Ch. 18');
  assert.equal(chapterOf('enlil-ninurta'), 22, 'Enlil & Ninurta are first physically seen when Dumuzi opens cockpit in Ch. 22');
  assert.equal(chapterOf('an-anu'), undefined, 'Anu & Antu do not descend in the 23-chapter revision');
});

test('armored Adamu appears strictly AFTER he puts on Imhullu armor and all 14 requested scenes are included', () => {
  const raw = fs.readFileSync(MANUSCRIPT_PATH, 'utf8');
  const ebook = buildIllustratedEbook({
    rawManuscript: raw,
    characters: INITIAL_CHARACTERS,
    referenceFrames: STYLE_REFERENCE_FRAMES,
  });

  // 1. Armored Adamu must appear AFTER the story page where he puts on Imhullu Zırhı
  const armorStoryPage = ebook.pages.find(
    (p) =>
      p.kind === 'story' &&
      p.chapterNumber === 3 &&
      /İmhullu\s+Zırhı(?:\s+idi|['’]ydı)/i.test(p.paragraphs.join('\n'))
  );
  const armoredAdamuEntry = ebook.styleShiftPlates.find((s) => s.formId === 'adamu-imhullu');

  assert.ok(armorStoryPage, 'Armor donning story page must exist in Ch. 3');
  assert.ok(armoredAdamuEntry, 'Armored Adamu plate must be generated');
  assert.equal(
    armoredAdamuEntry.platePageNumber,
    armorStoryPage.pageNumber + 1,
    'Armored Adamu visual must appear immediately AFTER putting on the armor'
  );
  assert.match(armoredAdamuEntry.imageUrl, /char_adamu_consistent/);

  // 2. All 14 requested scene, armor & battle illustrations must be present at their exact chapters
  const expectedScenes: Array<{ id: string; chapter: number }> = [
    { id: 'scene-obsidian-ship', chapter: 1 },
    { id: 'scene-mariana-dive', chapter: 4 },
    { id: 'scene-enlil-fleet', chapter: 7 },
    { id: 'scene-derinkuyu', chapter: 10 },
    { id: 'scene-kur-hounds', chapter: 11 },
    { id: 'scene-gods-derinkuyu', chapter: 13 },
    { id: 'scene-childhood-gods', chapter: 15 },
    { id: 'scene-gobeklitepe-council', chapter: 17 },
    { id: 'scene-sirius-roar', chapter: 20 },
    { id: 'scene-tan-gobeklitepe-armor', chapter: 20 },
    { id: 'scene-beste-gobeklitepe-armor', chapter: 20 },
    { id: 'scene-beste-dome', chapter: 21 },
    { id: 'scene-beste-encircle-ship', chapter: 21 },
    { id: 'scene-tan-shatter-ship', chapter: 21 },
  ];

  assert.equal(ebook.scenePlates.length, expectedScenes.length);
  for (const exp of expectedScenes) {
    const found = ebook.scenePlates.find((s) => s.id === exp.id);
    assert.ok(found, `Missing requested scene plate ${exp.id}`);
    assert.equal(found.chapterNumber, exp.chapter, `${exp.id} must be in Chapter ${exp.chapter}`);
    const pageObj = ebook.pages[found.platePageNumber - 1];
    assert.equal(pageObj.kind, 'scene-plate');
  }

  // 3. Tan and Beste's Göbeklitepe armors must be two separate full pages right after Ch. 20 awakening
  const ch20ArmorStory = ebook.pages.find(
    (p) => p.kind === 'story' && p.chapterNumber === 20 && /bembeyaz bir enerji zırhı/i.test(p.paragraphs.join('\n'))
  );
  const tanArmorPlate = ebook.scenePlates.find((s) => s.id === 'scene-tan-gobeklitepe-armor');
  const besteArmorPlate = ebook.scenePlates.find((s) => s.id === 'scene-beste-gobeklitepe-armor');
  assert.ok(ch20ArmorStory && tanArmorPlate && besteArmorPlate);
  assert.notEqual(tanArmorPlate.platePageNumber, besteArmorPlate.platePageNumber);
  assert.ok(tanArmorPlate.platePageNumber > ch20ArmorStory.pageNumber);
  assert.ok(besteArmorPlate.platePageNumber > ch20ArmorStory.pageNumber);
});

test('buildPublishableBookHtml outputs image-only character and scene plates without captions or extra info', () => {
  const raw = fs.readFileSync(MANUSCRIPT_PATH, 'utf8');
  const ebook = buildIllustratedEbook({
    rawManuscript: raw,
    characters: INITIAL_CHARACTERS,
    referenceFrames: STYLE_REFERENCE_FRAMES,
  });

  const html = buildPublishableBookHtml(ebook, {});
  assert.match(html, /lang="tr"/);
  assert.match(html, /Caveat/);
  assert.match(html, /data-plate-type="character"/);
  assert.match(html, /data-plate-type="scene"/);
  assert.doesNotMatch(html, /KARAKTER GİRİŞİ/);
  assert.doesNotMatch(html, /<figcaption>/);
  assert.match(html, /Bölüm 23:/);
});

test('getOrderedVisualJumpItems sorts all character, armor, and scene visuals strictly by ascending book page', () => {
  const raw = fs.readFileSync(MANUSCRIPT_PATH, 'utf8');
  const ebook = buildIllustratedEbook({
    rawManuscript: raw,
    characters: INITIAL_CHARACTERS,
    referenceFrames: STYLE_REFERENCE_FRAMES,
  });

  const ordered = getOrderedVisualJumpItems(ebook);
  const expectedTotal =
    ebook.characterDebuts.length +
    ebook.styleShiftPlates.length +
    ebook.scenePlates.length;
  assert.equal(ordered.length, expectedTotal);

  for (let i = 1; i < ordered.length; i++) {
    assert.ok(
      ordered[i].platePageNumber >= ordered[i - 1].platePageNumber,
      `Visual jump strip out of order at index ${i}: ${ordered[i - 1].label} (s.${ordered[i - 1].platePageNumber}) -> ${ordered[i].label} (s.${ordered[i].platePageNumber})`
    );
  }

  assert.equal(ordered[0].label, 'Ozan / Adamu');
  assert.equal(ordered[ordered.length - 1].label, 'Enlil & Ninurta');
});

