import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Film, Loader2, Save, Sparkles, Upload, X } from 'lucide-react';
import type { CharacterProfile } from '../types/continuity';
import { CharacterSigil } from './CharacterSigil';

interface CharacterBibleModalProps {
  character: CharacterProfile | null;
  onClose: () => void;
  onUpdateCharacter: (updated: CharacterProfile) => void;
  onRenderCharacter: (characterId: string, formId: string) => void;
  onGenerateFormPortrait?: (
    characterId: string,
    formId: string,
    customReferenceDataUrl?: string
  ) => Promise<string>;
}

export function CharacterBibleModal({
  character,
  onClose,
  onUpdateCharacter,
  onRenderCharacter,
  onGenerateFormPortrait,
}: CharacterBibleModalProps) {
  const [selectedFormId, setSelectedFormId] = useState('');
  const [customTraits, setCustomTraits] = useState('');
  const [proportionsDraft, setProportionsDraft] = useState('');
  const [attireDraft, setAttireDraft] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [isGeneratingForm, setIsGeneratingForm] = useState(false);
  const [formGenError, setFormGenError] = useState('');
  const [formGenSuccess, setFormGenSuccess] = useState('');
  const refPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const characterId = character?.id ?? null;

  useEffect(() => {
    if (!character) return;
    const firstForm = character.forms[0];
    setSelectedFormId(firstForm?.id ?? '');
    setCustomTraits(character.customTraitOverrides);
    setProportionsDraft(character.styleGuide.proportionsAndFace);
    setAttireDraft(firstForm?.attire ?? '');
    setSavedFeedback(false);
    setFormGenError('');
    setFormGenSuccess('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characterId]);

  useEffect(() => {
    if (!character) return;
    const active = character.forms.find((f) => f.id === selectedFormId);
    if (active) {
      setAttireDraft(active.attire);
    }
    setFormGenError('');
    setFormGenSuccess('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFormId]);

  useEffect(() => {
    if (!character) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [character, onClose]);

  if (!character) return null;

  const activeForm =
    character.forms.find((f) => f.id === selectedFormId) ?? character.forms[0];
  const displayPortraitUrl = activeForm?.imageUrl || character.portraitUrl;

  const handleGenerateActiveForm = async (customReferenceDataUrl?: string) => {
    if (!onGenerateFormPortrait || !activeForm || isGeneratingForm) return;
    setIsGeneratingForm(true);
    setFormGenError('');
    setFormGenSuccess('');
    try {
      await onGenerateFormPortrait(character.id, activeForm.id, customReferenceDataUrl);
      setFormGenSuccess(
        customReferenceDataUrl
          ? 'Referans fotoğrafınızla yeni görsel üretildi ve kitaba eklendi.'
          : 'Stil fotoğrafı üretildi ve e-kitaptaki ilgili bölüme eklendi.'
      );
    } catch (err) {
      setFormGenError(
        err instanceof Error ? err.message : 'Fotoğraf üretilirken bir hata oluştu.'
      );
    } finally {
      setIsGeneratingForm(false);
    }
  };

  const handleUploadReferencePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormGenError('Lütfen geçerli bir görsel dosyası (.jpg, .png, .webp) seçin.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        void handleGenerateActiveForm(dataUrl);
      }
    };
    reader.onerror = () => {
      setFormGenError('Referans fotoğraf okunamadı.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDetails = () => {
    const updatedForms = character.forms.map((form) =>
      form.id === activeForm.id ? { ...form, attire: attireDraft.trim() || form.attire } : form
    );
    const updated: CharacterProfile = {
      ...character,
      customTraitOverrides: customTraits.trim(),
      forms: updatedForms,
      styleGuide: {
        ...character.styleGuide,
        proportionsAndFace: proportionsDraft.trim() || character.styleGuide.proportionsAndFace,
      },
    };
    onUpdateCharacter(updated);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-bible-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#2C303D] bg-[#0E1015] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#242731] px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs text-[#A1A1AA]">
              Character Continuity Bible · {character.actSpan} · {character.chapterSpan}
            </p>
            <h2
              id="character-bible-title"
              className="truncate font-display text-3xl font-semibold text-white"
            >
              {character.name}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onRenderCharacter(character.id, activeForm.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              Render in Studio
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close character style guide"
              className="rounded-lg border border-[#2C303D] p-2 text-[#A1A1AA] transition-colors hover:border-[#52525B] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="grid grid-cols-1 gap-8 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Left Portrait & Swatches */}
          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-2.5">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#242731] bg-[#121318]">
                {displayPortraitUrl ? (
                  <img
                    src={displayPortraitUrl}
                    alt={`${character.name} — ${activeForm.label}`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${
                      displayPortraitUrl.includes('char_')
                        ? 'object-[50%_12%]'
                        : (character.portraitCrop ?? 'object-top')
                    }`}
                  />
                ) : (
                  <CharacterSigil character={character} />
                )}
                {!activeForm.imageUrl && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 py-2.5">
                    <p className="text-[11px] font-medium text-[#FDE68A]">
                      Bu stil için ayrı fotoğraf henüz üretilmedi
                    </p>
                  </div>
                )}
              </div>

              {onGenerateFormPortrait && (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isGeneratingForm}
                    onClick={() => void handleGenerateActiveForm()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#2563EB]/60 bg-[#172554]/50 px-3.5 py-2 text-xs font-medium text-[#DBEAFE] transition-colors hover:bg-[#172554]/80 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isGeneratingForm ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Görsel üretiliyor...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                        {activeForm.imageUrl
                          ? 'Bu Stili Hızlı Yeniden Üret (Flash Lite)'
                          : 'Bu Stil İçin Hızlı Fotoğraf Üret (Flash Lite)'}
                      </>
                    )}
                  </button>

                  <input
                    ref={refPhotoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadReferencePhoto}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isGeneratingForm}
                    onClick={() => refPhotoInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#3F4556] bg-[#14161D] px-3.5 py-2 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#60A5FA]/60 hover:bg-[#1A1D27] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#D4A24C]" aria-hidden="true" />
                    Referans Fotoğraf Yükle &amp; Üret
                  </button>
                </div>
              )}

              {formGenSuccess && (
                <p role="status" className="text-xs text-[#10B981]">
                  {formGenSuccess}
                </p>
              )}
              {formGenError && (
                <p role="alert" className="flex items-start gap-1.5 text-xs text-red-400">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{formGenError}</span>
                </p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-medium text-[#A1A1AA]">
                Locked Color Palette
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {character.styleGuide.colorPalette.map((swatch) => (
                  <div
                    key={swatch.hex}
                    className="flex items-center gap-2.5 rounded-lg border border-[#242731] bg-[#121318] p-2"
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded border border-white/15"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#E4E4E7]">
                        {swatch.name}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#71717A]">
                        {swatch.hex}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#242731] pt-4">
              <h3 className="text-xs font-medium text-[#A1A1AA]">
                Do-Not-Drift Continuity Guardrails
              </h3>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#D4D4D8]">
                {character.styleGuide.negativeGuardrails.map((rule) => (
                  <li key={rule} className="flex gap-2">
                    <span className="text-[#EF4444]" aria-hidden="true">
                      —
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Profile Summary, Era Switcher & Editable Traits */}
          <div className="space-y-6 lg:col-span-8">
            <div>
              <h3 className="text-xs font-medium text-[#A1A1AA]">
                Profile Summary (Uyuyan Kan Canon)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E4E4E7]">
                {character.profileSummary}
              </p>
            </div>

            {/* Form / Era Switcher */}
            {character.forms.length > 1 && (
              <div className="border-t border-[#242731] pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium text-[#A1A1AA]">
                    Narrative Form / Era State
                  </h3>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {character.forms.filter((f) => Boolean(f.imageUrl)).length}/{character.forms.length} stil görseli hazır
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {character.forms.map((form) => {
                    const isSelected = form.id === activeForm.id;
                    const hasPhoto = Boolean(form.imageUrl);
                    return (
                      <button
                        key={form.id}
                        type="button"
                        onClick={() => setSelectedFormId(form.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#2C303D] bg-[#121318] text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            hasPhoto ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                          }`}
                        />
                        {form.label} · {form.chapterSpan}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cohesive Style Guide Specs */}
            <div className="grid grid-cols-1 gap-5 border-t border-[#242731] pt-5 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-medium text-[#94A3B8]">
                  Eyes &amp; Expression
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {character.styleGuide.eyesAndExpression}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-[#94A3B8]">
                  Hair &amp; Silhouette
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {character.styleGuide.hairAndSilhouette}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-[#94A3B8]">
                  Form Appearance ({activeForm.chapterSpan})
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {activeForm.appearance}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-[#94A3B8]">
                  Weapons &amp; Artifacts
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {activeForm.weaponsAndArtifacts}
                </p>
              </div>
              <div className="sm:col-span-2">
                <h4 className="text-xs font-medium text-[#94A3B8]">
                  Character Lighting Cue
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {activeForm.lightingCue}
                </p>
              </div>
            </div>

            {/* Editable Custom Details & Continuity Overrides */}
            <div className="space-y-4 border-t border-[#242731] pt-5">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Refine Consistent Character Details
                </h3>
                <p className="mt-0.5 text-xs text-[#A1A1AA]">
                  Edit physical landmarks, attire, or append your own notes.
                  Changes automatically update every future image and video
                  prompt featuring {character.name}.
                </p>
              </div>

              <div>
                <label
                  htmlFor="char-proportions-input"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Proportions &amp; Facial Features
                </label>
                <textarea
                  id="char-proportions-input"
                  rows={2}
                  value={proportionsDraft}
                  onChange={(e) => setProportionsDraft(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="char-attire-input"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Attire &amp; Armor ({activeForm.label})
                </label>
                <textarea
                  id="char-attire-input"
                  rows={2}
                  value={attireDraft}
                  onChange={(e) => setAttireDraft(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="char-custom-overrides"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Custom Director Notes / Trait Overrides
                </label>
                <textarea
                  id="char-custom-overrides"
                  rows={2}
                  value={customTraits}
                  onChange={(e) => setCustomTraits(e.target.value)}
                  placeholder="Add specific marks, jewelry, hair length, facial casting likeness, or costume continuity notes..."
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[#10B981]" role="status">
                  {savedFeedback ? 'Continuity details saved to bible.' : ''}
                </span>
                <button
                  type="button"
                  onClick={handleSaveDetails}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  {savedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Save Details
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
