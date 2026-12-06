import type { CharacterProfile } from '../types/continuity';

interface CharacterSigilProps {
  character: CharacterProfile;
}

export function CharacterSigil({ character }: CharacterSigilProps) {
  const accent = character.accentHex || '#2563EB';
  const initials = character.name
    .split(/[\s/&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5"
      style={{
        background: `radial-gradient(circle at 80% 20%, ${accent}24 0%, #101218 55%, #09090B 100%)`,
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        fill="none"
      >
        <line x1="0" y1="40" x2="320" y2="40" stroke={accent} strokeOpacity="0.22" strokeWidth="0.75" />
        <line x1="0" y1="160" x2="320" y2="160" stroke={accent} strokeOpacity="0.22" strokeWidth="0.75" />
        <circle cx="245" cy="100" r="64" stroke={accent} strokeOpacity="0.35" strokeWidth="0.9" />
        <circle cx="245" cy="100" r="42" stroke={accent} strokeOpacity="0.25" strokeDasharray="3 4" strokeWidth="0.9" />
        <polygon points="245,48 286,100 245,152 204,100" stroke={accent} strokeOpacity="0.4" strokeWidth="0.9" />
        {character.monogramSigil === 'serpent' && (
          <path
            d="M225 148 C265 130, 225 110, 265 92 C225 74, 265 58, 245 48"
            stroke={accent}
            strokeWidth="1.4"
            strokeOpacity="0.7"
          />
        )}
        {character.monogramSigil === 'cosmos' && (
          <>
            <circle cx="230" cy="84" r="2.2" fill={accent} />
            <circle cx="262" cy="96" r="1.8" fill="#F8FAFC" />
            <circle cx="246" cy="118" r="2.5" fill={accent} />
            <circle cx="218" cy="112" r="1.4" fill="#F8FAFC" />
          </>
        )}
        {character.monogramSigil === 'throne' && (
          <path
            d="M220 142 V72 L245 54 L270 72 V142 M232 142 V88 H258 V142"
            stroke={accent}
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
        )}
        {character.monogramSigil === 'shield' && (
          <path
            d="M220 68 H270 V106 C270 128 245 144 245 144 C245 144 220 128 220 106 Z"
            stroke={accent}
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
        )}
      </svg>

      <div className="relative flex items-center justify-between text-[11px] font-mono tabular-nums text-[#A1A1AA]">
        <span>{character.chapterSpan}</span>
        <span>{accent.toUpperCase()}</span>
      </div>

      <div className="relative flex items-end justify-between">
        <div>
          <span className="font-display text-4xl font-semibold tracking-tight text-white">
            {initials}
          </span>
          <p className="mt-1 max-w-[190px] truncate text-xs text-[#CBD5E1]">
            {character.epithet}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {character.styleGuide.colorPalette.map((s) => (
            <span
              key={s.hex}
              className="h-5 w-1.5 rounded-xs"
              style={{ backgroundColor: s.hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
