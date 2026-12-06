import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { CharacterProfile } from '../types/continuity';
import { CharacterSigil } from './CharacterSigil';

interface CharacterCardProps {
  character: CharacterProfile;
  isInCast: boolean;
  onInspect: (character: CharacterProfile) => void;
  onToggleCast: (characterId: string) => void;
}

const FACTION_LABELS: Record<CharacterProfile['faction'], string> = {
  bloodline: "Enki's Bloodline",
  anunnaki: 'Anunnaki Pantheon',
  humanity: 'Humanity & Guardians',
  adversaries: 'Antagonists',
};

export function CharacterCard({
  character,
  isInCast,
  onInspect,
  onToggleCast,
}: CharacterCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-xl border bg-[#121318] transition-colors ${
        isInCast
          ? 'border-[#2563EB]'
          : 'border-[#242731] hover:border-[#3F4454]'
      }`}
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#242731] bg-[#0D0E12]">
          {character.portraitUrl && !imageFailed ? (
            <img
              src={character.portraitUrl}
              alt={`${character.name} — ${character.epithet}`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className={`h-full w-full object-cover ${character.portraitCrop ?? 'object-top'} transition-transform duration-300 group-hover:scale-[1.03]`}
            />
          ) : (
            <CharacterSigil character={character} />
          )}
        </div>

        <div className="p-5">
          <p className="text-xs text-[#A1A1AA]">
            {FACTION_LABELS[character.faction]} · {character.chapterSpan}
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
            {character.name}
          </h3>
          <p className="mt-0.5 text-xs text-[#94A3B8]">{character.epithet}</p>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#A1A1AA]">
            {character.profileSummary}
          </p>

          <div className="mt-4 space-y-2 border-t border-[#242731] pt-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#71717A]">Stil Görselleri</span>
              <span className="font-mono text-[#E4E4E7] tabular-nums">
                {character.forms.filter((f) => Boolean(f.imageUrl)).length}/{character.forms.length} form
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#71717A]">Active Form</span>
              <span className="max-w-[65%] truncate text-[#E4E4E7]">
                {character.forms[0]?.label}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#71717A]">Color Swatches</span>
              <div className="flex items-center gap-1.5">
                {character.styleGuide.colorPalette.map((swatch) => (
                  <span
                    key={swatch.hex}
                    title={`${swatch.name} ${swatch.hex}`}
                    className="h-3.5 w-3.5 rounded-sm border border-white/15"
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
            </div>
            {character.customTraitOverrides.trim() && (
              <p className="truncate text-xs text-[#60A5FA]">
                Custom note: {character.customTraitOverrides}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#242731] px-5 py-3.5">
        <button
          type="button"
          onClick={() => onInspect(character)}
          className="rounded-lg border border-[#2C303D] bg-[#171920] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#52525B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0"
        >
          Style Guide
        </button>

        <button
          type="button"
          onClick={() => onToggleCast(character.id)}
          aria-pressed={isInCast}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0 ${
            isInCast
              ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
              : 'border border-[#2C303D] text-[#D4D4D8] hover:border-[#3F4454] hover:text-white'
          }`}
        >
          {isInCast ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              In Scene Cast
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add to Cast
            </>
          )}
        </button>
      </div>
    </article>
  );
}
