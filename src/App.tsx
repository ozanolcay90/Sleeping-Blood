import { useEffect, useState } from 'react';
import {
  ART_DIRECTION_PRESETS,
  INITIAL_CHARACTERS,
  NARRATIVE_SCENARIOS,
  STYLE_REFERENCE_FRAMES,
} from './data/uyuyanKanData';
import type {
  CharacterProfile,
  GeneratedMediaItem,
  MasterArtDirection,
  NarrativeScenario,
  StudioTab,
  StyleReferenceFrame,
} from './types/continuity';
import {
  compileContinuityPrompt,
  mergeCharactersWithDefaults,
  resolveScenarioSetup,
} from './utils/continuity';
import { TopBar } from './components/TopBar';
import { HeroOverview } from './components/HeroOverview';
import { CharactersPanel } from './components/CharactersPanel';
import { CharacterBibleModal } from './components/CharacterBibleModal';
import { AddCharacterModal } from './components/AddCharacterModal';
import { StyleGuidePanel } from './components/StyleGuidePanel';
import { ScenariosPanel } from './components/ScenariosPanel';
import { RenderStudio } from './components/RenderStudio';
import { EbookReader } from './components/EbookReader';

const STORAGE_KEY = 'uyuyan_kan_continuity_studio_v2';

interface PersistedState {
  characters?: CharacterProfile[];
  artDirection?: MasterArtDirection;
  referenceFrames?: StyleReferenceFrame[];
  scenarios?: NarrativeScenario[];
  generatedItems?: GeneratedMediaItem[];
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

export default function App() {
  const [persisted] = useState<PersistedState>(() =>
    typeof window !== 'undefined' ? loadPersistedState() : {}
  );

  const [activeTab, setActiveTab] = useState<StudioTab>('ebook');
  const [characters, setCharacters] = useState<CharacterProfile[]>(() =>
    mergeCharactersWithDefaults(persisted.characters, INITIAL_CHARACTERS)
  );
  const [artDirection, setArtDirection] = useState<MasterArtDirection>(
    persisted.artDirection ?? ART_DIRECTION_PRESETS['mythic-neo-noir']
  );
  const [referenceFrames, setReferenceFrames] = useState<StyleReferenceFrame[]>(
    persisted.referenceFrames && persisted.referenceFrames.length > 0
      ? persisted.referenceFrames
      : STYLE_REFERENCE_FRAMES
  );
  const [scenarios, setScenarios] = useState<NarrativeScenario[]>(
    persisted.scenarios && persisted.scenarios.length > 0
      ? persisted.scenarios
      : NARRATIVE_SCENARIOS
  );
  const [generatedItems, setGeneratedItems] = useState<GeneratedMediaItem[]>(
    persisted.generatedItems ?? []
  );

  // Active Studio Composition State
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>([
    'ozan-adamu',
    'inanna',
  ]);
  const [characterFormMap, setCharacterFormMap] = useState<Record<string, string>>({
    'ozan-adamu': 'adamu-imhullu',
    inanna: 'inanna-regal',
  });
  const [lockedFrameIds, setLockedFrameIds] = useState<string[]>(
    STYLE_REFERENCE_FRAMES.filter((f) => f.lockedByDefault).map((f) => f.id)
  );
  const [sceneAction, setSceneAction] = useState<string>(
    NARRATIVE_SCENARIOS[2].scenePrompt
  );
  const [cameraMovement, setCameraMovement] = useState<string>(
    NARRATIVE_SCENARIOS[2].cameraMovement
  );

  // Modals
  const [inspectingCharacterId, setInspectingCharacterId] = useState<string | null>(
    null
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Persist user edits safely (strip giant base64 media items if localStorage fills up)
  useEffect(() => {
    try {
      const payload: PersistedState = {
        characters,
        artDirection,
        referenceFrames: referenceFrames.slice(0, 10),
        scenarios,
        generatedItems: generatedItems.slice(0, 6),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ characters, artDirection, scenarios })
        );
      } catch {
        // Ignore storage quota overflow gracefully
      }
    }
  }, [characters, artDirection, referenceFrames, scenarios, generatedItems]);

  const inspectingCharacter =
    characters.find((c) => c.id === inspectingCharacterId) ?? null;

  const handleToggleCast = (characterId: string) => {
    setSelectedCharacterIds((prev) =>
      prev.includes(characterId)
        ? prev.filter((id) => id !== characterId)
        : [...prev, characterId]
    );
  };

  const handleToggleLockFrame = (frameId: string) => {
    setLockedFrameIds((prev) => {
      if (prev.includes(frameId)) {
        return prev.filter((id) => id !== frameId);
      }
      if (prev.length >= 6) {
        return [...prev.slice(1), frameId];
      }
      return [...prev, frameId];
    });
  };

  const handleUpdateCharacter = (updated: CharacterProfile) => {
    setCharacters((prev) =>
      prev.map((char) => (char.id === updated.id ? updated : char))
    );
  };

  const handleAddCharacters = (newChars: CharacterProfile[]) => {
    setCharacters((prev) => [...newChars, ...prev]);
    setSelectedCharacterIds((prev) => [
      ...new Set([...newChars.map((c) => c.id), ...prev]),
    ]);
  };

  const handleLoadScenario = (scenario: NarrativeScenario) => {
    const resolved = resolveScenarioSetup(scenario, characters, referenceFrames);
    setSelectedCharacterIds(resolved.characterIds);
    setCharacterFormMap((prev) => ({ ...prev, ...resolved.characterFormMap }));
    setLockedFrameIds(resolved.referenceFrameIds);
    setSceneAction(resolved.scenePrompt);
    setCameraMovement(resolved.cameraMovement);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRenderSingleCharacter = (characterId: string, formId: string) => {
    setSelectedCharacterIds([characterId]);
    setCharacterFormMap((prev) => ({ ...prev, [characterId]: formId }));
    const char = characters.find((c) => c.id === characterId);
    const form = char?.forms.find((f) => f.id === formId) ?? char?.forms[0];
    if (char && form) {
      setSceneAction(
        `Cinematic character continuity keyframe of ${char.name} (${form.label}): ${form.appearance} Wearing ${form.attire}`
      );
    }
    setInspectingCharacterId(null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateFormPortrait = async (
    characterId: string,
    formId: string,
    customReferenceDataUrl?: string
  ): Promise<string> => {
    const char = characters.find((c) => c.id === characterId);
    if (!char) throw new Error('Karakter bulunamadı.');
    const form = char.forms.find((f) => f.id === formId) ?? char.forms[0];
    if (!form) throw new Error('Karakter stili bulunamadı.');

    const referenceDirective = customReferenceDataUrl
      ? 'Strictly preserve the exact facial features, expression, silhouette, hair, and iconic attire from the uploaded reference photograph while rendering it in the unified dark-mythic cinematic art style of Uyuyan Kan.'
      : '';

    const prompt = compileContinuityPrompt({
      mode: 'image',
      artDirection,
      characters: [char],
      selectedCharacterIds: [char.id],
      characterFormMap: { [char.id]: form.id },
      referenceFrames,
      selectedReferenceFrameIds: lockedFrameIds.slice(0, 2),
      sceneAction: `Vertical 3:4 cinematic character portrait of ${char.name} in their "${form.label}" era (${form.chapterSpan}). ${referenceDirective} Appearance: ${form.appearance} Attire: ${form.attire} Artifacts: ${form.weaponsAndArtifacts} Lighting: ${form.lightingCue} Leave generous headroom above the head so the face and crown are never cropped. No text, no watermark.`,
    });

    const refUrls = [
      ...(customReferenceDataUrl ? [customReferenceDataUrl] : []),
      ...(!customReferenceDataUrl && char.portraitUrl ? [char.portraitUrl] : []),
      ...lockedFrameIds
        .map((id) => referenceFrames.find((f) => f.id === id)?.imageUrl)
        .filter((u): u is string => Boolean(u)),
    ].slice(0, 2);

    const res = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        aspectRatio: '3:4',
        qualityMode: 'fast',
        referenceImages: refUrls,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.imageUrl) {
      throw new Error(data.error || 'Hızlı stil fotoğrafı üretilemedi.');
    }

    const generatedUrl = String(data.imageUrl);
    setCharacters((prev) =>
      prev.map((c) => {
        if (c.id !== characterId) return c;
        const isFirstForm = c.forms[0]?.id === form.id;
        return {
          ...c,
          portraitUrl:
            customReferenceDataUrl || isFirstForm || !c.portraitUrl
              ? generatedUrl
              : c.portraitUrl,
          forms: c.forms.map((f) =>
            f.id === form.id ? { ...f, imageUrl: generatedUrl } : f
          ),
        };
      })
    );
    return generatedUrl;
  };

  const handleAddCustomReferenceFrame = (frame: StyleReferenceFrame) => {
    setReferenceFrames((prev) => [frame, ...prev]);
    setLockedFrameIds((prev) => [frame.id, ...prev].slice(0, 6));
  };

  const handlePinGeneratedAsReference = (item: GeneratedMediaItem) => {
    if (item.kind !== 'image') return;
    const existing = referenceFrames.find((f) => f.imageUrl === item.mediaUrl);
    if (existing) {
      if (!lockedFrameIds.includes(existing.id)) {
        handleToggleLockFrame(existing.id);
      }
      return;
    }
    const newFrame: StyleReferenceFrame = {
      id: `pinned-${item.id}`,
      title: item.title.slice(0, 32) || 'Pinned Sequence Frame',
      subtitle: 'Pinned from Rendered Sequence for Continuity',
      chapterRef: 'Rendered Ref',
      imageUrl: item.mediaUrl,
      lightingProfile: artDirection.lightingDirective,
      cameraSpec: artDirection.cameraGrammar,
      colorKeys: ['#09090B', '#2563EB', '#EAB308', '#F4F4F5'],
      lockedByDefault: true,
      isCustom: true,
    };
    handleAddCustomReferenceFrame(newFrame);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#F4F4F5]">
      <TopBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1">
        {activeTab === 'ebook' && (
          <EbookReader
            characters={characters}
            referenceFrames={referenceFrames}
            onInspectCharacter={(char) => setInspectingCharacterId(char.id)}
            onOpenStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'overview' && (
          <HeroOverview
            characters={characters}
            referenceFrames={referenceFrames}
            scenarios={scenarios}
            onNavigate={setActiveTab}
            onOpenScenario={handleLoadScenario}
            onSelectCharacter={(char) => setInspectingCharacterId(char.id)}
          />
        )}

        {activeTab === 'characters' && (
          <CharactersPanel
            characters={characters}
            selectedCastIds={selectedCharacterIds}
            onInspectCharacter={(char) => setInspectingCharacterId(char.id)}
            onToggleCast={handleToggleCast}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onOpenStudio={() => setActiveTab('studio')}
            onGenerateFormPortrait={handleGenerateFormPortrait}
          />
        )}

        {activeTab === 'style-guide' && (
          <StyleGuidePanel
            artDirection={artDirection}
            onChangeArtDirection={setArtDirection}
            referenceFrames={referenceFrames}
            lockedFrameIds={lockedFrameIds}
            onToggleLockFrame={handleToggleLockFrame}
            onAddCustomReferenceFrame={handleAddCustomReferenceFrame}
            characters={characters}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenariosPanel
            scenarios={scenarios}
            characters={characters}
            onLoadScenario={handleLoadScenario}
            onAddScenario={(scenario) => setScenarios((prev) => [scenario, ...prev])}
          />
        )}

        {activeTab === 'studio' && (
          <RenderStudio
            characters={characters}
            artDirection={artDirection}
            referenceFrames={referenceFrames}
            scenarios={scenarios}
            selectedCharacterIds={selectedCharacterIds}
            characterFormMap={characterFormMap}
            lockedFrameIds={lockedFrameIds}
            sceneAction={sceneAction}
            cameraMovement={cameraMovement}
            generatedItems={generatedItems}
            onToggleCharacter={handleToggleCast}
            onChangeCharacterForm={(charId, formId) =>
              setCharacterFormMap((prev) => ({ ...prev, [charId]: formId }))
            }
            onToggleReferenceFrame={handleToggleLockFrame}
            onChangeSceneAction={setSceneAction}
            onChangeCameraMovement={setCameraMovement}
            onApplyScenario={handleLoadScenario}
            onAddGeneratedItem={(item) =>
              setGeneratedItems((prev) => [item, ...prev])
            }
            onPinAsReferenceFrame={handlePinGeneratedAsReference}
          />
        )}
      </main>

      <footer className="no-print mt-16 border-t border-[#242731] bg-[#09090B]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#71717A] sm:px-8">
          <p>Uyuyan Kan · Resimli E-Kitap &amp; Visual Continuity Studio</p>
          <p>Source Manuscript: Uyuyan Kan - Yeni (Genişletilmiş · 20 Bölüm)</p>
        </div>
      </footer>

      <CharacterBibleModal
        character={inspectingCharacter}
        onClose={() => setInspectingCharacterId(null)}
        onUpdateCharacter={handleUpdateCharacter}
        onRenderCharacter={handleRenderSingleCharacter}
        onGenerateFormPortrait={handleGenerateFormPortrait}
      />

      <AddCharacterModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddCharacters={handleAddCharacters}
      />
    </div>
  );
}
