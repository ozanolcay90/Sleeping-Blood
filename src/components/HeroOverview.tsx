import { useState } from 'react';
import { ArrowRight, BookOpen, Film, Layers } from 'lucide-react';
import type {
  CharacterProfile,
  NarrativeScenario,
  StudioTab,
  StyleReferenceFrame,
} from '../types/continuity';

interface HeroOverviewProps {
  characters: CharacterProfile[];
  referenceFrames: StyleReferenceFrame[];
  scenarios: NarrativeScenario[];
  onNavigate: (tab: StudioTab) => void;
  onOpenScenario: (scenario: NarrativeScenario) => void;
  onSelectCharacter: (character: CharacterProfile) => void;
}

export function HeroOverview({
  characters,
  referenceFrames,
  scenarios,
  onNavigate,
  onOpenScenario,
  onSelectCharacter,
}: HeroOverviewProps) {
  const [featuredFrameId, setFeaturedFrameId] = useState(
    referenceFrames[0]?.id ?? ''
  );

  const featuredFrame =
    referenceFrames.find((f) => f.id === featuredFrameId) ?? referenceFrames[0];

  const featuredLeads = characters.slice(0, 6);
  const featuredScenarios = scenarios.slice(0, 3);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-12">
      {/* Split-Screen Editorial Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-wider text-[#A1A1AA]">
              Uyuyan Kan · Chapters 1–85 · Production Continuity Bible
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white text-balance sm:text-5xl xl:text-[56px]">
              Uniform Visual Continuity for Every Character &amp; Scene
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-[#A1A1AA]">
              Extracted directly from the 85-chapter manuscript of{' '}
              <span className="text-[#E4E4E7]">Uyuyan Kan</span>. Every character
              profile locks facial landmarks, height ratios, attire materials,
              lighting cues, and reference frames so still renders (1K–4K) and
              motion sequences (16:9 / 9:16) remain visually indistinguishable in
              world and craft.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] whitespace-nowrap shrink-0"
              >
                Open Render Studio
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('characters')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-5 py-2.5 text-sm font-medium text-[#E4E4E7] transition-colors hover:border-[#3F4454] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] whitespace-nowrap shrink-0"
              >
                Inspect Character Bible
              </button>
            </div>

            {/* Style Frame Switcher */}
            <div className="border-t border-[#242731] pt-5">
              <p className="mb-3 text-xs font-medium text-[#A1A1AA]">
                Master Style Reference Frames
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {referenceFrames.slice(0, 4).map((frame, index) => {
                  const isSelected = frame.id === featuredFrame?.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setFeaturedFrameId(frame.id)}
                      className={`group overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        isSelected
                          ? 'border-[#2563EB] bg-[#171920]'
                          : 'border-[#242731] bg-[#121318] hover:border-[#3F4454]'
                      }`}
                    >
                      <div className="aspect-video w-full overflow-hidden bg-[#18181B]">
                        <img
                          src={frame.imageUrl}
                          alt={frame.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div className="px-2 py-1.5">
                        <p className="truncate text-[11px] font-medium text-[#E4E4E7]">
                          {frame.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Showcase Visual */}
        <div className="lg:col-span-7">
          {featuredFrame && (
            <div className="relative h-full min-h-[360px] overflow-hidden rounded-xl border border-[#242731] bg-[#121318]">
              <img
                src={featuredFrame.imageUrl}
                alt={featuredFrame.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6 pt-20">
                <p className="text-xs text-[#CBD5E1]">
                  {featuredFrame.chapterRef} · {featuredFrame.cameraSpec}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
                  {featuredFrame.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#D4D4D8]">
                  {featuredFrame.lightingProfile}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#A1A1AA]">
                  {featuredFrame.colorKeys.map((hex) => (
                    <span
                      key={hex}
                      className="inline-flex items-center gap-1.5 font-mono tabular-nums"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-sm border border-white/20"
                        style={{ backgroundColor: hex }}
                      />
                      {hex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Production Metrics Strip */}
      <section
        aria-label="Production Bible Summary"
        className="mt-10 grid grid-cols-2 border-y border-[#242731] lg:grid-cols-4"
      >
        <div className="border-b border-r border-[#242731] py-5 pr-4 lg:border-b-0">
          <p className="font-mono text-2xl font-medium tabular-nums text-white">
            {characters.length}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Characters Profiled · Full Style Guides
          </p>
        </div>
        <div className="border-b border-[#242731] py-5 pl-4 lg:border-b-0 lg:border-r lg:px-6">
          <p className="font-mono text-2xl font-medium tabular-nums text-white">
            85
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Chapters Mapped · Act I &amp; Act II
          </p>
        </div>
        <div className="border-r border-[#242731] py-5 pr-4 lg:px-6">
          <p className="font-mono text-2xl font-medium tabular-nums text-white">
            {referenceFrames.length}
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Style Reference Frames · Uniform Look
          </p>
        </div>
        <div className="py-5 pl-4 lg:pl-6">
          <p className="font-mono text-2xl font-medium tabular-nums text-white">
            1K–4K · 16:9 / 9:16
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Still Images &amp; Motion Sequences
          </p>
        </div>
      </section>

      {/* Principal Cast Quick Directory */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-xs text-[#A1A1AA]">Principal Cast · Canon Extraction</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-white">
              Core Character Profiles
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('characters')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            View all {characters.length} characters
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredLeads.map((char) => (
            <article
              key={char.id}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#242731] bg-[#121318] transition-colors hover:border-[#3F4454]"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#18181B]">
                  {char.portraitUrl && (
                    <img
                      src={char.portraitUrl}
                      alt={`${char.name} concept visual`}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${char.portraitCrop ?? 'object-top'} transition-transform duration-300 group-hover:scale-[1.03]`}
                    />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#A1A1AA]">
                    {char.actSpan} · {char.chapterSpan} · {char.forms.length}{' '}
                    {char.forms.length === 1 ? 'form' : 'forms'}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
                    {char.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{char.epithet}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#A1A1AA]">
                    {char.profileSummary}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#242731] px-5 py-3.5">
                <div className="flex items-center gap-1.5">
                  {char.styleGuide.colorPalette.map((swatch) => (
                    <span
                      key={swatch.hex}
                      title={`${swatch.name} (${swatch.hex})`}
                      className="h-3.5 w-3.5 rounded-sm border border-white/15"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCharacter(char)}
                  className="text-xs font-medium text-[#E4E4E7] transition-colors hover:text-[#60A5FA] whitespace-nowrap shrink-0"
                >
                  Open Style Guide →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Key Narrative Scenarios Preview */}
      <section className="mt-16 border-t border-[#242731] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <p className="text-xs text-[#A1A1AA]">Storyboard Ready · Reference-Locked</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-white">
              Signature Narrative Sequences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scenarios')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            Explore all {scenarios.length} scenarios
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {featuredScenarios.map((scenario) => (
            <article
              key={scenario.id}
              className="flex flex-col justify-between rounded-xl border border-[#242731] bg-[#121318] p-6"
            >
              <div>
                <p className="text-xs text-[#A1A1AA]">
                  {scenario.act} · {scenario.chapterLabel} · {scenario.location}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  {scenario.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                  {scenario.summary}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[#242731] pt-4">
                <span className="text-xs text-[#94A3B8]">
                  {scenario.characterIds.length} cast ·{' '}
                  {scenario.recommendedFrameIds.length} ref frame
                  {scenario.recommendedFrameIds.length > 1 ? 's' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenScenario(scenario)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#171920] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] whitespace-nowrap shrink-0"
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  Load in Studio
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Quiet 3-pillar workflow overview */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-[#242731] pt-10 md:grid-cols-3">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
              <BookOpen className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              01. Edit &amp; Lock Character Traits
            </div>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Refine facial landmarks, attire details, or add custom character
              notes inside any profile so every scene inherits the exact same
              design rules.
            </p>
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
              <Layers className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              02. Pin Master Style Reference Frames
            </div>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Attach built-in or newly rendered frames as multimodal style
              references to enforce uniform lighting, grain, and color grading
              across sequences.
            </p>
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-white">
              <Film className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              03. Render Stills &amp; Motion Clips
            </div>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Generate 1K, 2K, or 4K production stills or animate sequences in
              16:9 landscape or 9:16 portrait directly from your locked cast and
              references.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
