import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Pin,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CharacterProfile,
  GeneratedMediaItem,
  ImageAspectRatio,
  ImageQualityMode,
  ImageSize,
  MasterArtDirection,
  NarrativeScenario,
  StyleReferenceFrame,
  VideoAspectRatio,
  VideoDuration,
  VideoResolution,
} from '../types/continuity';
import {
  compileContinuityPrompt,
  validateImageRequest,
  validateVideoRequest,
} from '../utils/continuity';

interface RenderStudioProps {
  characters: CharacterProfile[];
  artDirection: MasterArtDirection;
  referenceFrames: StyleReferenceFrame[];
  scenarios: NarrativeScenario[];
  selectedCharacterIds: string[];
  characterFormMap: Record<string, string>;
  lockedFrameIds: string[];
  sceneAction: string;
  cameraMovement: string;
  generatedItems: GeneratedMediaItem[];
  onToggleCharacter: (id: string) => void;
  onChangeCharacterForm: (characterId: string, formId: string) => void;
  onToggleReferenceFrame: (frameId: string) => void;
  onChangeSceneAction: (value: string) => void;
  onChangeCameraMovement: (value: string) => void;
  onApplyScenario: (scenario: NarrativeScenario) => void;
  onAddGeneratedItem: (item: GeneratedMediaItem) => void;
  onPinAsReferenceFrame: (item: GeneratedMediaItem) => void;
}

const IMAGE_SIZES: ImageSize[] = ['1K', '2K', '4K'];
const IMAGE_ASPECTS: ImageAspectRatio[] = ['16:9', '4:3', '1:1', '3:4', '9:16'];
const VIDEO_ASPECTS: Array<{ value: VideoAspectRatio; label: string }> = [
  { value: '16:9', label: '16:9 Landscape' },
  { value: '9:16', label: '9:16 Portrait' },
];
const VIDEO_DURATIONS: VideoDuration[] = ['5s', '8s', '10s', '15s'];
const VIDEO_RESOLUTIONS: VideoResolution[] = ['720p', '1080p'];

export function RenderStudio({
  characters,
  artDirection,
  referenceFrames,
  scenarios,
  selectedCharacterIds,
  characterFormMap,
  lockedFrameIds,
  sceneAction,
  cameraMovement,
  generatedItems,
  onToggleCharacter,
  onChangeCharacterForm,
  onToggleReferenceFrame,
  onChangeSceneAction,
  onChangeCameraMovement,
  onApplyScenario,
  onAddGeneratedItem,
  onPinAsReferenceFrame,
}: RenderStudioProps) {
  const [renderMode, setRenderMode] = useState<'image' | 'video'>('image');
  const [imageQualityMode, setImageQualityMode] = useState<ImageQualityMode>('fast');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [imageAspectRatio, setImageAspectRatio] = useState<ImageAspectRatio>('16:9');
  const [videoAspectRatio, setVideoAspectRatio] = useState<VideoAspectRatio>('16:9');
  const [videoDuration, setVideoDuration] = useState<VideoDuration>('8s');
  const [videoResolution, setVideoResolution] = useState<VideoResolution>('720p');

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeMediaId, setActiveMediaId] = useState<string>(
    generatedItems[0]?.id ?? ''
  );
  const [showCompiledPrompt, setShowCompiledPrompt] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [pinnedNotice, setPinnedNotice] = useState('');
  const [lightboxItem, setLightboxItem] = useState<GeneratedMediaItem | null>(null);

  const compiledPrompt = useMemo(
    () =>
      compileContinuityPrompt({
        mode: renderMode,
        artDirection,
        characters,
        selectedCharacterIds,
        characterFormMap,
        referenceFrames,
        selectedReferenceFrameIds: lockedFrameIds,
        sceneAction,
        cameraMovement,
      }),
    [
      renderMode,
      artDirection,
      characters,
      selectedCharacterIds,
      characterFormMap,
      referenceFrames,
      lockedFrameIds,
      sceneAction,
      cameraMovement,
    ]
  );

  const activeMedia =
    generatedItems.find((item) => item.id === activeMediaId) ??
    generatedItems[0] ??
    null;

  const activeReferenceUrls = useMemo(
    () =>
      lockedFrameIds
        .map((id) => referenceFrames.find((f) => f.id === id)?.imageUrl)
        .filter((url): url is string => Boolean(url))
        .slice(0, 6),
    [lockedFrameIds, referenceFrames]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const handleGenerate = async () => {
    setErrorMessage('');

    if (renderMode === 'image') {
      const check = validateImageRequest({
        prompt: sceneAction,
        imageSize,
        aspectRatio: imageAspectRatio,
      });
      if (!check.valid) {
        setErrorMessage(check.error || 'Invalid image request.');
        return;
      }

      setIsGenerating(true);
      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: compiledPrompt,
            imageSize,
            qualityMode: imageQualityMode,
            aspectRatio: imageAspectRatio,
            referenceImages: activeReferenceUrls,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Image generation failed.');
        }

        const item: GeneratedMediaItem = {
          id: `img-${Date.now()}`,
          kind: 'image',
          createdAt: new Date().toISOString(),
          title: sceneAction.trim().slice(0, 64) || 'Rendered Scene Still',
          prompt: compiledPrompt,
          mediaUrl: data.imageUrl,
          mimeType: data.mimeType || 'image/png',
          aspectRatio: imageAspectRatio,
          imageSize: imageQualityMode === 'fast' ? '1K' : imageSize,
          characterIds: [...selectedCharacterIds],
          referenceFrameIds: [...lockedFrameIds],
        };
        onAddGeneratedItem(item);
        setActiveMediaId(item.id);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate image.'
        );
      } finally {
        setIsGenerating(false);
      }
    } else {
      const check = validateVideoRequest({
        prompt: sceneAction,
        aspectRatio: videoAspectRatio,
        duration: videoDuration,
        resolution: videoResolution,
      });
      if (!check.valid) {
        setErrorMessage(check.error || 'Invalid video request.');
        return;
      }

      setIsGenerating(true);
      try {
        const res = await fetch('/api/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: compiledPrompt,
            aspectRatio: videoAspectRatio,
            duration: videoDuration,
            resolution: videoResolution,
            referenceImages: activeReferenceUrls,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Video generation failed.');
        }

        const item: GeneratedMediaItem = {
          id: `vid-${Date.now()}`,
          kind: 'video',
          createdAt: new Date().toISOString(),
          title: sceneAction.trim().slice(0, 64) || 'Rendered Motion Sequence',
          prompt: compiledPrompt,
          mediaUrl: data.videoUrl,
          mimeType: data.mimeType || 'video/mp4',
          aspectRatio: videoAspectRatio,
          duration: videoDuration,
          resolution: videoResolution,
          characterIds: [...selectedCharacterIds],
          referenceFrameIds: [...lockedFrameIds],
        };
        onAddGeneratedItem(item);
        setActiveMediaId(item.id);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to generate video.'
        );
      } finally {
        setIsGenerating(false);
      }
    }
  };

  const handlePinFrame = (item: GeneratedMediaItem) => {
    onPinAsReferenceFrame(item);
    setPinnedNotice('Pinned to Style Reference Frame Bank.');
    window.setTimeout(() => setPinnedNotice(''), 2500);
  };

  const handleAnimateFrame = (item: GeneratedMediaItem) => {
    onPinAsReferenceFrame(item);
    setRenderMode('video');
    setPinnedNotice('Frame pinned as reference and switched to Video Sequence mode.');
    window.setTimeout(() => setPinnedNotice(''), 3000);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#242731] pb-6">
        <div>
          <p className="text-xs text-[#A1A1AA]">
            Reference-Locked Synthesis · Uniform Cast &amp; Lighting Pipeline
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-white">
            Scene &amp; Video Render Studio
          </h1>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Render mode"
          className="inline-flex rounded-lg border border-[#242731] bg-[#121318] p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={renderMode === 'image'}
            onClick={() => {
              setRenderMode('image');
              setErrorMessage('');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              renderMode === 'image'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Still Image (1K–4K)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={renderMode === 'video'}
            onClick={() => {
              setRenderMode('video');
              setErrorMessage('');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              renderMode === 'video'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            Video Sequence (16:9 / 9:16)
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Continuity Composer */}
        <div className="space-y-6 lg:col-span-5">
          {/* Quick Scenario Loader */}
          <div>
            <label
              htmlFor="studio-scenario-select"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Load Scenario Preset
            </label>
            <select
              id="studio-scenario-select"
              defaultValue=""
              onChange={(e) => {
                const chosen = scenarios.find((s) => s.id === e.target.value);
                if (chosen) onApplyScenario(chosen);
              }}
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="" disabled>
                Choose a chapter scenario from Uyuyan Kan...
              </option>
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.chapterLabel} · {s.title}
                </option>
              ))}
            </select>
          </div>

          {/* Selected Cast & Per-Character Form */}
          <div className="border-t border-[#242731] pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#CBD5E1]">
                Scene Cast ({selectedCharacterIds.length} locked)
              </p>
              <span className="text-[11px] text-[#71717A]">
                Injects full style guide &amp; guardrails
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {characters.map((char) => {
                const selected = selectedCharacterIds.includes(char.id);
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => onToggleCharacter(char.id)}
                    aria-pressed={selected}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {char.name}
                  </button>
                );
              })}
            </div>

            {selectedCharacterIds.length > 0 && (
              <div className="mt-3 space-y-2">
                {selectedCharacterIds.map((charId) => {
                  const char = characters.find((c) => c.id === charId);
                  if (!char || char.forms.length <= 1) return null;
                  return (
                    <div
                      key={charId}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#242731] bg-[#121318] px-3 py-2"
                    >
                      <label
                        htmlFor={`form-select-${charId}`}
                        className="text-xs font-medium text-[#E4E4E7] whitespace-nowrap shrink-0"
                      >
                        {char.name} Form
                      </label>
                      <select
                        id={`form-select-${charId}`}
                        value={characterFormMap[charId] ?? char.forms[0]?.id ?? ''}
                        onChange={(e) =>
                          onChangeCharacterForm(charId, e.target.value)
                        }
                        className="max-w-[65%] truncate rounded-md border border-[#2C303D] bg-[#0B0C10] px-2.5 py-1 text-xs text-white focus:border-[#2563EB] focus:outline-none"
                      >
                        {char.forms.map((form) => (
                          <option key={form.id} value={form.id}>
                            {form.label} ({form.chapterSpan})
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Style Reference Frame Selector */}
          <div className="border-t border-[#242731] pt-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#CBD5E1]">
                Style Reference Frames ({lockedFrameIds.length}/6 attached)
              </p>
              <span className="text-[11px] text-[#71717A]">
                Uniform lighting &amp; art lock
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
              {referenceFrames.map((frame) => {
                const locked = lockedFrameIds.includes(frame.id);
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => onToggleReferenceFrame(frame.id)}
                    aria-pressed={locked}
                    className={`overflow-hidden rounded-lg border text-left transition-colors ${
                      locked
                        ? 'border-[#2563EB] bg-[#161B29]'
                        : 'border-[#242731] bg-[#121318] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-[#0D0E12]">
                      <img
                        src={frame.imageUrl}
                        alt={frame.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                      <span className="truncate text-[11px] font-medium text-[#E4E4E7]">
                        {frame.title}
                      </span>
                      {locked && (
                        <Check className="h-3 w-3 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scene Action & Camera Motion */}
          <div className="space-y-4 border-t border-[#242731] pt-5">
            <div>
              <label
                htmlFor="studio-scene-prompt"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Scene Description &amp; Action
              </label>
              <textarea
                id="studio-scene-prompt"
                rows={4}
                value={sceneAction}
                onChange={(e) => onChangeSceneAction(e.target.value)}
                placeholder="Describe exact staging, character interactions, framing, and environment..."
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {renderMode === 'video' && (
              <div>
                <label
                  htmlFor="studio-camera-motion"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Camera Motion &amp; Pacing
                </label>
                <input
                  id="studio-camera-motion"
                  type="text"
                  value={cameraMovement}
                  onChange={(e) => onChangeCameraMovement(e.target.value)}
                  placeholder="e.g., Slow anamorphic dolly-in through falling ash..."
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Output Specifications (Image 1K/2K/4K vs Video 16:9 / 9:16) */}
          <div className="space-y-4 border-t border-[#242731] pt-5">
            {renderMode === 'image' ? (
              <>
                <div>
                  <p className="text-xs font-medium text-[#CBD5E1]">
                    Image Generator Engine
                  </p>
                  <div
                    role="group"
                    aria-label="Image generator engine"
                    className="mt-2 grid grid-cols-2 gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setImageQualityMode('fast')}
                      aria-pressed={imageQualityMode === 'fast'}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        imageQualityMode === 'fast'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      Hızlı Standart (Flash Lite)
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageQualityMode('pro')}
                      aria-pressed={imageQualityMode === 'pro'}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        imageQualityMode === 'pro'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      Yüksek Detay (1K–4K)
                    </button>
                  </div>
                </div>

                {imageQualityMode === 'pro' && (
                  <div>
                    <p className="text-xs font-medium text-[#CBD5E1]">
                      Image Resolution Size
                    </p>
                    <div
                      role="group"
                      aria-label="Image resolution size"
                      className="mt-2 grid grid-cols-3 gap-2"
                    >
                      {IMAGE_SIZES.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setImageSize(size)}
                          aria-pressed={imageSize === size}
                          className={`rounded-lg py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                            imageSize === size
                              ? 'bg-[#2563EB] text-white'
                              : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-medium text-[#CBD5E1]">
                    Frame Aspect Ratio
                  </p>
                  <div
                    role="group"
                    aria-label="Image aspect ratio"
                    className="mt-2 grid grid-cols-5 gap-1.5"
                  >
                    {IMAGE_ASPECTS.map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setImageAspectRatio(ratio)}
                        aria-pressed={imageAspectRatio === ratio}
                        className={`rounded-lg py-2 font-mono text-xs tabular-nums transition-colors ${
                          imageAspectRatio === ratio
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-xs font-medium text-[#CBD5E1]">
                    Video Aspect Ratio
                  </p>
                  <div
                    role="group"
                    aria-label="Video aspect ratio"
                    className="mt-2 grid grid-cols-2 gap-2"
                  >
                    {VIDEO_ASPECTS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setVideoAspectRatio(opt.value)}
                        aria-pressed={videoAspectRatio === opt.value}
                        className={`rounded-lg py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          videoAspectRatio === opt.value
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="video-duration-select"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Clip Duration
                    </label>
                    <select
                      id="video-duration-select"
                      value={videoDuration}
                      onChange={(e) =>
                        setVideoDuration(e.target.value as VideoDuration)
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
                    >
                      {VIDEO_DURATIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="video-resolution-select"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Output Resolution
                    </label>
                    <select
                      id="video-resolution-select"
                      value={videoResolution}
                      onChange={(e) =>
                        setVideoResolution(e.target.value as VideoResolution)
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
                    >
                      {VIDEO_RESOLUTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Compiled Continuity Prompt Disclosure */}
          <div className="border-t border-[#242731] pt-4">
            <button
              type="button"
              onClick={() => setShowCompiledPrompt((v) => !v)}
              aria-expanded={showCompiledPrompt}
              className="flex w-full items-center justify-between text-xs font-medium text-[#A1A1AA] hover:text-white"
            >
              <span>Inspect Compiled Continuity Prompt</span>
              {showCompiledPrompt ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            {showCompiledPrompt && (
              <div className="mt-3 space-y-2">
                <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#242731] bg-[#0B0C10] p-3 font-mono text-[11px] leading-relaxed text-[#CBD5E1]">
                  {compiledPrompt}
                </pre>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA] hover:text-white"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied full prompt
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy compiled prompt
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Primary Generate Action */}
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {renderMode === 'image'
                  ? `Generating ${imageSize} Frame...`
                  : `Rendering ${videoAspectRatio} Video Sequence...`}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {renderMode === 'image'
                  ? imageQualityMode === 'fast'
                    ? 'Generate Fast Scene Image (Flash Lite)'
                    : `Generate ${imageSize} Scene Image`
                  : `Generate ${videoAspectRatio} Video Sequence`}
              </>
            )}
          </button>
        </div>

        {/* Right Preview Stage & Sequence Gallery */}
        <div className="space-y-6 lg:col-span-7 lg:sticky lg:top-20 lg:self-start">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/35 p-4 text-sm text-red-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-medium text-white">Generation Request Failed</p>
                <p className="text-xs leading-relaxed text-red-200">{errorMessage}</p>
              </div>
            </div>
          )}

          {pinnedNotice && (
            <p
              role="status"
              className="rounded-lg border border-[#2563EB]/40 bg-[#172554]/40 px-4 py-2.5 text-xs text-[#BFDBFE]"
            >
              {pinnedNotice}
            </p>
          )}

          {/* Main Stage */}
          <div className="overflow-hidden rounded-xl border border-[#242731] bg-[#121318]">
            {isGenerating ? (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-[#0C0D12] p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#3B82F6]" aria-hidden="true" />
                <p className="font-display text-2xl text-white">
                  {renderMode === 'image'
                    ? `Synthesizing ${imageSize} Continuity Frame`
                    : `Synthesizing ${videoAspectRatio} Motion Sequence`}
                </p>
                <p className="max-w-md text-xs leading-relaxed text-[#A1A1AA]">
                  Applying {selectedCharacterIds.length} character style guide
                  {selectedCharacterIds.length === 1 ? '' : 's'} and{' '}
                  {lockedFrameIds.length} locked style reference frame
                  {lockedFrameIds.length === 1 ? '' : 's'}.
                </p>
              </div>
            ) : activeMedia ? (
              <div>
                <div className="relative flex max-h-[540px] w-full items-center justify-center bg-[#07080B]">
                  {activeMedia.kind === 'image' ? (
                    <img
                      src={activeMedia.mediaUrl}
                      alt={activeMedia.title}
                      referrerPolicy="no-referrer"
                      onClick={() => setLightboxItem(activeMedia)}
                      className="max-h-[540px] w-full cursor-zoom-in object-contain"
                    />
                  ) : (
                    <video
                      src={activeMedia.mediaUrl}
                      controls
                      playsInline
                      className="max-h-[540px] w-full object-contain"
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#242731] p-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono tabular-nums text-[#A1A1AA]">
                      {activeMedia.kind === 'image'
                        ? `Still · ${activeMedia.imageSize ?? '2K'} · ${activeMedia.aspectRatio}`
                        : `Video · ${activeMedia.aspectRatio} · ${activeMedia.duration ?? '8s'} · ${activeMedia.resolution ?? '720p'}`}
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-white">
                      {activeMedia.title}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeMedia.kind === 'image' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePinFrame(activeMedia)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#171920] px-3 py-1.5 text-xs font-medium text-white hover:border-[#2563EB] whitespace-nowrap shrink-0"
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                          Pin as Style Ref
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAnimateFrame(activeMedia)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#171920] px-3 py-1.5 text-xs font-medium text-white hover:border-[#2563EB] whitespace-nowrap shrink-0"
                        >
                          <Film className="h-3.5 w-3.5" aria-hidden="true" />
                          Animate Frame
                        </button>
                      </>
                    )}
                    <a
                      href={activeMedia.mediaUrl}
                      download={`uyuyan-kan-${activeMedia.id}.${activeMedia.kind === 'video' ? 'mp4' : 'png'}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden bg-[#0D0E12]">
                <img
                  src={
                    referenceFrames.find((f) => f.id === lockedFrameIds[0])
                      ?.imageUrl ?? referenceFrames[0]?.imageUrl
                  }
                  alt="Active Style Reference Preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-8 text-center">
                  <p className="text-xs font-mono text-[#CBD5E1]">
                    Continuity Anchor Active · {selectedCharacterIds.length} Cast ·{' '}
                    {lockedFrameIds.length} Style Reference
                    {lockedFrameIds.length === 1 ? '' : 's'}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-white">
                    Ready to Render Consistent Frames &amp; Motion
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-[#D4D4D8]">
                    Select your cast, confirm your locked Style Reference Frames,
                    choose 1K/2K/4K resolution or 16:9/9:16 video, and render.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Session Sequence Filmstrip */}
          <div className="border-t border-[#242731] pt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Rendered Sequence Reel ({generatedItems.length})
              </h2>
              <span className="text-xs text-[#71717A]">
                Click any still to inspect or pin as reference
              </span>
            </div>

            {generatedItems.length === 0 ? (
              <p className="mt-3 text-xs text-[#71717A]">
                No custom renders yet in this session. Generated stills and video
                clips will appear here for side-by-side continuity review.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {generatedItems.map((item) => {
                  const selected = item.id === activeMedia?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMediaId(item.id)}
                      className={`overflow-hidden rounded-lg border text-left transition-colors ${
                        selected
                          ? 'border-[#2563EB] bg-[#171920]'
                          : 'border-[#242731] bg-[#121318] hover:border-[#3F4454]'
                      }`}
                    >
                      <div className="aspect-video w-full overflow-hidden bg-[#07080B]">
                        {item.kind === 'image' ? (
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video
                            src={item.mediaUrl}
                            muted
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="font-mono text-[10px] tabular-nums text-[#A1A1AA]">
                          {item.kind === 'image'
                            ? `${item.imageSize ?? '2K'} · ${item.aspectRatio}`
                            : `Video · ${item.aspectRatio}`}
                        </p>
                        <p className="mt-0.5 truncate text-xs font-medium text-white">
                          {item.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rendered frame lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            aria-label="Close lightbox"
            className="absolute right-6 top-6 rounded-lg border border-white/20 bg-black/60 p-2 text-white hover:bg-black"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img
            src={lightboxItem.mediaUrl}
            alt={lightboxItem.title}
            referrerPolicy="no-referrer"
            className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
