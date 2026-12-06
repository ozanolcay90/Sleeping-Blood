export type CharacterFaction =
  | 'bloodline'
  | 'anunnaki'
  | 'humanity'
  | 'adversaries';

export type StudioTab = 'ebook' | 'overview' | 'characters' | 'style-guide' | 'scenarios' | 'studio';

export type ImageSize = '1K' | '2K' | '4K';
export type ImageQualityMode = 'fast' | 'pro';
export type ImageAspectRatio = '16:9' | '4:3' | '1:1' | '3:4' | '9:16';
export type VideoAspectRatio = '16:9' | '9:16';
export type VideoDuration = '5s' | '8s' | '10s' | '15s';
export type VideoResolution = '720p' | '1080p';

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface CharacterForm {
  id: string;
  label: string;
  chapterSpan: string;
  debutChapter?: number;
  imageUrl?: string;
  appearance: string;
  attire: string;
  weaponsAndArtifacts: string;
  lightingCue: string;
}

export interface CharacterStyleGuide {
  proportionsAndFace: string;
  eyesAndExpression: string;
  hairAndSilhouette: string;
  materialPalette: string;
  negativeGuardrails: string[];
  colorPalette: ColorSwatch[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  epithet: string;
  faction: CharacterFaction;
  actSpan: string;
  chapterSpan: string;
  roleSummary: string;
  profileSummary: string;
  portraitUrl?: string;
  portraitCrop?: string;
  monogramSigil: 'wolf' | 'star' | 'hearth' | 'scythe' | 'storm' | 'rift' | 'crystal' | 'lion' | 'serpent' | 'throne' | 'shield' | 'cosmos';
  accentHex: string;
  forms: CharacterForm[];
  styleGuide: CharacterStyleGuide;
  customTraitOverrides: string;
}

export interface StyleReferenceFrame {
  id: string;
  title: string;
  subtitle: string;
  chapterRef: string;
  imageUrl: string;
  lightingProfile: string;
  cameraSpec: string;
  colorKeys: string[];
  lockedByDefault: boolean;
  isCustom?: boolean;
}

export interface MasterArtDirection {
  presetId: string;
  artStyle: string;
  lightingDirective: string;
  cameraGrammar: string;
  colorGrading: string;
  continuityMandate: string;
  negativeStyleLocks: string;
}

export interface NarrativeScenario {
  id: string;
  chapterLabel: string;
  act: 'Act I' | 'Act II';
  title: string;
  location: string;
  atmosphere: string;
  summary: string;
  characterIds: string[];
  characterFormMap: Record<string, string>;
  recommendedFrameIds: string[];
  scenePrompt: string;
  cameraMovement: string;
}

export interface GeneratedMediaItem {
  id: string;
  kind: 'image' | 'video';
  createdAt: string;
  title: string;
  prompt: string;
  mediaUrl: string;
  mimeType: string;
  aspectRatio: string;
  imageSize?: ImageSize;
  duration?: VideoDuration;
  resolution?: VideoResolution;
  characterIds: string[];
  referenceFrameIds: string[];
}
