import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ART_DIRECTION_PRESETS,
  INITIAL_CHARACTERS,
  NARRATIVE_SCENARIOS,
  STYLE_REFERENCE_FRAMES,
} from '../data/uyuyanKanData';
import {
  compileContinuityPrompt,
  filterCharacters,
  mergeCharactersWithDefaults,
  resolveScenarioSetup,
  validateImageRequest,
  validateVideoRequest,
} from './continuity';

test('filterCharacters handles faction filtering and Turkish diacritics accurately', () => {
  const bloodline = filterCharacters(INITIAL_CHARACTERS, 'bloodline', '');
  assert.equal(bloodline.length, 3);
  assert.deepEqual(
    bloodline.map((c) => c.id),
    ['ozan-adamu', 'tan', 'beste']
  );

  const inannaSearch = filterCharacters(INITIAL_CHARACTERS, 'all', 'inanna');
  assert.ok(inannaSearch.some((c) => c.id === 'inanna'));

  const tugceSearch = filterCharacters(INITIAL_CHARACTERS, 'all', 'Tugce');
  assert.ok(tugceSearch.some((c) => c.id === 'tugce'));

  const alperSearch = filterCharacters(INITIAL_CHARACTERS, 'all', 'Alper');
  assert.equal(alperSearch.length, 1);
  assert.equal(alperSearch[0].id, 'general-alper');
});

test('compileContinuityPrompt includes art style, locked style frames, selected form, custom overrides, and guardrails', () => {
  const modifiedCharacters = INITIAL_CHARACTERS.map((char) =>
    char.id === 'ozan-adamu'
      ? { ...char, customTraitOverrides: 'Subtle crescent scar above left eyebrow' }
      : char
  );

  const prompt = compileContinuityPrompt({
    mode: 'image',
    artDirection: ART_DIRECTION_PRESETS['mythic-neo-noir'],
    characters: modifiedCharacters,
    selectedCharacterIds: ['ozan-adamu', 'sirius'],
    characterFormMap: {
      'ozan-adamu': 'adamu-imhullu',
      sirius: 'sirius-lion',
    },
    referenceFrames: STYLE_REFERENCE_FRAMES,
    selectedReferenceFrameIds: ['ref-obsidian-awakening', 'ref-sirius-sanctuary'],
    sceneAction: 'Adamu kneels beside the colossal black lion Sirius under a twilight monolith.',
  });

  assert.match(prompt, /\[MASTER ART STYLE & UNIFORM LIGHTING\]/);
  assert.match(prompt, /Obsidian Awakening/);
  assert.match(prompt, /Sirius & The T-Pillars/);
  assert.match(prompt, /Subtle crescent scar above left eyebrow/);
  assert.match(prompt, /single pure white tuft of fur dead-center/i);
  assert.match(prompt, /Adamu kneels beside the colossal black lion Sirius/);
});

test('compileContinuityPrompt includes cinematography motion directive in video mode', () => {
  const prompt = compileContinuityPrompt({
    mode: 'video',
    artDirection: ART_DIRECTION_PRESETS['mythic-neo-noir'],
    characters: INITIAL_CHARACTERS,
    selectedCharacterIds: ['tan', 'beste'],
    characterFormMap: { tan: 'tan-ascended', beste: 'beste-ascended' },
    referenceFrames: STYLE_REFERENCE_FRAMES,
    selectedReferenceFrameIds: ['ref-gobeklitepe-ascension'],
    sceneAction: 'Tan opens a pitch-black spatial rift while Beste projects a crystal dome.',
    cameraMovement: 'Slow orbital crane circling both heroes.',
  });

  assert.match(prompt, /\[CINEMATOGRAPHY & MOTION DIRECTIVE\]/);
  assert.match(prompt, /Slow orbital crane circling both heroes\./);
});

test('resolveScenarioSetup resolves valid characters, era forms, and fallback reference frames', () => {
  const siriusScenario = NARRATIVE_SCENARIOS.find((s) => s.id === 'sc-ch63-sirius');
  assert.ok(siriusScenario);

  const resolved = resolveScenarioSetup(
    siriusScenario,
    INITIAL_CHARACTERS,
    STYLE_REFERENCE_FRAMES
  );
  assert.deepEqual(resolved.characterIds, ['tugce', 'sirius', 'tan', 'beste']);
  assert.equal(resolved.characterFormMap.sirius, 'sirius-lion');
  assert.equal(resolved.characterFormMap.tugce, 'tugce-derinkuyu');
  assert.deepEqual(resolved.referenceFrameIds, ['ref-sirius-sanctuary']);
});

test('validateImageRequest enforces 1K, 2K, 4K sizes and valid prompt', () => {
  assert.equal(
    validateImageRequest({ prompt: 'A dramatic scene at Gobeklitepe', imageSize: '1K', aspectRatio: '16:9' }).valid,
    true
  );
  assert.equal(
    validateImageRequest({ prompt: 'A dramatic scene at Gobeklitepe', imageSize: '2K', aspectRatio: '3:4' }).valid,
    true
  );
  assert.equal(
    validateImageRequest({ prompt: 'A dramatic scene at Gobeklitepe', imageSize: '4K', aspectRatio: '1:1' }).valid,
    true
  );
  assert.equal(
    validateImageRequest({ prompt: 'A dramatic scene at Gobeklitepe', imageSize: '8K', aspectRatio: '16:9' }).valid,
    false
  );
  assert.equal(
    validateImageRequest({ prompt: 'short', imageSize: '2K', aspectRatio: '16:9' }).valid,
    false
  );
});

test('validateVideoRequest enforces 16:9 and 9:16 aspect ratios strictly', () => {
  assert.equal(
    validateVideoRequest({ prompt: 'Camera tracks Tan slicing a spatial rift', aspectRatio: '16:9', duration: '10s', resolution: '720p' }).valid,
    true
  );
  assert.equal(
    validateVideoRequest({ prompt: 'Vertical portrait shot of Inanna rising', aspectRatio: '9:16', duration: '8s', resolution: '1080p' }).valid,
    true
  );
  assert.equal(
    validateVideoRequest({ prompt: 'Square video attempt', aspectRatio: '1:1', duration: '10s' }).valid,
    false
  );
});

test('mergeCharactersWithDefaults upgrades stale bundled image paths while preserving user data URLs and custom notes', () => {
  const customDataUrl = 'data:image/png;base64,AAAA';
  const stalePersisted = INITIAL_CHARACTERS.map((char) => {
    if (char.id === 'tugce') {
      return {
        ...char,
        customTraitOverrides: 'Keep pale-blue cardigan',
        forms: char.forms.map((f) =>
          f.id === 'tugce-act1'
            ? { ...f, imageUrl: '/src/assets/images/char_tugce_portrait_1796508355113.jpg' }
            : f
        ),
      };
    }
    if (char.id === 'inanna') {
      return {
        ...char,
        portraitUrl: customDataUrl,
        forms: char.forms.map((f, idx) => (idx === 0 ? { ...f, imageUrl: customDataUrl } : f)),
      };
    }
    return char;
  });

  const merged = mergeCharactersWithDefaults(stalePersisted, INITIAL_CHARACTERS);
  const tugce = merged.find((c) => c.id === 'tugce');
  const tugceAct1 = tugce?.forms.find((f) => f.id === 'tugce-act1');
  const tugceDerinkuyu = tugce?.forms.find((f) => f.id === 'tugce-derinkuyu');
  assert.match(tugceAct1?.imageUrl ?? '', /char_tugce_young/);
  assert.match(tugceDerinkuyu?.imageUrl ?? '', /char_tugce_portrait/);
  assert.equal(tugce?.customTraitOverrides, 'Keep pale-blue cardigan');

  const inanna = merged.find((c) => c.id === 'inanna');
  assert.equal(inanna?.portraitUrl, customDataUrl);
  assert.equal(inanna?.forms[0]?.imageUrl, customDataUrl);
});
