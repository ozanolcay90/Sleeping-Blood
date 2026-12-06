import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Film, Loader2, Plus, Search, Sparkles, Square } from 'lucide-react';
import type { CharacterFaction, CharacterProfile } from '../types/continuity';
import { filterCharacters } from '../utils/continuity';
import { CharacterCard } from './CharacterCard';

interface CharactersPanelProps {
  characters: CharacterProfile[];
  selectedCastIds: string[];
  onInspectCharacter: (character: CharacterProfile) => void;
  onToggleCast: (characterId: string) => void;
  onOpenAddModal: () => void;
  onOpenStudio: () => void;
  onGenerateFormPortrait?: (characterId: string, formId: string) => Promise<string>;
}

const FACTION_TABS: Array<{ id: CharacterFaction | 'all'; label: string }> = [
  { id: 'all', label: 'All Cast' },
  { id: 'bloodline', label: "Enki's Bloodline" },
  { id: 'anunnaki', label: 'Anunnaki Pantheon' },
  { id: 'humanity', label: 'Humanity & Guardians' },
  { id: 'adversaries', label: 'Antagonists' },
];

export function CharactersPanel({
  characters,
  selectedCastIds,
  onInspectCharacter,
  onToggleCast,
  onOpenAddModal,
  onOpenStudio,
  onGenerateFormPortrait,
}: CharactersPanelProps) {
  const [faction, setFaction] = useState<CharacterFaction | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    done: number;
    total: number;
    currentLabel: string;
  } | null>(null);
  const [batchError, setBatchError] = useState('');
  const cancelBatchRef = useRef(false);

  const filtered = useMemo(
    () => filterCharacters(characters, faction, searchQuery),
    [characters, faction, searchQuery]
  );

  const missingForms = useMemo(() => {
    const list: Array<{ characterId: string; characterName: string; formId: string; formLabel: string }> = [];
    for (const char of characters) {
      for (const form of char.forms) {
        if (!form.imageUrl) {
          list.push({
            characterId: char.id,
            characterName: char.name,
            formId: form.id,
            formLabel: form.label,
          });
        }
      }
    }
    return list;
  }, [characters]);

  const totalFormsCount = useMemo(
    () => characters.reduce((sum, c) => sum + c.forms.length, 0),
    [characters]
  );
  const readyFormsCount = totalFormsCount - missingForms.length;

  const handleBatchGenerateMissing = async () => {
    if (!onGenerateFormPortrait || isBatchGenerating || missingForms.length === 0) return;
    cancelBatchRef.current = false;
    setIsBatchGenerating(true);
    setBatchError('');
    const queue = [...missingForms];

    for (let idx = 0; idx < queue.length; idx++) {
      if (cancelBatchRef.current) break;
      const item = queue[idx];
      setBatchProgress({
        done: idx,
        total: queue.length,
        currentLabel: `${item.characterName} — ${item.formLabel}`,
      });
      try {
        await onGenerateFormPortrait(item.characterId, item.formId);
      } catch (err) {
        setBatchError(
          err instanceof Error
            ? `${item.characterName}: ${err.message}`
            : `${item.characterName} stili üretilemedi.`
        );
        break;
      }
    }

    setIsBatchGenerating(false);
    setBatchProgress(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#242731] pb-6">
        <div>
          <p className="text-xs text-[#A1A1AA]">
            Uyuyan Kan · Chapters 1–85 · Character Continuity Directory
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-white">
            Characters &amp; Cohesive Style Guides
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {onGenerateFormPortrait && missingForms.length > 0 && (
            isBatchGenerating ? (
              <button
                type="button"
                onClick={() => {
                  cancelBatchRef.current = true;
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-950/40 px-4 py-2 text-sm font-medium text-red-100 transition-colors hover:bg-red-950/70 whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                Durdur ({batchProgress ? `${batchProgress.done + 1}/${batchProgress.total}` : '...'})
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBatchGenerateMissing}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4A24C]/60 bg-[#272017] px-4 py-2 text-sm font-medium text-[#FDE68A] transition-colors hover:bg-[#3A2E1E] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                Eksik {missingForms.length} Stili Hızlı Üret (Flash Lite)
              </button>
            )
          )}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#3F4454] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add / Extract Character
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            Render Cast ({selectedCastIds.length})
          </button>
        </div>
      </div>

      {isBatchGenerating && batchProgress && (
        <div
          role="status"
          className="mt-4 flex items-center gap-3 rounded-xl border border-[#2563EB]/40 bg-[#172554]/35 px-4 py-3 text-xs text-[#DBEAFE]"
        >
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#60A5FA]" aria-hidden="true" />
          <span>
            Flash Lite ile üretiliyor ({batchProgress.done + 1}/{batchProgress.total}):{' '}
            <strong className="text-white">{batchProgress.currentLabel}</strong> — tamamlanan her stil
            otomatik olarak E-Kitap&apos;taki ilgili bölüme yerleştirilir.
          </span>
        </div>
      )}

      {batchError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs text-red-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{batchError}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter characters by faction"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#121318] p-1 border border-[#242731]"
        >
          {FACTION_TABS.map((tab) => {
            const isActive = faction === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setFaction(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            aria-hidden="true"
          />
          <label htmlFor="character-search" className="sr-only">
            Search characters by name, attire, or artifact
          </label>
          <input
            id="character-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search character, attire, or artifact..."
            className="w-full rounded-lg border border-[#2C303D] bg-[#121318] py-2 pl-9 pr-3.5 text-sm text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-5 text-xs text-[#71717A] font-mono tabular-nums">
        Showing {filtered.length} of {characters.length} character profiles ·{' '}
        {readyFormsCount}/{totalFormsCount} form styles illustrated ·{' '}
        {selectedCastIds.length} locked in active scene cast
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#242731] bg-[#121318] p-10 text-center">
          <p className="font-display text-2xl text-white">No matching characters</p>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Clear your search query or switch faction filters to see the full Uyuyan Kan cast.
          </p>
          <button
            type="button"
            onClick={() => {
              setFaction('all');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-[#2C303D] px-4 py-2 text-xs font-medium text-white hover:border-[#52525B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              isInCast={selectedCastIds.includes(character.id)}
              onInspect={onInspectCharacter}
              onToggleCast={onToggleCast}
            />
          ))}
        </div>
      )}
    </div>
  );
}
