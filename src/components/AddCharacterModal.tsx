import { useState } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import type { CharacterFaction, CharacterProfile } from '../types/continuity';

interface AddCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCharacters: (characters: CharacterProfile[]) => void;
}

export function AddCharacterModal({
  isOpen,
  onClose,
  onAddCharacters,
}: AddCharacterModalProps) {
  const [mode, setMode] = useState<'manual' | 'extract'>('manual');
  const [name, setName] = useState('');
  const [epithet, setEpithet] = useState('');
  const [faction, setFaction] = useState<CharacterFaction>('humanity');
  const [chapterSpan, setChapterSpan] = useState('Custom Arc');
  const [profileSummary, setProfileSummary] = useState('');
  const [proportionsAndFace, setProportionsAndFace] = useState('');
  const [attire, setAttire] = useState('');
  const [weapons, setWeapons] = useState('');
  const [guardrail, setGuardrail] = useState('');
  const [formError, setFormError] = useState('');

  const [storyExcerpt, setStoryExcerpt] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !profileSummary.trim() || !attire.trim()) {
      setFormError('Please provide at least a character name, profile summary, and attire details.');
      return;
    }

    const newChar: CharacterProfile = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      epithet: epithet.trim() || 'Supporting Character',
      faction,
      actSpan: 'Custom',
      chapterSpan: chapterSpan.trim() || 'Custom Arc',
      roleSummary: profileSummary.trim().slice(0, 100),
      profileSummary: profileSummary.trim(),
      monogramSigil: faction === 'anunnaki' ? 'star' : faction === 'adversaries' ? 'throne' : 'shield',
      accentHex: faction === 'bloodline' ? '#2563EB' : faction === 'anunnaki' ? '#EAB308' : '#94A3B8',
      forms: [
        {
          id: `form-${Date.now()}`,
          label: 'Primary Appearance',
          chapterSpan: chapterSpan.trim() || 'Custom Arc',
          appearance: proportionsAndFace.trim() || 'Consistent facial structure and posture across all scenes.',
          attire: attire.trim(),
          weaponsAndArtifacts: weapons.trim() || 'None specified.',
          lightingCue: 'Matches locked Master Style Reference Frame lighting.',
        },
      ],
      styleGuide: {
        proportionsAndFace: proportionsAndFace.trim() || 'Consistent human proportions and facial features.',
        eyesAndExpression: 'Maintain uniform eye color and grounded dramatic expression.',
        hairAndSilhouette: 'Consistent hairstyle and unmistakable silhouette across shots.',
        materialPalette: attire.trim(),
        negativeGuardrails: guardrail.trim()
          ? [guardrail.trim()]
          : ['Never alter facial identity, age, or costume color palette across scenes.'],
        colorPalette: [
          { name: 'Primary', hex: '#1E293B' },
          { name: 'Accent', hex: '#2563EB' },
          { name: 'Highlight', hex: '#E2E8F0' },
          { name: 'Shadow', hex: '#09090B' },
        ],
      },
      customTraitOverrides: '',
    };

    onAddCharacters([newChar]);
    setName('');
    setEpithet('');
    setProfileSummary('');
    setProportionsAndFace('');
    setAttire('');
    setWeapons('');
    setGuardrail('');
    setFormError('');
    onClose();
  };

  const handleExtractFromStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (storyExcerpt.trim().length < 40) {
      setExtractError('Paste at least 40 characters of story or scene text to analyze.');
      return;
    }

    setExtracting(true);
    setExtractError('');

    try {
      const res = await fetch('/api/analyze-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyText: storyExcerpt }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze story excerpt.');
      }

      const rawChars = Array.isArray(data.characters) ? data.characters : [];
      if (rawChars.length === 0) {
        throw new Error('No characters were identified in the provided text.');
      }

      const mapped: CharacterProfile[] = rawChars.map(
        (c: Record<string, unknown>, idx: number) => {
          const rawFaction = String(c.faction ?? 'humanity').toLowerCase();
          const parsedFaction: CharacterFaction =
            rawFaction.includes('blood')
              ? 'bloodline'
              : rawFaction.includes('anun') || rawFaction.includes('god')
                ? 'anunnaki'
                : rawFaction.includes('adv') || rawFaction.includes('enem')
                  ? 'adversaries'
                  : 'humanity';
          const accent =
            typeof c.accentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(c.accentHex)
              ? c.accentHex
              : '#2563EB';
          const guardrails = Array.isArray(c.negativeGuardrails)
            ? c.negativeGuardrails.map(String)
            : ['Keep attire, proportions, and facial features consistent across all shots.'];

          return {
            id: `extracted-${Date.now()}-${idx}`,
            name: String(c.name || `Character ${idx + 1}`),
            epithet: String(c.epithet || 'Extracted Profile'),
            faction: parsedFaction,
            actSpan: 'Extracted',
            chapterSpan: String(c.chapterSpan || 'Story Excerpt'),
            roleSummary: String(c.roleSummary || c.profileSummary || ''),
            profileSummary: String(c.profileSummary || ''),
            monogramSigil: parsedFaction === 'anunnaki' ? 'star' : 'wolf',
            accentHex: accent,
            forms: [
              {
                id: `form-${Date.now()}-${idx}`,
                label: 'Primary Extracted Form',
                chapterSpan: String(c.chapterSpan || 'Story Excerpt'),
                appearance: String(c.proportionsAndFace || ''),
                attire: String(c.attire || ''),
                weaponsAndArtifacts: String(c.weaponsAndArtifacts || 'None specified'),
                lightingCue: String(c.lightingCue || 'Follow locked Master Style Reference lighting'),
              },
            ],
            styleGuide: {
              proportionsAndFace: String(c.proportionsAndFace || ''),
              eyesAndExpression: String(c.eyesAndExpression || ''),
              hairAndSilhouette: String(c.hairAndSilhouette || ''),
              materialPalette: String(c.attire || ''),
              negativeGuardrails: guardrails,
              colorPalette: [
                { name: 'Signature', hex: accent },
                { name: 'Base Dark', hex: '#121318' },
                { name: 'Neutral Mid', hex: '#71717A' },
                { name: 'Light Key', hex: '#F4F4F5' },
              ],
            },
            customTraitOverrides: '',
          };
        }
      );

      onAddCharacters(mapped);
      setStoryExcerpt('');
      onClose();
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'Story analysis failed.');
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-character-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#2C303D] bg-[#0E1015] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#242731] px-6 py-4">
          <h2 id="add-character-title" className="font-display text-2xl font-semibold text-white">
            Add Character Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add character modal"
            className="rounded-lg border border-[#2C303D] p-2 text-[#A1A1AA] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#242731] px-6 py-3">
          <div className="inline-flex rounded-lg bg-[#16181F] p-1">
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'manual' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Define Manually
            </button>
            <button
              type="button"
              onClick={() => setMode('extract')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'extract' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Extract from Story Text
            </button>
          </div>
        </div>

        {mode === 'manual' ? (
          <form onSubmit={handleManualSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
            {formError && (
              <p role="alert" className="rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {formError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="new-char-name" className="block text-xs font-medium text-[#CBD5E1]">
                  Character Name
                </label>
                <input
                  id="new-char-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Enki"
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="new-char-epithet" className="block text-xs font-medium text-[#CBD5E1]">
                  Title / Epithet
                </label>
                <input
                  id="new-char-epithet"
                  type="text"
                  value={epithet}
                  onChange={(e) => setEpithet(e.target.value)}
                  placeholder="e.g., Creator of the Wolf Blood"
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="new-char-faction" className="block text-xs font-medium text-[#CBD5E1]">
                  Faction
                </label>
                <select
                  id="new-char-faction"
                  value={faction}
                  onChange={(e) => setFaction(e.target.value as CharacterFaction)}
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="bloodline">Enki&apos;s Bloodline</option>
                  <option value="anunnaki">Anunnaki Pantheon</option>
                  <option value="humanity">Humanity &amp; Guardians</option>
                  <option value="adversaries">Antagonists</option>
                </select>
              </div>
              <div>
                <label htmlFor="new-char-chapters" className="block text-xs font-medium text-[#CBD5E1]">
                  Chapter Span
                </label>
                <input
                  id="new-char-chapters"
                  type="text"
                  value={chapterSpan}
                  onChange={(e) => setChapterSpan(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="new-char-summary" className="block text-xs font-medium text-[#CBD5E1]">
                Profile Summary
              </label>
              <textarea
                id="new-char-summary"
                rows={2}
                value={profileSummary}
                onChange={(e) => setProfileSummary(e.target.value)}
                placeholder="Narrative role, personality, and arc..."
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-char-face" className="block text-xs font-medium text-[#CBD5E1]">
                Facial Features, Build &amp; Proportions
              </label>
              <textarea
                id="new-char-face"
                rows={2}
                value={proportionsAndFace}
                onChange={(e) => setProportionsAndFace(e.target.value)}
                placeholder="Height, age, eye color, hair, scars, or distinctive markings..."
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="new-char-attire" className="block text-xs font-medium text-[#CBD5E1]">
                Consistent Attire &amp; Materials
              </label>
              <textarea
                id="new-char-attire"
                rows={2}
                value={attire}
                onChange={(e) => setAttire(e.target.value)}
                placeholder="Exact armor, robes, colors, and textures..."
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="new-char-weapons" className="block text-xs font-medium text-[#CBD5E1]">
                  Weapons &amp; Artifacts
                </label>
                <input
                  id="new-char-weapons"
                  type="text"
                  value={weapons}
                  onChange={(e) => setWeapons(e.target.value)}
                  placeholder="Optional signature gear..."
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="new-char-guardrail" className="block text-xs font-medium text-[#CBD5E1]">
                  Do-Not-Drift Guardrail
                </label>
                <input
                  id="new-char-guardrail"
                  type="text"
                  value={guardrail}
                  onChange={(e) => setGuardrail(e.target.value)}
                  placeholder="e.g., Never remove silver cloak clasp"
                  className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#2C303D] px-4 py-2 text-sm font-medium text-[#D4D4D8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Save to Bible
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleExtractFromStory} className="space-y-4 p-6">
            <p className="text-sm text-[#A1A1AA]">
              Paste a new chapter or scenario excerpt. Gemini will identify the
              characters and compile cohesive style guides ready for consistent
              rendering.
            </p>
            {extractError && (
              <p role="alert" className="rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {extractError}
              </p>
            )}
            <div>
              <label htmlFor="story-extract-text" className="block text-xs font-medium text-[#CBD5E1]">
                Story or Scenario Excerpt
              </label>
              <textarea
                id="story-extract-text"
                rows={7}
                value={storyExcerpt}
                onChange={(e) => setStoryExcerpt(e.target.value)}
                placeholder="Paste Turkish or English narrative prose describing characters, attire, and atmosphere..."
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#2C303D] px-4 py-2 text-sm font-medium text-[#D4D4D8] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={extracting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {extracting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Story...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Extract Characters
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
