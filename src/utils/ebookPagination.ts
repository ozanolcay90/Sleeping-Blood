import type { CharacterProfile, StyleReferenceFrame } from '../types/continuity';

export interface ManuscriptChapter {
  chapterNumber: number;
  title: string;
  shortTitle: string;
  act: string;
  paragraphs: string[];
}

export interface EbookCoverPage {
  kind: 'cover';
  id: string;
  pageNumber: number;
  title: string;
  subtitle: string;
  coverImageUrl: string;
  totalChapters: number;
  totalCharacters: number;
}

export interface EbookTocPage {
  kind: 'toc';
  id: string;
  pageNumber: number;
  heading: string;
  subtitle: string;
  entries: Array<{
    chapterNumber: number;
    shortTitle: string;
    pageNumber: number;
  }>;
}

export interface EbookCharacterPlateItem {
  character: CharacterProfile;
  formId?: string;
  formLabel?: string;
  formChapterSpan?: string;
  imageUrl?: string;
}

export interface EbookCharacterPlatePage {
  kind: 'character-plate';
  id: string;
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  debutPageNumber: number;
  plateType: 'debut' | 'style-shift';
  characters: CharacterProfile[];
  items: EbookCharacterPlateItem[];
  isMultiCast: boolean;
}

export interface EbookScenePlatePage {
  kind: 'scene-plate';
  id: string;
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  title: string;
  caption: string;
  imageUrl: string;
}

export interface EbookStoryPage {
  kind: 'story';
  id: string;
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  shortTitle: string;
  act: string;
  isChapterStart: boolean;
  paragraphs: string[];
  debutCharacterIds: string[];
  debutCharacterNames: string[];
}

export interface EbookColophonPage {
  kind: 'colophon';
  id: string;
  pageNumber: number;
  totalChapters: number;
  totalCharacters: number;
  totalCharacterPlates: number;
  totalPages: number;
}

export type EbookPage =
  | EbookCoverPage
  | EbookTocPage
  | EbookCharacterPlatePage
  | EbookScenePlatePage
  | EbookStoryPage
  | EbookColophonPage;

export interface CharacterDebutIndexEntry {
  characterId: string;
  characterName: string;
  platePageNumber: number;
  debutPageNumber: number;
  chapterNumber: number;
  formLabel?: string;
  imageUrl?: string;
}

export interface CharacterStyleShiftEntry {
  characterId: string;
  characterName: string;
  formId: string;
  formLabel: string;
  chapterNumber: number;
  platePageNumber: number;
  imageUrl: string;
}

export interface ScenePlateIndexEntry {
  id: string;
  title: string;
  chapterNumber: number;
  platePageNumber: number;
  storyPageNumber: number;
  imageUrl: string;
}

export interface BuiltEbook {
  pages: EbookPage[];
  chapters: Array<{
    chapterNumber: number;
    title: string;
    shortTitle: string;
    act: string;
    startPageNumber: number;
  }>;
  characterDebuts: CharacterDebutIndexEntry[];
  styleShiftPlates: CharacterStyleShiftEntry[];
  scenePlates: ScenePlateIndexEntry[];
}

export interface VisualJumpItem {
  key: string;
  kind: 'debut' | 'style-shift' | 'scene';
  label: string;
  sublabel?: string;
  chapterNumber: number;
  platePageNumber: number;
  debutPageNumber?: number;
  imageUrl?: string;
  characterId?: string;
}

export function getOrderedVisualJumpItems(ebook: BuiltEbook): VisualJumpItem[] {
  const items: Array<VisualJumpItem & { orderIdx: number }> = [];
  let orderIdx = 0;

  for (const entry of ebook.characterDebuts) {
    items.push({
      key: `debut-${entry.characterId}`,
      kind: 'debut',
      label: entry.characterName,
      sublabel: entry.formLabel,
      chapterNumber: entry.chapterNumber,
      platePageNumber: entry.platePageNumber,
      debutPageNumber: entry.debutPageNumber,
      imageUrl: entry.imageUrl,
      characterId: entry.characterId,
      orderIdx: orderIdx++,
    });
  }

  for (const shift of ebook.styleShiftPlates) {
    items.push({
      key: `shift-${shift.characterId}-${shift.formId}`,
      kind: 'style-shift',
      label: shift.characterName,
      sublabel: shift.formLabel,
      chapterNumber: shift.chapterNumber,
      platePageNumber: shift.platePageNumber,
      imageUrl: shift.imageUrl,
      characterId: shift.characterId,
      orderIdx: orderIdx++,
    });
  }

  for (const scene of ebook.scenePlates) {
    items.push({
      key: `scene-${scene.id}`,
      kind: 'scene',
      label: scene.title,
      chapterNumber: scene.chapterNumber,
      platePageNumber: scene.platePageNumber,
      imageUrl: scene.imageUrl,
      orderIdx: orderIdx++,
    });
  }

  items.sort((a, b) => {
    if (a.platePageNumber !== b.platePageNumber) {
      return a.platePageNumber - b.platePageNumber;
    }
    return a.orderIdx - b.orderIdx;
  });

  return items.map(({ orderIdx: _ignored, ...item }) => item);
}

interface CharacterSightingRule {
  minChapter: number;
  pattern: RegExp;
}

// Match the exact narrative moment when OTHER characters first physically SEE each character
// (rather than earlier telepathic voices, mentions in conversation, or unseen off-screen references).
const CHARACTER_SIGHTING_RULES: Record<string, CharacterSightingRule> = {
  'ozan-adamu': {
    minChapter: 1,
    pattern: /(?:^|[^\p{L}])Ozan(?=$|[^\p{L}]|['’])/iu,
  },
  tugce: {
    minChapter: 1,
    pattern: /Tuğçe\s+kapının\s+pervazına|Tuğçe['’]yi\s+(?:kapının\s+)?pervaz(?:a|ına)|Tuğçe(?=$|[^\p{L}]|['’])/iu,
  },
  // In Ch. 1 Inanna is only a telepathic voice; Ozan physically sees her rise from her throne in Ch. 3.
  inanna: {
    minChapter: 3,
    pattern: /İki buçuk metreyi aşan boyu|tahtından ağır ağır doğruldu|(?:^|[^\p{L}])(İnanna|Inanna)(?=$|[^\p{L}]|['’])/iu,
  },
  // Dumuzi steps out of the shadows on the drop platform before Ozan & Inanna in Ch. 4.
  dumuzi: {
    minChapter: 4,
    pattern: /Karanlıktan çıkan figür|Dumuzi\s+karşılarındaydı|(?:^|[^\p{L}])(Dumuzi|Tammuz)(?=$|[^\p{L}]|['’])/iu,
  },
  // Anzu splits the lava waterfall and emerges before Adamu, Inanna & Dumuzi in Ch. 5.
  'anzu-igigi': {
    minChapter: 5,
    pattern: /Kızıl perdenin ardından çıkan varlık|Karanlıktan çıkan varlık|Anzu['’]ydu|(?:^|[^\p{L}])Anzu(?=$|[^\p{L}]|['’])/iu,
  },
  // General Alper climbs out of the command tank hatch before Adamu in Ch. 6.
  'general-alper': {
    minChapter: 6,
    pattern: /Tankın kapağı\s+(?:gıcırdayarak\s+)?açıldı|General\s+Alper\s+dışarı\s+çıktı|(?:^|[^\p{L}])Alper(?=$|[^\p{L}]|['’])/iu,
  },
  // Ningishzida emerges in emerald light from behind the shattered basalt rock before Inanna & Dumuzi in Ch. 11.
  ningishzida: {
    minChapter: 11,
    pattern: /zümrüt yeşili.*(?:yılan|ışık)|(?:^|[^\p{L}])(Ningishzida|Ningişzida)(?=$|[^\p{L}]|['’])/iu,
  },
  // In Ch. 3 Marduk is only mentioned as the armor's former owner; the others physically see him descend in Ch. 12.
  marduk: {
    minChapter: 12,
    pattern: /fırtına desenleri işlenmiş altın bir zırh|altın\s+İmhullu\s+zırhı|Asi\s+Tanrı\s+Marduk\s+indi|(?:^|[^\p{L}])Marduk(?=$|[^\p{L}]|['’])/iu,
  },
  // In Book I–II Tan is a toddler; grown-up 21-year-old warrior Tan is physically seen in Ch. 15.
  tan: {
    minChapter: 15,
    pattern: /yirmi bir yaşındaki\s+Tan/iu,
  },
  // In Book I–II Beste is a baby; grown-up 18-year-old warrior Beste is physically seen in Ch. 15.
  beste: {
    minChapter: 15,
    pattern: /on sekiz yaşındaki\s+Beste/iu,
  },
  // Sirius steps out of the Gobeklitepe lion relief in colossal lion form before Tugce, Tan, Beste & the gods in Ch. 18.
  sirius: {
    minChapter: 18,
    pattern: /aslan kabartması dalgalandı|heybetli bir aslan duruyordu|dev bir aslan duruyordu/iu,
  },
  // Earlier Enlil is only mentioned or heard from orbit; Dumuzi rips open the cockpit and reveals Enlil & Ninurta in Ch. 22.
  'enlil-ninurta': {
    minChapter: 22,
    pattern: /Dumanların arasında\s+Enlil|dizlerinin üzerine çökmüş hâlde belirdi/iu,
  },
  // Only shown if Anu & Antu physically descend (in the 23-chapter revision, the sky stays silent and empty).
  'an-anu': {
    minChapter: 22,
    pattern: /iki yüce silüet indi|Anu\s+ve\s+Antu/u,
  },
};

interface NarrativeSceneRule {
  id: string;
  title: string;
  minChapter: number;
  pattern: RegExp;
  imageUrl: string;
  placement?: 'before' | 'after';
}

const NARRATIVE_SCENE_RULES: NarrativeSceneRule[] = [
  {
    id: 'scene-obsidian-ship',
    title: 'Obsidiyen Gemi',
    minChapter: 1,
    pattern: /Güneşi tamamen yutan|volkanik cam parçasını andırıyordu|siyah bir cam kayayı andırıyordu/iu,
    imageUrl: '/src/assets/images/scene_obsidian_ship_1796509269567.jpg',
    placement: 'before',
  },
  {
    id: 'scene-mariana-dive',
    title: 'Mariana Çukuru’na Dalış',
    minChapter: 4,
    pattern: /Mariana Çukuru['’]nun\s+(?:zifiri\s+)?(?:karanlık\s+)?ağzına/iu,
    imageUrl: '/src/assets/images/scene_mariana_dive_1796509271464.jpg',
    placement: 'before',
  },
  {
    id: 'scene-enlil-fleet',
    title: 'Enlil’in Filosu',
    minChapter: 7,
    pattern: /Atmosferin üst katmanlarına giren dev filo/iu,
    imageUrl: '/src/assets/images/scene_enlil_fleet_1796540165347.jpg',
    placement: 'before',
  },
  {
    id: 'scene-derinkuyu',
    title: 'Derinkuyu Yeraltı Şehri',
    minChapter: 10,
    pattern: /Derinkuyu yeraltı şehri/iu,
    imageUrl: '/src/assets/images/scene_derinkuyu_1796509272411.jpg',
    placement: 'before',
  },
  {
    id: 'scene-kur-hounds',
    title: 'Kur Köpekleri',
    minChapter: 11,
    pattern: /on binlerce\s+Kur\s+Köpeği|asidik salyalar damlayan/iu,
    imageUrl: '/src/assets/images/scene_kur_hounds_1796509272989.jpg',
    placement: 'before',
  },
  {
    id: 'scene-gods-derinkuyu',
    title: 'Tanrıların Derinkuyu’ya Girişi',
    minChapter: 13,
    pattern: /içeri adım atan (?:üç|dört) tanrı|(?:yeraltı meydanını|alt galeriyi) mutlak bir sessizliğe/iu,
    imageUrl: '/src/assets/images/scene_gods_derinkuyu_v2_1796540805370.jpg',
    placement: 'before',
  },
  {
    id: 'scene-childhood-gods',
    title: 'Çocukluk Yılları · Derinkuyu',
    minChapter: 15,
    pattern: /Derinkuyu['’]nun ılık.*taş duvarları arasında|On sekiz yıl[.,]\s+bir göz kırpması/iu,
    imageUrl: '/src/assets/images/scene_childhood_gods_v2_1796540809812.jpg',
    placement: 'before',
  },
  {
    id: 'scene-gobeklitepe-council',
    title: 'Göbeklitepe Konseyi',
    minChapter: 17,
    pattern: /Taş masanın üzerine açılan holografik harita/iu,
    imageUrl: '/src/assets/images/scene_council_fixed_1796540806672.jpg',
    placement: 'before',
  },
  {
    id: 'scene-sirius-roar',
    title: 'Sirius’un Kükremesi',
    minChapter: 20,
    pattern: /Sirius gölgelerden fırladı|ses dalgası (?:cyborgları|siborgları) saniyeler içinde/iu,
    imageUrl: '/src/assets/images/scene_sirius_roar_1796540167553.jpg',
    placement: 'before',
  },
  {
    id: 'scene-tan-gobeklitepe-armor',
    title: 'Tan · Göbeklitepe Zırhı',
    minChapter: 20,
    pattern: /bembeyaz bir enerji zırhı kuşattı/iu,
    imageUrl: '/src/assets/images/scene_tan_gobeklitepe_armor_1796539724589.jpg',
    placement: 'after',
  },
  {
    id: 'scene-beste-gobeklitepe-armor',
    title: 'Beste · Göbeklitepe Zırhı',
    minChapter: 20,
    pattern: /açık mavi kristal bir zırh ördü/iu,
    imageUrl: '/src/assets/images/scene_beste_armor_v2_1796540811494.jpg',
    placement: 'after',
  },
  {
    id: 'scene-beste-dome',
    title: 'Beste’nin Kristal Kubbesi',
    minChapter: 21,
    pattern: /geniş,\s+açık mavi bir kristal kubbe örmüştü|Kubbenin tepesinde ince/iu,
    imageUrl: '/src/assets/images/scene_beste_dome_v2_1796540815236.jpg',
    placement: 'before',
  },
  {
    id: 'scene-beste-encircle-ship',
    title: 'Beste’nin Mavi Çemberi',
    minChapter: 21,
    pattern: /Saydam mavi bir mengene,?\s+dev geminin (?:etrafını|çevresini) sardı/iu,
    imageUrl: '/src/assets/images/scene_beste_encircle_ship_1796540171169.jpg',
    placement: 'before',
  },
  {
    id: 'scene-tan-shatter-ship',
    title: 'Tan’ın Gemiyi Parçalaması',
    minChapter: 21,
    pattern: /iğne ucu kadar,\s+tek bir darbe indirdi|İki keskin darbeyle uzay-zamanı yırttı/iu,
    imageUrl: '/src/assets/images/scene_tan_shatter_ship_1796540171779.jpg',
    placement: 'after',
  },
];

const ADAMU_ARMOR_DONNING_PATTERN = /İmhullu\s+Zırhı(?:\s+idi|['’]ydı)|Mat,\s+simsiyah\s+zırhın\s+üzerinde/iu;

function getCharacterSightingRule(character: CharacterProfile): CharacterSightingRule {
  const preset = CHARACTER_SIGHTING_RULES[character.id];
  if (preset) return preset;
  const primaryToken = character.name.split(/[/(&]/)[0].trim();
  const escaped = primaryToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    minChapter: 1,
    pattern: new RegExp(`(?:^|[^\\p{L}])${escaped}(?=$|[^\\p{L}]|['’])`, 'iu'),
  };
}

function formatBookHeading(ordinalRaw: string, titleRaw: string): string {
  const ord = ordinalRaw.toLocaleUpperCase('tr-TR');
  const num =
    ord.includes('BİR') || ord.includes('BIR')
      ? 'I. Kitap'
      : ord.includes('İKİ') || ord.includes('IKI')
        ? 'II. Kitap'
        : ord.includes('ÜÇ') || ord.includes('UC')
          ? 'III. Kitap'
          : ordinalRaw;
  const cleanedTitle = titleRaw
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/(^|\s)(\p{L})/gu, (_, sep: string, ch: string) => `${sep}${ch.toLocaleUpperCase('tr-TR')}`);
  return `${num}: ${cleanedTitle}`;
}

export function parseManuscriptChapters(rawText: string): ManuscriptChapter[] {
  const cleaned = rawText.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/);
  const chapters: ManuscriptChapter[] = [];
  let current: ManuscriptChapter | null = null;
  let currentBookAct = 'I. Kitap: Ateşle Vaftiz';

  const headingRegex = /^Bölüm\s+(\d+)\s*:\s*(.+)$/i;
  const bookPartRegex = /^(BİRİNCİ|İKİNCİ|ÜÇÜNCÜ|BIRINCI|IKINCI|UCUNCU)\s+KİTAP\s*:\s*(.+)$/iu;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Skip standalone novel title line before Chapter 1
    if (!current && /^UYUYAN\s+KAN$/iu.test(line)) {
      continue;
    }

    // Track book / part dividers without leaking them into previous chapter paragraphs
    const bookMatch = line.match(bookPartRegex);
    if (bookMatch) {
      currentBookAct = formatBookHeading(bookMatch[1], bookMatch[2]);
      continue;
    }

    const match = line.match(headingRegex);
    if (match) {
      if (current) {
        chapters.push(current);
      }
      const chapterNumber = Number.parseInt(match[1], 10);
      const shortTitle = match[2].trim();
      current = {
        chapterNumber,
        title: `Bölüm ${chapterNumber}: ${shortTitle}`,
        shortTitle,
        act: currentBookAct,
        paragraphs: [],
      };
      continue;
    }

    if (current) {
      current.paragraphs.push(line);
    }
  }

  if (current) {
    chapters.push(current);
  }

  return chapters;
}

function splitLongParagraph(paragraph: string, maxChars: number): string[] {
  if (paragraph.length <= maxChars) return [paragraph];

  const sentences = paragraph.match(/[^.!?…]+[.!?…]+["”’']?\s*|[^.!?…]+$/g) ?? [paragraph];
  const chunks: string[] = [];
  let buffer = '';

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (buffer && buffer.length + sentence.length + 1 > maxChars) {
      chunks.push(buffer.trim());
      buffer = sentence;
    } else if (!buffer && sentence.length > maxChars) {
      // Hard wrap very long run-on sentence on word boundaries
      const words = sentence.split(/\s+/);
      let wordBuf = '';
      for (const word of words) {
        if (wordBuf && wordBuf.length + word.length + 1 > maxChars) {
          chunks.push(wordBuf.trim());
          wordBuf = word;
        } else {
          wordBuf = wordBuf ? `${wordBuf} ${word}` : word;
        }
      }
      if (wordBuf) buffer = wordBuf;
    } else {
      buffer = buffer ? `${buffer} ${sentence}` : sentence;
    }
  }

  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }

  return chunks;
}

interface RawStorySlice {
  chapterNumber: number;
  chapterTitle: string;
  shortTitle: string;
  act: string;
  isChapterStart: boolean;
  paragraphs: string[];
}

function paginateChaptersToSlices(
  chapters: ManuscriptChapter[],
  maxCharsPerPage = 1020
): RawStorySlice[] {
  const slices: RawStorySlice[] = [];

  for (const chapter of chapters) {
    let isFirst = true;
    let currentParagraphs: string[] = [];
    let currentWeight = 0;

    const flush = () => {
      if (currentParagraphs.length === 0) return;
      slices.push({
        chapterNumber: chapter.chapterNumber,
        chapterTitle: chapter.title,
        shortTitle: chapter.shortTitle,
        act: chapter.act,
        isChapterStart: isFirst,
        paragraphs: currentParagraphs,
      });
      isFirst = false;
      currentParagraphs = [];
      currentWeight = 0;
    };

    for (const rawPara of chapter.paragraphs) {
      const budget = isFirst ? Math.round(maxCharsPerPage * 0.88) : maxCharsPerPage;
      const parts = splitLongParagraph(rawPara, budget - 40);

      for (const part of parts) {
        const currentBudget = isFirst
          ? Math.round(maxCharsPerPage * 0.88)
          : maxCharsPerPage;
        const paraWeight = part.length + 48; // vertical paragraph spacing cost

        if (currentParagraphs.length > 0 && currentWeight + paraWeight > currentBudget) {
          flush();
        }
        currentParagraphs.push(part);
        currentWeight += paraWeight;
      }
    }

    flush();
  }

  return slices;
}

function getDebutFormForCharacter(
  character: CharacterProfile,
  debutChapter: number
) {
  const sorted = [...character.forms].sort(
    (a, b) => (a.debutChapter ?? 999) - (b.debutChapter ?? 999)
  );
  const matchingWithImg = sorted.find(
    (f) => f.imageUrl && (f.debutChapter ?? 1) <= debutChapter
  );
  if (matchingWithImg) return matchingWithImg;

  const matchingAny = sorted.find((f) => (f.debutChapter ?? 1) <= debutChapter);
  if (matchingAny) return matchingAny;

  const firstWithImg = sorted.find((f) => Boolean(f.imageUrl));
  return firstWithImg ?? character.forms[0];
}

export function buildIllustratedEbook(params: {
  rawManuscript: string;
  characters: CharacterProfile[];
  referenceFrames: StyleReferenceFrame[];
  maxCharsPerPage?: number;
}): BuiltEbook {
  const chapters = parseManuscriptChapters(params.rawManuscript);
  const rawSlices = paginateChaptersToSlices(chapters, params.maxCharsPerPage ?? 1020);

  // 1. Locate the exact first slice where OTHER characters physically SEE each character
  const debutsBySliceIndex = new Map<number, CharacterProfile[]>();
  const matchedCharacters = new Set<string>();

  for (const character of params.characters) {
    const rule = getCharacterSightingRule(character);
    for (let i = 0; i < rawSlices.length; i++) {
      const slice = rawSlices[i];
      if (slice.chapterNumber < rule.minChapter) continue;
      const bodyText = slice.paragraphs.join('\n');

      if (rule.pattern.test(bodyText)) {
        const list = debutsBySliceIndex.get(i) ?? [];
        list.push(character);
        debutsBySliceIndex.set(i, list);
        matchedCharacters.add(character.id);
        break;
      }
    }
  }

  // 2. Locate the exact slice where Ozan/Adamu dons the Imhullu Armor so his armored form
  // appears strictly AFTER that story page.
  let adamuArmorSliceIndex = -1;
  for (let i = 0; i < rawSlices.length; i++) {
    const slice = rawSlices[i];
    if (slice.chapterNumber === 3 && ADAMU_ARMOR_DONNING_PATTERN.test(slice.paragraphs.join('\n'))) {
      adamuArmorSliceIndex = i;
      break;
    }
  }

  // 3. Locate the exact slices for the requested narrative scene illustrations
  const preScenesBySliceIndex = new Map<number, NarrativeSceneRule[]>();
  const postScenesBySliceIndex = new Map<number, NarrativeSceneRule[]>();
  for (const sceneRule of NARRATIVE_SCENE_RULES) {
    for (let i = 0; i < rawSlices.length; i++) {
      const slice = rawSlices[i];
      if (slice.chapterNumber < sceneRule.minChapter) continue;
      if (sceneRule.pattern.test(slice.paragraphs.join('\n'))) {
        const targetMap =
          sceneRule.placement === 'after' ? postScenesBySliceIndex : preScenesBySliceIndex;
        const list = targetMap.get(i) ?? [];
        list.push(sceneRule);
        targetMap.set(i, list);
        break;
      }
    }
  }

  const pages: EbookPage[] = [];
  const obsidianFrame = params.referenceFrames.find((f) => f.id === 'ref-obsidian-awakening');
  const coverImage =
    obsidianFrame?.imageUrl ??
    params.referenceFrames[0]?.imageUrl ??
    '/src/assets/images/master_style_obsidian_1796503705227.jpg';

  // Page 1: Collector's Hardcover Front Cover
  pages.push({
    kind: 'cover',
    id: 'ebook-cover',
    pageNumber: 1,
    title: 'Uyuyan Kan',
    subtitle: 'Resimli El Yazması E-Kitap Basımı',
    coverImageUrl: coverImage,
    totalChapters: chapters.length,
    totalCharacters: matchedCharacters.size,
  });

  // Page 2 & 3: Complete Table of Contents split cleanly across the opening spread
  const midpoint = Math.ceil(chapters.length / 2);
  const tocPageAct1: EbookTocPage = {
    kind: 'toc',
    id: 'ebook-toc-act-1',
    pageNumber: 2,
    heading: 'İçindekiler · I. Kısım',
    subtitle: `Bölüm 1 – ${midpoint} · Ateşle Vaftiz & Toprağın Rahmi`,
    entries: [],
  };
  const tocPageAct2: EbookTocPage = {
    kind: 'toc',
    id: 'ebook-toc-act-2',
    pageNumber: 3,
    heading: 'İçindekiler · II. Kısım',
    subtitle: `Bölüm ${midpoint + 1} – ${chapters.length} · Toprağın Rahmi & Kurdun Soyu`,
    entries: [],
  };
  pages.push(tocPageAct1, tocPageAct2);

  const chapterStartPageMap = new Map<number, number>();
  const characterDebuts: CharacterDebutIndexEntry[] = [];
  const styleShiftPlates: CharacterStyleShiftEntry[] = [];
  const scenePlates: ScenePlateIndexEntry[] = [];
  let totalCharacterPlates = 0;

  const ozanCharacter = params.characters.find((c) => c.id === 'ozan-adamu');
  const adamuArmoredForm = ozanCharacter?.forms.find((f) => f.id === 'adamu-imhullu');

  for (let i = 0; i < rawSlices.length; i++) {
    const slice = rawSlices[i];
    const debutChars = debutsBySliceIndex.get(i) ?? [];
    const preSliceScenes = preScenesBySliceIndex.get(i) ?? [];
    const postSliceScenes = postScenesBySliceIndex.get(i) ?? [];

    // Place any pre-story scene illustration(s) directly before the story slice (before any character plate
    // so character plates remain strictly at page N - 1 immediately preceding story page N).
    for (const scene of preSliceScenes) {
      const scenePageNumber = pages.length + 1;
      const estimatedStoryPage =
        scenePageNumber +
        (preSliceScenes.length - preSliceScenes.indexOf(scene)) +
        (debutChars.length > 0 ? 1 : 0);
      pages.push({
        kind: 'scene-plate',
        id: `plate-${scene.id}-${i}`,
        pageNumber: scenePageNumber,
        chapterNumber: slice.chapterNumber,
        chapterTitle: slice.chapterTitle,
        title: scene.title,
        caption: '',
        imageUrl: scene.imageUrl,
      });
      scenePlates.push({
        id: scene.id,
        title: scene.title,
        chapterNumber: slice.chapterNumber,
        platePageNumber: scenePageNumber,
        storyPageNumber: estimatedStoryPage,
        imageUrl: scene.imageUrl,
      });
    }

    // CRITICAL INVARIANT:
    // Every character who is physically seen for the first time on this story page (page N)
    // is rendered visually (pure image only, zero captions or text) on page N - 1.
    if (debutChars.length > 0) {
      totalCharacterPlates += 1;
      const platePageNumber = pages.length + 1;
      const debutPageNumber = platePageNumber + 1;

      const debutItems: EbookCharacterPlateItem[] = debutChars.map((ch) => {
        const debutForm = getDebutFormForCharacter(ch, slice.chapterNumber);
        return {
          character: ch,
          formId: debutForm?.id,
          formLabel: debutForm?.label,
          formChapterSpan: debutForm?.chapterSpan,
          imageUrl: debutForm?.imageUrl || ch.portraitUrl,
        };
      });

      pages.push({
        kind: 'character-plate',
        id: `plate-char-${i}-${debutChars.map((c) => c.id).join('-')}`,
        pageNumber: platePageNumber,
        chapterNumber: slice.chapterNumber,
        chapterTitle: slice.chapterTitle,
        debutPageNumber,
        plateType: 'debut',
        characters: debutChars,
        items: debutItems,
        isMultiCast: debutItems.length > 1,
      });

      for (const item of debutItems) {
        characterDebuts.push({
          characterId: item.character.id,
          characterName: item.character.name,
          platePageNumber,
          debutPageNumber,
          chapterNumber: slice.chapterNumber,
          formLabel: item.formLabel,
          imageUrl: item.imageUrl,
        });
      }
    }

    const storyPageNumber = pages.length + 1;
    if (slice.isChapterStart && !chapterStartPageMap.has(slice.chapterNumber)) {
      chapterStartPageMap.set(slice.chapterNumber, storyPageNumber);
    }

    pages.push({
      kind: 'story',
      id: `story-ch-${slice.chapterNumber}-slice-${i}`,
      pageNumber: storyPageNumber,
      chapterNumber: slice.chapterNumber,
      chapterTitle: slice.chapterTitle,
      shortTitle: slice.shortTitle,
      act: slice.act,
      isChapterStart: slice.isChapterStart,
      paragraphs: slice.paragraphs,
      debutCharacterIds: debutChars.map((c) => c.id),
      debutCharacterNames: debutChars.map((c) => c.name),
    });

    // POST-ARMOR REVEAL:
    // Show Adamu's armored Imhullu form strictly AFTER the story page where he dons the armor.
    if (i === adamuArmorSliceIndex && ozanCharacter && adamuArmoredForm?.imageUrl) {
      totalCharacterPlates += 1;
      const armorPlatePageNumber = pages.length + 1;
      pages.push({
        kind: 'character-plate',
        id: `plate-style-adamu-imhullu-${i}`,
        pageNumber: armorPlatePageNumber,
        chapterNumber: slice.chapterNumber,
        chapterTitle: slice.chapterTitle,
        debutPageNumber: storyPageNumber,
        plateType: 'style-shift',
        characters: [ozanCharacter],
        items: [
          {
            character: ozanCharacter,
            formId: adamuArmoredForm.id,
            formLabel: 'Adamu — İmhullu Zırhı',
            formChapterSpan: adamuArmoredForm.chapterSpan,
            imageUrl: adamuArmoredForm.imageUrl,
          },
        ],
        isMultiCast: false,
      });

      styleShiftPlates.push({
        characterId: ozanCharacter.id,
        characterName: 'Adamu (Zırhlı Form)',
        formId: adamuArmoredForm.id,
        formLabel: 'İmhullu Zırhı',
        chapterNumber: slice.chapterNumber,
        platePageNumber: armorPlatePageNumber,
        imageUrl: adamuArmoredForm.imageUrl,
      });
    }

    // POST-STORY REVEAL SCENES (e.g., Tan & Beste's separate Göbeklitepe armor reveals right after Ch. 18 awakening):
    for (const scene of postSliceScenes) {
      const scenePageNumber = pages.length + 1;
      pages.push({
        kind: 'scene-plate',
        id: `plate-${scene.id}-${i}`,
        pageNumber: scenePageNumber,
        chapterNumber: slice.chapterNumber,
        chapterTitle: slice.chapterTitle,
        title: scene.title,
        caption: '',
        imageUrl: scene.imageUrl,
      });
      scenePlates.push({
        id: scene.id,
        title: scene.title,
        chapterNumber: slice.chapterNumber,
        platePageNumber: scenePageNumber,
        storyPageNumber,
        imageUrl: scene.imageUrl,
      });
    }
  }

  // Final Colophon / Book End Page
  const totalPages = pages.length + 1;
  pages.push({
    kind: 'colophon',
    id: 'ebook-colophon',
    pageNumber: totalPages,
    totalChapters: chapters.length,
    totalCharacters: matchedCharacters.size,
    totalCharacterPlates,
    totalPages,
  });

  const builtChapters = chapters.map((ch) => ({
    chapterNumber: ch.chapterNumber,
    title: ch.title,
    shortTitle: ch.shortTitle,
    act: ch.act,
    startPageNumber: chapterStartPageMap.get(ch.chapterNumber) ?? 4,
  }));

  tocPageAct1.entries = builtChapters.slice(0, midpoint).map((c) => ({
    chapterNumber: c.chapterNumber,
    shortTitle: c.shortTitle,
    pageNumber: c.startPageNumber,
  }));

  tocPageAct2.entries = builtChapters.slice(midpoint).map((c) => ({
    chapterNumber: c.chapterNumber,
    shortTitle: c.shortTitle,
    pageNumber: c.startPageNumber,
  }));

  return {
    pages,
    chapters: builtChapters,
    characterDebuts,
    styleShiftPlates,
    scenePlates,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPublishableBookHtml(
  ebook: BuiltEbook,
  imageDataMap: Record<string, string>
): string {
  const resolveSrc = (url?: string) => {
    if (!url) return '';
    return imageDataMap[url] || url;
  };

  const renderedPages = ebook.pages
    .map((page) => {
      if (page.kind === 'cover') {
        return `
      <section class="book-page cover-page" data-page="${page.pageNumber}">
        <div class="cover-frame">
          <p class="eyebrow">RESİMLİ EL YAZMASI BASIM · ${page.totalChapters} BÖLÜM</p>
          <h1 class="cover-title">${escapeHtml(page.title)}</h1>
          <p class="cover-sub">${escapeHtml(page.subtitle)}</p>
          <div class="cover-art">
            <img src="${resolveSrc(page.coverImageUrl)}" alt="${escapeHtml(page.title)}" />
          </div>
          <p class="cover-footer">Anunnaki Mirası · Derinkuyu · Göbeklitepe</p>
        </div>
      </section>`;
      }

      if (page.kind === 'toc') {
        const rows = page.entries
          .map(
            (e) =>
              `<li><span class="toc-num">Bölüm ${e.chapterNumber}</span><span class="toc-title">${escapeHtml(
                e.shortTitle
              )}</span><span class="toc-page">s. ${e.pageNumber}</span></li>`
          )
          .join('');
        return `
      <section class="book-page toc-page" data-page="${page.pageNumber}">
        <p class="running-head">UYUYAN KAN</p>
        <h2 class="chapter-heading">${escapeHtml(page.heading)}</h2>
        <p class="toc-sub">${escapeHtml(page.subtitle)}</p>
        <ul class="toc-list">${rows}</ul>
        <p class="page-folio">${page.pageNumber}</p>
      </section>`;
      }

      if (page.kind === 'character-plate') {
        const cards = page.items
          .map((item) => {
            const ch = item.character;
            const imgUrl = item.imageUrl || ch.portraitUrl;
            const img = imgUrl
              ? `<img src="${resolveSrc(imgUrl)}" alt="" />`
              : '';
            return `<div class="plate-image-slot">${img}</div>`;
          })
          .join('');
        return `
      <section class="book-page plate-page image-only-plate" data-page="${page.pageNumber}" data-plate-type="character">
        <div class="plate-grid ${page.isMultiCast ? 'multi' : 'single'}">${cards}</div>
      </section>`;
      }

      if (page.kind === 'scene-plate') {
        return `
      <section class="book-page plate-page image-only-plate" data-page="${page.pageNumber}" data-plate-type="scene">
        <div class="plate-grid single">
          <div class="plate-image-slot"><img src="${resolveSrc(page.imageUrl)}" alt="" /></div>
        </div>
      </section>`;
      }

      if (page.kind === 'story') {
        const heading = page.isChapterStart
          ? `<h2 class="chapter-heading">${escapeHtml(page.chapterTitle)}</h2>`
          : '';
        const body = page.paragraphs
          .map((p) => `<p class="story-p">${escapeHtml(p)}</p>`)
          .join('');
        return `
      <section class="book-page story-page" data-page="${page.pageNumber}">
        <p class="running-head">${escapeHtml(page.act)} · ${escapeHtml(page.chapterTitle)}</p>
        ${heading}
        <div class="story-body">${body}</div>
        <p class="page-folio">${page.pageNumber}</p>
      </section>`;
      }

      return `
      <section class="book-page colophon-page" data-page="${page.pageNumber}">
        <h2 class="chapter-heading">Son Söz &amp; Yayın Künyesi</h2>
        <p class="story-p">Uyuyan Kan — ${page.totalChapters} Bölüm, ${page.totalCharacters} karakter portresi ve el yazması tipografiyle dijital ve basılı yayın için derlenmiştir.</p>
        <p class="page-folio">${page.pageNumber}</p>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Uyuyan Kan — Resimli El Yazması E-Kitap</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet" />
  <style>
    @page { size: A5 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #141210; color: #241c15; font-family: 'Caveat', Georgia, cursive; }
    .toolbar { position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; background: #1c1917; color: #f6efe2; border-bottom: 1px solid #322c26; font-family: system-ui, sans-serif; font-size: 13px; }
    .toolbar button { background: #2563eb; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
    .book-wrapper { max-width: 780px; margin: 28px auto; display: flex; flex-direction: column; gap: 28px; padding: 0 16px 64px; }
    .book-page { position: relative; background: linear-gradient(135deg, #f8f1e4 0%, #efe3cc 100%); min-height: 920px; padding: 54px 56px 64px; border-radius: 6px; box-shadow: 0 24px 60px rgba(0,0,0,0.45); page-break-after: always; break-after: page; }
    .cover-page { background: linear-gradient(160deg, #171412 0%, #0d0c10 100%); color: #f6efe2; display: flex; align-items: center; justify-content: center; text-align: center; }
    .cover-frame { border: 1px solid rgba(212,162,76,0.45); padding: 40px 32px; width: 100%; }
    .eyebrow { font-family: 'Cormorant Garamond', serif; letter-spacing: 0.2em; font-size: 12px; color: #d4a24c; margin: 0 0 12px; }
    .cover-title { font-size: 72px; line-height: 1; margin: 0 0 8px; color: #f8f1e4; }
    .cover-sub { font-size: 26px; color: #d6cbb8; margin: 0 0 28px; }
    .cover-art img { width: 100%; max-height: 420px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(212,162,76,0.35); }
    .cover-footer { margin-top: 24px; font-family: 'Cormorant Garamond', serif; letter-spacing: 0.14em; font-size: 13px; color: #a89984; }
    .running-head { font-family: 'Cormorant Garamond', serif; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #7a6650; border-bottom: 1px solid rgba(122,102,80,0.28); padding-bottom: 8px; margin: 0 0 22px; text-align: center; }
    .chapter-heading { font-size: 38px; line-height: 1.15; margin: 0 0 18px; color: #1f1610; text-align: center; }
    .story-p { font-size: 24px; line-height: 1.58; margin: 0 0 16px; text-indent: 1.2em; }
    .toc-sub { text-align: center; font-size: 21px; color: #6e5943; margin: 0 0 20px; }
    .toc-list { list-style: none; padding: 0; margin: 0; }
    .toc-list li { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px dashed rgba(122,102,80,0.3); font-size: 22px; }
    .toc-num { font-weight: 700; min-width: 90px; }
    .toc-title { flex: 1; }
    .image-only-plate { display: flex; align-items: center; justify-content: center; padding: 34px; }
    .plate-grid { display: grid; gap: 14px; width: 100%; height: 100%; }
    .plate-grid.single { grid-template-columns: 1fr; }
    .plate-grid.multi { grid-template-columns: repeat(2, 1fr); }
    .plate-image-slot { overflow: hidden; border-radius: 4px; background: #0d0e12; }
    .plate-image-slot img { width: 100%; height: 100%; max-height: 820px; object-fit: cover; object-position: 50% 15%; display: block; }
    .plate-grid.multi .plate-image-slot img { max-height: 390px; }
    .page-folio { position: absolute; bottom: 24px; left: 0; right: 0; text-align: center; font-family: 'Cormorant Garamond', serif; font-size: 14px; color: #7a6650; margin: 0; }
    @media print {
      body { background: #fff; }
      .toolbar { display: none; }
      .book-wrapper { max-width: none; margin: 0; padding: 0; gap: 0; }
      .book-page { min-height: 100vh; box-shadow: none; border-radius: 0; padding: 12mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>Uyuyan Kan</strong> · Resimli El Yazması E-Kitap (${ebook.pages.length} Sayfa)</span>
    <button onclick="window.print()">PDF / Baskı Olarak Kaydet</button>
  </div>
  <main class="book-wrapper">${renderedPages}</main>
</body>
</html>`;
}
