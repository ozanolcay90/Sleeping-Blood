import { useRef, useState } from 'react';
import { Check, Copy, Download, Lock, Upload } from 'lucide-react';
import type {
  CharacterProfile,
  MasterArtDirection,
  StyleReferenceFrame,
} from '../types/continuity';
import { ART_DIRECTION_PRESETS } from '../data/uyuyanKanData';

interface StyleGuidePanelProps {
  artDirection: MasterArtDirection;
  onChangeArtDirection: (updated: MasterArtDirection) => void;
  referenceFrames: StyleReferenceFrame[];
  lockedFrameIds: string[];
  onToggleLockFrame: (frameId: string) => void;
  onAddCustomReferenceFrame: (frame: StyleReferenceFrame) => void;
  characters: CharacterProfile[];
}

const PRESET_LIST = [
  { id: 'mythic-neo-noir', label: 'Sumerian Mythic Neo-Noir (IMAX 70mm)' },
  { id: 'editorial-monograph', label: 'Painted Editorial Monograph' },
  { id: 'documentary-grit', label: 'Grounded Sci-Fi Thriller Grit' },
];

export function StyleGuidePanel({
  artDirection,
  onChangeArtDirection,
  referenceFrames,
  lockedFrameIds,
  onToggleLockFrame,
  onAddCustomReferenceFrame,
  characters,
}: StyleGuidePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedBible, setCopiedBible] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleSelectPreset = (presetId: string) => {
    const preset = ART_DIRECTION_PRESETS[presetId];
    if (preset) {
      onChangeArtDirection({ ...preset });
    }
  };

  const handleUploadReference = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPEG, or WebP reference image.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const newFrame: StyleReferenceFrame = {
        id: `custom-ref-${Date.now()}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        subtitle: 'Custom Uploaded Style Reference Frame',
        chapterRef: 'Custom Anchor',
        imageUrl: dataUrl,
        lightingProfile: artDirection.lightingDirective,
        cameraSpec: artDirection.cameraGrammar,
        colorKeys: ['#09090B', '#2563EB', '#EAB308', '#F4F4F5'],
        lockedByDefault: true,
        isCustom: true,
      };
      onAddCustomReferenceFrame(newFrame);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportBibleJson = () => {
    const payload = {
      title: 'Uyuyan Kan — Visual Continuity Bible',
      masterArtDirection: artDirection,
      lockedReferenceFrames: referenceFrames.filter((f) =>
        lockedFrameIds.includes(f.id)
      ),
      characters,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'uyuyan-kan-continuity-bible.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyArtRules = async () => {
    const text = `ART STYLE: ${artDirection.artStyle}\nLIGHTING: ${artDirection.lightingDirective}\nCAMERA: ${artDirection.cameraGrammar}\nCOLOR GRADING: ${artDirection.colorGrading}\nCONTINUITY: ${artDirection.continuityMandate}\nEXCLUSIONS: ${artDirection.negativeStyleLocks}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBible(true);
      window.setTimeout(() => setCopiedBible(false), 2000);
    } catch {
      setCopiedBible(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#242731] pb-6">
        <div>
          <p className="text-xs text-[#A1A1AA]">
            Uniform Lighting · Art Style Lock · Reference Frame Bank
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-white">
            Master Visual Continuity Guide
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyArtRules}
            className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-4 py-2 text-sm font-medium text-[#E4E4E7] transition-colors hover:border-[#3F4454] hover:text-white whitespace-nowrap shrink-0"
          >
            {copiedBible ? (
              <>
                <Check className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                Copied Directives
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy Style Lock
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleExportBibleJson}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Bible JSON
          </button>
        </div>
      </div>

      {/* Style Reference Frame Bank */}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Style Reference Frame Bank
            </h2>
            <p className="mt-1 text-sm text-[#A1A1AA]">
              Locked frames are passed directly alongside every image and video
              generation call to enforce uniform lighting, texture, and palette
              across sequences ({lockedFrameIds.length} currently locked).
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadReference}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#2563EB] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload Reference Frame
            </button>
          </div>
        </div>

        {uploadError && (
          <p role="alert" className="mt-3 text-xs text-red-400">
            {uploadError}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {referenceFrames.map((frame) => {
            const isLocked = lockedFrameIds.includes(frame.id);
            return (
              <article
                key={frame.id}
                className={`overflow-hidden rounded-xl border bg-[#121318] transition-colors ${
                  isLocked ? 'border-[#2563EB]' : 'border-[#242731]'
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
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#A1A1AA]">
                        {frame.chapterRef} · {frame.cameraSpec}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                        {frame.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleLockFrame(frame.id)}
                      aria-pressed={isLocked}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isLocked
                          ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                          : 'border border-[#2C303D] text-[#D4D4D8] hover:border-[#52525B] hover:text-white'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {isLocked ? 'Locked for Render' : 'Lock Frame'}
                    </button>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                    {frame.lightingProfile}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#242731] pt-3 text-xs font-mono tabular-nums text-[#A1A1AA]">
                    {frame.colorKeys.map((hex) => (
                      <span key={hex} className="inline-flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-sm border border-white/15"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Global Art Style & Lighting Rules */}
      <section className="mt-12 border-t border-[#242731] pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Global Art Style &amp; Lighting Directives
            </h2>
            <p className="mt-1 text-sm text-[#A1A1AA]">
              Choose a cohesive cinema preset or edit any rule below. Every scene
              in the Render Studio inherits these settings automatically.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#242731] bg-[#121318] p-1">
            {PRESET_LIST.map((preset) => {
              const active = artDirection.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <label htmlFor="style-art" className="block text-xs font-medium text-[#CBD5E1]">
              Uniform Art Style
            </label>
            <textarea
              id="style-art"
              rows={3}
              value={artDirection.artStyle}
              onChange={(e) =>
                onChangeArtDirection({ ...artDirection, artStyle: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="style-lighting" className="block text-xs font-medium text-[#CBD5E1]">
              Uniform Lighting &amp; Atmosphere Lock
            </label>
            <textarea
              id="style-lighting"
              rows={3}
              value={artDirection.lightingDirective}
              onChange={(e) =>
                onChangeArtDirection({
                  ...artDirection,
                  lightingDirective: e.target.value,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="style-camera" className="block text-xs font-medium text-[#CBD5E1]">
              Camera &amp; Lens Grammar
            </label>
            <textarea
              id="style-camera"
              rows={3}
              value={artDirection.cameraGrammar}
              onChange={(e) =>
                onChangeArtDirection({
                  ...artDirection,
                  cameraGrammar: e.target.value,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="style-color" className="block text-xs font-medium text-[#CBD5E1]">
              Color Grading &amp; Palette Discipline
            </label>
            <textarea
              id="style-color"
              rows={3}
              value={artDirection.colorGrading}
              onChange={(e) =>
                onChangeArtDirection({
                  ...artDirection,
                  colorGrading: e.target.value,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="style-continuity" className="block text-xs font-medium text-[#CBD5E1]">
              Cross-Scene Continuity Mandate
            </label>
            <textarea
              id="style-continuity"
              rows={3}
              value={artDirection.continuityMandate}
              onChange={(e) =>
                onChangeArtDirection({
                  ...artDirection,
                  continuityMandate: e.target.value,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="style-negative" className="block text-xs font-medium text-[#CBD5E1]">
              Global Negative Drift Exclusions
            </label>
            <textarea
              id="style-negative"
              rows={3}
              value={artDirection.negativeStyleLocks}
              onChange={(e) =>
                onChangeArtDirection({
                  ...artDirection,
                  negativeStyleLocks: e.target.value,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
