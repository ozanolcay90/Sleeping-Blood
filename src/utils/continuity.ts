import type {
  CharacterFaction,
  CharacterProfile,
  ImageAspectRatio,
  ImageSize,
  MasterArtDirection,
  NarrativeScenario,
  StyleReferenceFrame,
  VideoAspectRatio,
  VideoDuration,
  VideoResolution,
} from '../types/continuity';

const VALID_IMAGE_SIZES: ReadonlySet<ImageSize> = new Set(['1K', '2K', '4K']);
const VALID_IMAGE_ASPECTS: ReadonlySet<ImageAspectRatio> = new Set([
  '16:9',
  '4:3',
  '1:1',
  '3:4',
  '9:16',
]);
const VALID_VIDEO_ASPECTS: ReadonlySet<VideoAspectRatio> = new Set(['16:9', '9:16']);
const VALID_VIDEO_DURATIONS: ReadonlySet<VideoDuration> = new Set(['5s', '8s', '10s', '15s']);
const VALID_VIDEO_RESOLUTIONS: ReadonlySet<VideoResolution> = new Set(['720p', '1080p']);

export function normalizeTurkishText(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .trim();
}

export function filterCharacters(
  characters: CharacterProfile[],
  faction: CharacterFaction | 'all',
  query: string
): CharacterProfile[] {
  const normQuery = normalizeTurkishText(query);
  return characters.filter((character) => {
    if (faction !== 'all' && character.faction !== faction) {
      return false;
    }
    if (!normQuery) {
      return true;
    }
    const searchable = normalizeTurkishText(
      [
        character.name,
        character.epithet,
        character.roleSummary,
        character.profileSummary,
        character.chapterSpan,
        character.customTraitOverrides,
        ...character.forms.map((f) => `${f.label} ${f.attire} ${f.weaponsAndArtifacts}`),
      ].join(' ')
    );
    return searchable.includes(normQuery);
  });
}

export interface CompilePromptInput {
  mode: 'image' | 'video';
  artDirection: MasterArtDirection;
  characters: CharacterProfile[];
  selectedCharacterIds: string[];
  characterFormMap: Record<string, string>;
  referenceFrames: StyleReferenceFrame[];
  selectedReferenceFrameIds: string[];
  sceneAction: string;
  cameraMovement?: string;
}

export function compileContinuityPrompt(input: CompilePromptInput): string {
  const {
    mode,
    artDirection,
    characters,
    selectedCharacterIds,
    characterFormMap,
    referenceFrames,
    selectedReferenceFrameIds,
    sceneAction,
    cameraMovement,
  } = input;

  const activeCharacters = selectedCharacterIds
    .map((id) => characters.find((c) => c.id === id))
    .filter((c): c is CharacterProfile => Boolean(c));

  const activeFrames = selectedReferenceFrameIds
    .map((id) => referenceFrames.find((f) => f.id === id))
    .filter((f): f is StyleReferenceFrame => Boolean(f));

  const sections: string[] = [];

  sections.push(
    `[MASTER ART STYLE & UNIFORM LIGHTING]\nArt Style: ${artDirection.artStyle}\nLighting: ${artDirection.lightingDirective}\nCamera Grammar: ${artDirection.cameraGrammar}\nColor Grading: ${artDirection.colorGrading}\nContinuity Mandate: ${artDirection.continuityMandate}`
  );

  if (activeFrames.length > 0) {
    const frameSummary = activeFrames
      .map(
        (frame, index) =>
          `Ref ${index + 1} ("${frame.title}", ${frame.chapterRef}): match lighting (${frame.lightingProfile}), lens feel (${frame.cameraSpec}), and palette (${frame.colorKeys.join(', ')})`
      )
      .join('\n');
    sections.push(
      `[STYLE REFERENCE FRAMES — STRICT VISUAL CONTINUITY]\nMatch exact art style, color grading, film grain, lighting temperature, and character likeness from the attached reference images:\n${frameSummary}`
    );
  }

  if (activeCharacters.length > 0) {
    const castBlocks = activeCharacters.map((char) => {
      const formId = characterFormMap[char.id];
      const activeForm =
        char.forms.find((f) => f.id === formId) ?? char.forms[0];
      const guardrails = char.styleGuide.negativeGuardrails.join(' ');
      const customLine = char.customTraitOverrides.trim()
        ? `\n  - User Continuity Override: ${char.customTraitOverrides.trim()}`
        : '';
      return `• ${char.name} (${activeForm.label}, ${activeForm.chapterSpan}):
  - Proportions & Face: ${char.styleGuide.proportionsAndFace}
  - Eyes & Expression: ${char.styleGuide.eyesAndExpression}
  - Appearance: ${activeForm.appearance}
  - Attire & Materials: ${activeForm.attire}
  - Weapons & Artifacts: ${activeForm.weaponsAndArtifacts}
  - Character Lighting Cue: ${activeForm.lightingCue}
  - Palette Locks: ${char.styleGuide.colorPalette.map((s) => `${s.name} ${s.hex}`).join(', ')}
  - Do-Not-Drift Locks: ${guardrails}${customLine}`;
    });
    sections.push(`[CHARACTER CONTINUITY PROFILES]\n${castBlocks.join('\n\n')}`);
  }

  const trimmedScene = sceneAction.trim();
  if (trimmedScene) {
    sections.push(`[NARRATIVE SCENE ACTION]\n${trimmedScene}`);
  }

  if (mode === 'video' && cameraMovement?.trim()) {
    sections.push(
      `[CINEMATOGRAPHY & MOTION DIRECTIVE]\n${cameraMovement.trim()} Maintain unbroken costume, lighting, and facial continuity from first frame to final frame.`
    );
  }

  if (artDirection.negativeStyleLocks.trim()) {
    sections.push(`[STRICT CONTINUITY EXCLUSIONS]\n${artDirection.negativeStyleLocks.trim()}`);
  }

  return sections.join('\n\n');
}

export interface ResolvedScenarioSetup {
  characterIds: string[];
  characterFormMap: Record<string, string>;
  referenceFrameIds: string[];
  scenePrompt: string;
  cameraMovement: string;
}

export function resolveScenarioSetup(
  scenario: NarrativeScenario,
  characters: CharacterProfile[],
  frames: StyleReferenceFrame[]
): ResolvedScenarioSetup {
  const validCharIds = scenario.characterIds.filter((id) =>
    characters.some((c) => c.id === id)
  );
  const resolvedFormMap: Record<string, string> = {};
  for (const charId of validCharIds) {
    const character = characters.find((c) => c.id === charId);
    if (!character) continue;
    const requestedFormId = scenario.characterFormMap[charId];
    const hasForm = character.forms.some((f) => f.id === requestedFormId);
    resolvedFormMap[charId] = hasForm
      ? requestedFormId
      : (character.forms[0]?.id ?? '');
  }

  const validFrameIds = scenario.recommendedFrameIds.filter((id) =>
    frames.some((f) => f.id === id)
  );
  const fallbackFrames =
    validFrameIds.length > 0
      ? validFrameIds
      : frames.filter((f) => f.lockedByDefault).map((f) => f.id);

  return {
    characterIds: validCharIds,
    characterFormMap: resolvedFormMap,
    referenceFrameIds: fallbackFrames,
    scenePrompt: scenario.scenePrompt,
    cameraMovement: scenario.cameraMovement,
  };
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageRequest(params: {
  prompt: string;
  imageSize: string;
  aspectRatio: string;
}): ValidationResult {
  if (!params.prompt || params.prompt.trim().length < 8) {
    return { valid: false, error: 'Please provide a descriptive scene prompt (at least 8 characters).' };
  }
  if (!VALID_IMAGE_SIZES.has(params.imageSize as ImageSize)) {
    return { valid: false, error: 'Image size must be 1K, 2K, or 4K.' };
  }
  if (!VALID_IMAGE_ASPECTS.has(params.aspectRatio as ImageAspectRatio)) {
    return { valid: false, error: 'Unsupported image aspect ratio.' };
  }
  return { valid: true };
}

export function validateVideoRequest(params: {
  prompt: string;
  aspectRatio: string;
  duration?: string;
  resolution?: string;
}): ValidationResult {
  if (!params.prompt || params.prompt.trim().length < 8) {
    return { valid: false, error: 'Please provide a descriptive motion prompt (at least 8 characters).' };
  }
  if (!VALID_VIDEO_ASPECTS.has(params.aspectRatio as VideoAspectRatio)) {
    return { valid: false, error: 'Video aspect ratio must be 16:9 (landscape) or 9:16 (portrait).' };
  }
  if (params.duration && !VALID_VIDEO_DURATIONS.has(params.duration as VideoDuration)) {
    return { valid: false, error: 'Unsupported video duration.' };
  }
  if (params.resolution && !VALID_VIDEO_RESOLUTIONS.has(params.resolution as VideoResolution)) {
    return { valid: false, error: 'Unsupported video resolution.' };
  }
  return { valid: true };
}

function isUserCustomImageUrl(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('data:') || url.startsWith('blob:') || /^https?:\/\//i.test(url);
}

/**
 * Merges persisted localStorage characters with the latest canonical INITIAL_CHARACTERS.
 * - Always upgrades stale bundled asset paths (/src/assets/images/...) to the latest defaults.
 * - Preserves user-generated or uploaded custom images (data:, blob:, http(s):) and text edits.
 * - Appends any newly added default characters or forms missing from older localStorage snapshots.
 */
export function mergeCharactersWithDefaults(
  persistedChars: CharacterProfile[] | undefined,
  defaults: CharacterProfile[]
): CharacterProfile[] {
  if (!persistedChars || persistedChars.length === 0) return defaults;
  const defaultById = new Map(defaults.map((c) => [c.id, c]));

  const merged = persistedChars.map((char) => {
    const def = defaultById.get(char.id);
    if (!def) return char;

    const defFormById = new Map(def.forms.map((f) => [f.id, f]));
    const persistedFormIds = new Set(char.forms.map((f) => f.id));

    const mergedForms = char.forms.map((form) => {
      const defForm = defFormById.get(form.id);
      if (!defForm) return form;
      return {
        ...form,
        debutChapter: defForm.debutChapter ?? form.debutChapter,
        imageUrl: isUserCustomImageUrl(form.imageUrl)
          ? form.imageUrl
          : (defForm.imageUrl || form.imageUrl),
      };
    });

    for (const defForm of def.forms) {
      if (!persistedFormIds.has(defForm.id)) {
        mergedForms.push(defForm);
      }
    }

    return {
      ...char,
      portraitUrl: isUserCustomImageUrl(char.portraitUrl)
        ? char.portraitUrl
        : (def.portraitUrl || char.portraitUrl),
      portraitCrop: def.portraitCrop || char.portraitCrop,
      forms: mergedForms,
    };
  });

  // Append any newly added default characters not present in older localStorage
  const persistedIds = new Set(persistedChars.map((c) => c.id));
  for (const def of defaults) {
    if (!persistedIds.has(def.id)) {
      merged.push(def);
    }
  }
  return merged;
}

