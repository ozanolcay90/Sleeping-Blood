import { useState } from 'react';
import { Film, Plus } from 'lucide-react';
import type { CharacterProfile, NarrativeScenario } from '../types/continuity';

interface ScenariosPanelProps {
  scenarios: NarrativeScenario[];
  characters: CharacterProfile[];
  onLoadScenario: (scenario: NarrativeScenario) => void;
  onAddScenario: (scenario: NarrativeScenario) => void;
}

export function ScenariosPanel({
  scenarios,
  characters,
  onLoadScenario,
  onAddScenario,
}: ScenariosPanelProps) {
  const [actFilter, setActFilter] = useState<'all' | 'Act I' | 'Act II'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [title, setTitle] = useState('');
  const [chapterLabel, setChapterLabel] = useState('Custom Scene');
  const [act, setAct] = useState<'Act I' | 'Act II'>('Act I');
  const [location, setLocation] = useState('');
  const [scenePrompt, setScenePrompt] = useState('');
  const [cameraMovement, setCameraMovement] = useState(
    'Slow steady 35mm anamorphic tracking shot maintaining uninterrupted facial and costume continuity.'
  );
  const [selectedCharIds, setSelectedCharIds] = useState<string[]>([
    characters[0]?.id ?? 'ozan-adamu',
  ]);
  const [error, setError] = useState('');

  const filtered = scenarios.filter((s) =>
    actFilter === 'all' ? true : s.act === actFilter
  );

  const toggleCharacter = (id: string) => {
    setSelectedCharIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scenePrompt.trim()) {
      setError('Please enter both a scenario title and a visual scene description.');
      return;
    }

    const formMap: Record<string, string> = {};
    for (const id of selectedCharIds) {
      const char = characters.find((c) => c.id === id);
      if (char?.forms[0]) {
        formMap[id] = char.forms[0].id;
      }
    }

    const newScenario: NarrativeScenario = {
      id: `custom-sc-${Date.now()}`,
      chapterLabel: chapterLabel.trim() || 'Custom Scene',
      act,
      title: title.trim(),
      location: location.trim() || 'Custom Location',
      atmosphere: 'Matches locked Master Style Reference Frame lighting',
      summary: scenePrompt.trim(),
      characterIds: selectedCharIds,
      characterFormMap: formMap,
      recommendedFrameIds: ['ref-obsidian-awakening'],
      scenePrompt: scenePrompt.trim(),
      cameraMovement: cameraMovement.trim(),
    };

    onAddScenario(newScenario);
    setTitle('');
    setLocation('');
    setScenePrompt('');
    setError('');
    setShowCreateForm(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#242731] pb-6">
        <div>
          <p className="text-xs text-[#A1A1AA]">
            Chapters 1–85 · Pre-Mapped Cast, Era Forms &amp; Style References
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-white">
            Narrative Scenarios &amp; Sequences
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#242731] bg-[#121318] p-1">
            {(['all', 'Act I', 'Act II'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActFilter(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  actFilter === tab
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {tab === 'all' ? 'All Chapters' : tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showCreateForm ? 'Close Form' : 'Add Scenario'}
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreateScenario}
          className="mt-6 space-y-4 rounded-xl border border-[#2C303D] bg-[#121318] p-6"
        >
          <h2 className="font-display text-2xl font-semibold text-white">
            Create Custom Narrative Scenario
          </h2>
          {error && (
            <p role="alert" className="rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-xs text-red-200">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sc-title" className="block text-xs font-medium text-[#CBD5E1]">
                Scenario Title
              </label>
              <input
                id="sc-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Training Inside Derinkuyu"
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sc-chapter" className="block text-xs font-medium text-[#CBD5E1]">
                Chapter Reference
              </label>
              <input
                id="sc-chapter"
                type="text"
                value={chapterLabel}
                onChange={(e) => setChapterLabel(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sc-act" className="block text-xs font-medium text-[#CBD5E1]">
                Act
              </label>
              <select
                id="sc-act"
                value={act}
                onChange={(e) => setAct(e.target.value as 'Act I' | 'Act II')}
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="Act I">Act I (Ch. 1–30)</option>
                <option value="Act II">Act II (Ch. 31–85)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sc-location" className="block text-xs font-medium text-[#CBD5E1]">
                Location &amp; Setting
              </label>
              <input
                id="sc-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Torch-lit tuff chamber beneath Cappadocia"
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sc-camera" className="block text-xs font-medium text-[#CBD5E1]">
                Camera Movement (For Video)
              </label>
              <input
                id="sc-camera"
                type="text"
                value={cameraMovement}
                onChange={(e) => setCameraMovement(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sc-prompt" className="block text-xs font-medium text-[#CBD5E1]">
              Visual Action &amp; Staging
            </label>
            <textarea
              id="sc-prompt"
              rows={3}
              value={scenePrompt}
              onChange={(e) => setScenePrompt(e.target.value)}
              placeholder="Describe character blocking, expressions, environmental action, and visual focus..."
              className="mt-1.5 w-full rounded-lg border border-[#2C303D] bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#CBD5E1]">
              Participating Cast
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {characters.map((char) => {
                const active = selectedCharIds.includes(char.id);
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => toggleCharacter(char.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-[#2C303D] bg-[#0B0C10] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {char.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg border border-[#2C303D] px-4 py-2 text-sm font-medium text-[#D4D4D8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Save Scenario
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((scenario, idx) => {
          const castNames = scenario.characterIds
            .map((id) => characters.find((c) => c.id === id)?.name)
            .filter(Boolean)
            .join(', ');

          return (
            <article
              key={scenario.id}
              className="flex flex-col justify-between rounded-xl border border-[#242731] bg-[#121318] p-6 transition-colors hover:border-[#3F4454]"
            >
              <div>
                <p className="text-xs text-[#A1A1AA]">
                  <span className="font-mono tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>{' '}
                  · {scenario.act} · {scenario.chapterLabel} · {scenario.location}
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  {scenario.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                  {scenario.summary}
                </p>

                <div className="mt-4 space-y-1.5 border-t border-[#242731] pt-3.5 text-xs">
                  <p className="text-[#A1A1AA]">
                    <span className="text-[#71717A]">Cast:</span>{' '}
                    {castNames || 'Unassigned'}
                  </p>
                  <p className="text-[#A1A1AA]">
                    <span className="text-[#71717A]">Lighting:</span>{' '}
                    {scenario.atmosphere}
                  </p>
                  <p className="text-[#A1A1AA]">
                    <span className="text-[#71717A]">Camera:</span>{' '}
                    {scenario.cameraMovement}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#242731] pt-4">
                <span className="text-xs font-mono tabular-nums text-[#71717A]">
                  {scenario.recommendedFrameIds.length} style ref locked
                </span>
                <button
                  type="button"
                  onClick={() => onLoadScenario(scenario)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  Load in Studio
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
