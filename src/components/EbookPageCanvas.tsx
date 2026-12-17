import { BookOpen } from 'lucide-react';
import type { CharacterProfile } from '../types/continuity';
import type { EbookPage } from '../utils/ebookPagination';
import { CharacterSigil } from './CharacterSigil';

export type PaperTheme = 'parchment' | 'night';
export type HandwritingFont = 'caveat' | 'kalam';
export type FontScale = 'normal' | 'large';

interface EbookPageCanvasProps {
  page: EbookPage;
  side: 'left' | 'right' | 'single';
  paperTheme: PaperTheme;
  handwritingFont: HandwritingFont;
  fontScale: FontScale;
  onJumpToPage?: (pageNumber: number) => void;
  onInspectCharacter?: (character: CharacterProfile) => void;
  onOpenBook?: () => void;
}

export function EbookPageCanvas({
  page,
  side,
  paperTheme,
  handwritingFont,
  fontScale,
  onJumpToPage,
  onOpenBook,
}: EbookPageCanvasProps) {
  const isNight = paperTheme === 'night';
  const fontClass =
    handwritingFont === 'kalam' ? 'font-handwriting-alt' : 'font-handwriting';

  const surfaceClass =
    page.kind === 'cover'
      ? 'bg-gradient-to-br from-[#171311] via-[#0F0D11] to-[#08070A] text-[#F6EFE2]'
      : isNight
        ? side === 'left'
          ? 'book-leaf-night-left'
          : 'book-leaf-night-right'
        : side === 'left'
          ? 'book-leaf-parchment-left'
          : side === 'right'
            ? 'book-leaf-parchment-right'
            : 'book-leaf-parchment';

  const mutedText = isNight ? 'text-[#A89B87]' : 'text-[#78624B]';
  const borderTone = isNight ? 'border-[#332C26]' : 'border-[#C8B598]/70';
  const inkText = isNight ? 'text-[#EFE6D6]' : 'text-[#231A13]';
  const subInkText = isNight ? 'text-[#C6B8A2]' : 'text-[#4B3A2A]';

  const bodySizeClass =
    handwritingFont === 'kalam'
      ? fontScale === 'large'
        ? 'text-[17px] leading-[1.72]'
        : 'text-[15.5px] leading-[1.68]'
      : fontScale === 'large'
        ? 'text-[23px] leading-[1.52]'
        : 'text-[20.5px] leading-[1.48]';

  // 1. COVER PAGE
  if (page.kind === 'cover') {
    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-6 sm:p-9 ${surfaceClass}`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-sm border border-[#D4A24C]/35" />
        <div className="pointer-events-none absolute inset-4 rounded-sm border border-[#D4A24C]/15" />

        <div className="relative z-10 text-center pt-2">
          <p className="font-display text-[11px] uppercase tracking-[0.26em] text-[#D4A24C]">
            Resimli El Yazması Basım · {page.totalChapters} Bölüm
          </p>
          <h2
            className={`mt-2 ${fontClass} text-5xl font-bold tracking-wide text-[#FAF3E6] sm:text-6xl`}
          >
            {page.title}
          </h2>
          <p className={`mt-1 ${fontClass} text-xl text-[#D4C4A8]`}>
            {page.subtitle}
          </p>
        </div>

        <div className="relative z-10 my-4 overflow-hidden rounded border border-[#D4A24C]/35 shadow-2xl">
          <img
            src={page.coverImageUrl}
            alt="Uyuyan Kan Kapak Görseli"
            referrerPolicy="no-referrer"
            className="aspect-[16/10] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B090C]/70 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-3 pb-1 text-center">
          <p className="font-display text-xs uppercase tracking-[0.2em] text-[#B8A68B]">
            Enki&apos;nin Mirası · Derinkuyu · Göbeklitepe
          </p>
          {onOpenBook && (
            <button
              type="button"
              onClick={onOpenBook}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-medium text-white shadow-lg transition-colors hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Kitabı Aç ve Okumaya Başla
            </button>
          )}
        </div>
      </div>
    );
  }

  // 2. TABLE OF CONTENTS PAGE
  if (page.kind === 'toc') {
    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between px-6 py-7 sm:px-9 sm:py-8 ${surfaceClass}`}
      >
        <div>
          <p
            className={`border-b pb-2 text-center font-display text-[11px] uppercase tracking-[0.2em] ${borderTone} ${mutedText}`}
          >
            Uyuyan Kan · Fihrist
          </p>
          <h3
            className={`mt-4 text-center ${fontClass} text-3xl font-bold ${inkText}`}
          >
            {page.heading}
          </h3>
          <p className={`mt-1 text-center ${fontClass} text-lg ${mutedText}`}>
            {page.subtitle}
          </p>

          <ul className="mt-3 space-y-1">
            {page.entries.map((entry) => (
              <li key={entry.chapterNumber}>
                <button
                  type="button"
                  onClick={() => onJumpToPage?.(entry.pageNumber)}
                  className={`flex w-full items-baseline justify-between gap-2 border-b border-dashed py-0.5 text-left transition-opacity hover:opacity-75 ${borderTone}`}
                >
                  <span className={`${fontClass} text-[17px] leading-snug font-bold shrink-0 ${inkText}`}>
                    Bölüm {entry.chapterNumber}
                  </span>
                  <span className={`flex-1 truncate ${fontClass} text-[17px] leading-snug ${subInkText}`}>
                    {entry.shortTitle}
                  </span>
                  <span className={`font-display text-xs tabular-nums shrink-0 ${mutedText}`}>
                    s. {entry.pageNumber}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <p className={`text-center font-display text-xs tabular-nums ${mutedText}`}>
          — {page.pageNumber} —
        </p>
      </div>
    );
  }

  // 3. CHARACTER VISUAL PLATE (STRICTLY IMAGE-ONLY — NO CAPTIONS, NO TEXT, NO EXTRA INFO)
  if (page.kind === 'character-plate') {
    const items = page.items;
    const isMulti = items.length > 1;
    return (
      <div
        data-plate-type="image-only"
        className={`relative flex h-full w-full items-center justify-center p-4 sm:p-6 ${surfaceClass}`}
      >
        <div
          className={`grid h-full w-full gap-3 ${
            isMulti
              ? items.length === 2
                ? 'grid-cols-1 grid-rows-2'
                : 'grid-cols-2 grid-rows-2'
              : 'grid-cols-1 grid-rows-1'
          }`}
        >
          {items.map((item, idx) => {
            const char = item.character;
            const imgUrl = item.imageUrl || char.portraitUrl;
            return (
              <div
                key={`${char.id}-${item.formId ?? idx}`}
                className={`relative h-full w-full overflow-hidden rounded-sm border bg-[#0D0E12] ${borderTone} ${
                  isMulti && items.length === 3 && idx === 0 ? 'col-span-2' : ''
                }`}
              >
                {imgUrl ? (
                  <img
                    src={imgUrl}
                    alt={char.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_15%]"
                  />
                ) : (
                  <CharacterSigil character={char} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. NARRATIVE SCENE PLATE (STRICTLY IMAGE-ONLY — NO CAPTIONS, NO TEXT, NO EXTRA INFO)
  if (page.kind === 'scene-plate') {
    return (
      <div
        data-plate-type="scene-image-only"
        className={`relative flex h-full w-full items-center justify-center p-4 sm:p-6 ${surfaceClass}`}
      >
        <div
          className={`relative h-full w-full overflow-hidden rounded-sm border bg-[#0D0E12] ${borderTone}`}
        >
          <img
            src={page.imageUrl}
            alt={page.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>
    );
  }

  // 5. STORY PROSE PAGE (HANDWRITING TYPOGRAPHY)
  if (page.kind === 'story') {
    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between px-6 py-6 sm:px-9 sm:py-7 ${surfaceClass}`}
      >
        <div className="flex-1 overflow-hidden">
          <div
            className={`flex items-center justify-between gap-2 border-b pb-2 font-display text-[10px] uppercase tracking-[0.15em] ${borderTone} ${mutedText}`}
          >
            <span>{page.act}</span>
            <span className="truncate">{page.chapterTitle}</span>
          </div>

          {page.isChapterStart && (
            <div className="mt-3 mb-3 text-center">
              <p className={`font-display text-[11px] uppercase tracking-[0.22em] ${mutedText}`}>
                Bölüm {page.chapterNumber}
              </p>
              <h3 className={`${fontClass} text-[28px] font-bold leading-tight sm:text-[31px] ${inkText}`}>
                {page.shortTitle}
              </h3>
              <div
                aria-hidden="true"
                className={`mx-auto mt-1.5 h-px w-16 ${isNight ? 'bg-[#D4A24C]/50' : 'bg-[#8F704B]/50'}`}
              />
            </div>
          )}

          <div className={`mt-2 space-y-2.5 ${fontClass} ${bodySizeClass} ${inkText}`}>
            {page.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  paragraph === 'SON'
                    ? 'pt-3 text-center font-display text-sm font-semibold tracking-[0.28em] uppercase'
                    : page.isChapterStart && idx === 0
                      ? 'first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.82]'
                      : 'indent-5'
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <p className={`mt-2 text-center font-display text-xs tabular-nums ${mutedText}`}>
          — {page.pageNumber} —
        </p>
      </div>
    );
  }

  // 6. COLOPHON / BOOK END PAGE
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between px-7 py-8 text-center ${surfaceClass}`}
    >
      <p
        className={`border-b pb-2 font-display text-[11px] uppercase tracking-[0.2em] ${borderTone} ${mutedText}`}
      >
        Yayın Künyesi · Kitap Sonu
      </p>

      <div className="my-auto space-y-4">
        <p className={`font-display text-xs uppercase tracking-[0.24em] ${mutedText}`}>
          Son Söz
        </p>
        <h3 className={`${fontClass} text-4xl font-bold ${inkText}`}>
          Uyuyan Kan
        </h3>
        <p className={`mx-auto max-w-sm ${fontClass} text-2xl leading-relaxed ${subInkText}`}>
          {page.totalChapters} bölüm, {page.totalCharacters} karakter portresi ve{' '}
          {page.totalPages} sayfalık el yazması resimli basım burada tamamlanıyor.
        </p>
        <div className={`mx-auto h-px w-20 ${isNight ? 'bg-[#D4A24C]/40' : 'bg-[#8F704B]/40'}`} />
        <p className={`font-display text-xs uppercase tracking-[0.18em] ${mutedText}`}>
          Göbeklitepe&apos;den Yeni Şafağa
        </p>
      </div>

      <p className={`font-display text-xs tabular-nums ${mutedText}`}>
        — {page.pageNumber} —
      </p>
    </div>
  );
}
