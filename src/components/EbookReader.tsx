import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  List,
  Loader2,
  Moon,
  Printer,
  Sun,
  Users,
  X,
} from 'lucide-react';
import type { CharacterProfile, StyleReferenceFrame } from '../types/continuity';
import {
  buildIllustratedEbook,
  buildPublishableBookHtml,
  getOrderedVisualJumpItems,
  type EbookPage,
} from '../utils/ebookPagination';
import {
  EbookPageCanvas,
  type FontScale,
  type HandwritingFont,
  type PaperTheme,
} from './EbookPageCanvas';

interface EbookReaderProps {
  characters: CharacterProfile[];
  referenceFrames: StyleReferenceFrame[];
  onInspectCharacter: (character: CharacterProfile) => void;
  onOpenStudio: () => void;
}

const BOOKMARK_STORAGE_KEY = 'uyuyan_kan_ebook_yeni_page_v5';
const MANUSCRIPT_URL = '/assets/aistudio/Paste_December_16__2026_-_2_35PM_466f9482';

type FlipDirection = 'forward' | 'backward' | null;

async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:')) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image blob'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function EbookReader({
  characters,
  referenceFrames,
  onInspectCharacter,
  onOpenStudio,
}: EbookReaderProps) {
  const [rawManuscript, setRawManuscript] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');

  // Reader appearance preferences (defaults strictly to authentic handwriting on warm parchment)
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('parchment');
  const [handwritingFont, setHandwritingFont] = useState<HandwritingFont>('caveat');
  const [fontScale, setFontScale] = useState<FontScale>('normal');

  // Navigation & flip state (1-based page number)
  const [currentPage, setCurrentPage] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
      const parsed = saved ? Number.parseInt(saved, 10) : 1;
      return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
    } catch {
      return 1;
    }
  });
  const [flipDirection, setFlipDirection] = useState<FlipDirection>(null);
  const [flipLeafPages, setFlipLeafPages] = useState<{
    front: EbookPage;
    back: EbookPage;
  } | null>(null);
  const [isDesktopSpread, setIsDesktopSpread] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Drawers & Publish Modal
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isCastDrawerOpen, setIsCastDrawerOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [chapterSearch, setChapterSearch] = useState('');

  const touchStartXRef = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  // Load full UYUYAN KAN-YENİ manuscript
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    fetch(MANUSCRIPT_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Roman dosyası yüklenemedi (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setRawManuscript(text);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Roman metni okunamadı.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Track responsive spread mode (2-page spread on lg+, single page on mobile/tablet)
  useEffect(() => {
    const handleResize = () => setIsDesktopSpread(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Build illustrated paginated e-book deterministically
  const ebook = useMemo(() => {
    if (!rawManuscript) return null;
    return buildIllustratedEbook({
      rawManuscript,
      characters,
      referenceFrames,
    });
  }, [rawManuscript, characters, referenceFrames]);

  const totalPages = ebook?.pages.length ?? 0;

  const orderedVisuals = useMemo(
    () => (ebook ? getOrderedVisualJumpItems(ebook) : []),
    [ebook]
  );

  // Clamp saved page to valid bounds & persist
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARK_STORAGE_KEY, String(currentPage));
    } catch {
      // Ignore quota errors
    }
  }, [currentPage]);

  // Clear pending animation timer on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  // Spread calculation:
  // On desktop: Page 1 is the closed hardcover front cover; pages 2+ open as even-left / odd-right spreads (2-3, 4-5, 6-7...)
  const spreadLeftNumber = useMemo(() => {
    if (!isDesktopSpread) return currentPage;
    if (currentPage <= 1) return 1;
    return currentPage % 2 === 0 ? currentPage : currentPage - 1;
  }, [currentPage, isDesktopSpread]);

  const isClosedCover = isDesktopSpread && spreadLeftNumber === 1;

  const leftPageObj = ebook?.pages[spreadLeftNumber - 1] ?? null;
  const rightPageObj =
    !isDesktopSpread || isClosedCover
      ? null
      : (ebook?.pages[spreadLeftNumber] ?? null);

  const canGoPrev = spreadLeftNumber > 1;
  const canGoNext = ebook
    ? isClosedCover
      ? totalPages > 1
      : isDesktopSpread
        ? spreadLeftNumber + 2 <= totalPages
        : spreadLeftNumber + 1 <= totalPages
    : false;

  const jumpToPageDirect = useCallback(
    (targetPage: number) => {
      if (!ebook) return;
      const clamped = Math.max(1, Math.min(ebook.pages.length, targetPage));
      setFlipDirection(null);
      setFlipLeafPages(null);
      setCurrentPage(clamped);
      setIsTocOpen(false);
      setIsCastDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ebook]
  );

  const turnNext = useCallback(() => {
    if (!ebook || !canGoNext || flipDirection) return;

    if (!isDesktopSpread) {
      const nextNum = Math.min(totalPages, spreadLeftNumber + 1);
      const curr = ebook.pages[spreadLeftNumber - 1];
      const next = ebook.pages[nextNum - 1];
      setFlipLeafPages({ front: curr, back: next });
      setFlipDirection('forward');
      flipTimerRef.current = window.setTimeout(() => {
        setCurrentPage(nextNum);
        setFlipDirection(null);
        setFlipLeafPages(null);
      }, 420);
      return;
    }

    if (isClosedCover) {
      setCurrentPage(2);
      return;
    }

    const nextLeft = Math.min(totalPages, spreadLeftNumber + 2);
    const outgoingRight = ebook.pages[spreadLeftNumber];
    const incomingLeft = ebook.pages[nextLeft - 1];
    if (outgoingRight && incomingLeft) {
      setFlipLeafPages({ front: outgoingRight, back: incomingLeft });
      setFlipDirection('forward');
      flipTimerRef.current = window.setTimeout(() => {
        setCurrentPage(nextLeft);
        setFlipDirection(null);
        setFlipLeafPages(null);
      }, 500);
    } else {
      setCurrentPage(nextLeft);
    }
  }, [ebook, canGoNext, flipDirection, isDesktopSpread, isClosedCover, spreadLeftNumber, totalPages]);

  const turnPrev = useCallback(() => {
    if (!ebook || !canGoPrev || flipDirection) return;

    if (!isDesktopSpread) {
      const prevNum = Math.max(1, spreadLeftNumber - 1);
      const curr = ebook.pages[spreadLeftNumber - 1];
      const prev = ebook.pages[prevNum - 1];
      setFlipLeafPages({ front: curr, back: prev });
      setFlipDirection('backward');
      flipTimerRef.current = window.setTimeout(() => {
        setCurrentPage(prevNum);
        setFlipDirection(null);
        setFlipLeafPages(null);
      }, 420);
      return;
    }

    if (spreadLeftNumber <= 2) {
      setCurrentPage(1);
      return;
    }

    const prevLeft = Math.max(2, spreadLeftNumber - 2);
    const outgoingLeft = ebook.pages[spreadLeftNumber - 1];
    const incomingRight = ebook.pages[prevLeft];
    if (outgoingLeft && incomingRight) {
      setFlipLeafPages({ front: outgoingLeft, back: incomingRight });
      setFlipDirection('backward');
      flipTimerRef.current = window.setTimeout(() => {
        setCurrentPage(prevLeft);
        setFlipDirection(null);
        setFlipLeafPages(null);
      }, 500);
    } else {
      setCurrentPage(prevLeft);
    }
  }, [ebook, canGoPrev, flipDirection, isDesktopSpread, spreadLeftNumber]);

  // Keyboard arrow navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        isTocOpen ||
        isCastDrawerOpen ||
        isPublishModalOpen ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        if (e.key === 'Escape') {
          setIsTocOpen(false);
          setIsCastDrawerOpen(false);
          setIsPublishModalOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        turnNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        turnPrev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [turnNext, turnPrev, isTocOpen, isCastDrawerOpen, isPublishModalOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
    touchStartXRef.current = null;
    if (deltaX < -48) turnNext();
    else if (deltaX > 48) turnPrev();
  };

  const handleDownloadHtmlBook = async () => {
    if (!ebook || isExportingHtml) return;
    setIsExportingHtml(true);
    try {
      const uniqueUrls = new Set<string>();
      for (const page of ebook.pages) {
        if (page.kind === 'cover') uniqueUrls.add(page.coverImageUrl);
        if (page.kind === 'scene-plate') uniqueUrls.add(page.imageUrl);
        if (page.kind === 'character-plate') {
          page.items.forEach((item) => {
            const url = item.imageUrl || item.character.portraitUrl;
            if (url) uniqueUrls.add(url);
          });
        }
      }

      const imageDataMap: Record<string, string> = {};
      await Promise.all(
        Array.from(uniqueUrls).map(async (url) => {
          const dataUrl = await fetchImageAsDataUrl(url);
          if (dataUrl) imageDataMap[url] = dataUrl;
        })
      );

      const html = buildPublishableBookHtml(ebook, imageDataMap);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'Uyuyan-Kan-Resimli-El-Yazmasi-E-Kitap.html';
      a.click();
      URL.revokeObjectURL(blobUrl);
    } finally {
      setIsExportingHtml(false);
    }
  };

  const handlePrintBook = () => {
    setIsPublishModalOpen(false);
    window.setTimeout(() => window.print(), 120);
  };

  // Current chapter banner info
  const activeChapterLabel = useMemo(() => {
    const refPage = rightPageObj ?? leftPageObj;
    if (!refPage) return 'Uyuyan Kan';
    if (refPage.kind === 'cover') return 'Kapak · Resimli El Yazması Basım';
    if (refPage.kind === 'toc') return 'İçindekiler';
    if (refPage.kind === 'colophon') return 'Son Söz & Yayın Künyesi';
    if (refPage.kind === 'character-plate') {
      return refPage.chapterTitle;
    }
    return refPage.chapterTitle;
  }, [leftPageObj, rightPageObj]);

  const filteredChapters = useMemo(() => {
    if (!ebook) return [];
    const q = chapterSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return ebook.chapters;
    return ebook.chapters.filter(
      (c) =>
        c.title.toLocaleLowerCase('tr-TR').includes(q) ||
        String(c.chapterNumber) === q
    );
  }, [ebook, chapterSearch]);

  if (loading) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-[1440px] flex-col items-center justify-center gap-3 px-4 py-16">
        <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" aria-hidden="true" />
        <p className="font-handwriting text-2xl text-[#E4E4E7]">
          Uyuyan Kan sayfaları el yazması olarak diziliyor...
        </p>
      </section>
    );
  }

  if (loadError || !ebook || !leftPageObj) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-display text-2xl text-white">E-Kitap Yüklenemedi</p>
        <p className="mt-2 text-sm text-[#A1A1AA]">{loadError || 'Roman verisi bulunamadı.'}</p>
      </section>
    );
  }

  return (
    <>
      <section
        aria-label="Uyuyan Kan Resimli E-Kitap Okuyucu"
        className="no-print mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8"
      >
        {/* Top Reader Control Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242731] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTocOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#3F4556] hover:bg-[#191B22] whitespace-nowrap shrink-0"
            >
              <List className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
              İçindekiler ({ebook.chapters.length} Bölüm)
            </button>

            <button
              type="button"
              onClick={() => setIsCastDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#3F4556] hover:bg-[#191B22] whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5 text-[#D4A24C]" aria-hidden="true" />
              Görseller ({ebook.characterDebuts.length + ebook.styleShiftPlates.length + ebook.scenePlates.length})
            </button>

            {currentPage !== 1 && (
              <button
                type="button"
                onClick={() => jumpToPageDirect(1)}
                className="rounded-lg border border-[#242731] px-3 py-2 text-xs text-[#A1A1AA] transition-colors hover:text-white whitespace-nowrap shrink-0"
              >
                Kapağa Dön
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Handwriting Font Selector */}
            <div
              role="group"
              aria-label="El yazısı yazı tipi"
              className="inline-flex rounded-lg border border-[#242731] bg-[#121318] p-0.5"
            >
              <button
                type="button"
                onClick={() => setHandwritingFont('caveat')}
                aria-pressed={handwritingFont === 'caveat'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  handwritingFont === 'caveat'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                El Yazısı
              </button>
              <button
                type="button"
                onClick={() => setHandwritingFont('kalam')}
                aria-pressed={handwritingFont === 'kalam'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  handwritingFont === 'kalam'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Kalem Yazısı
              </button>
            </div>

            {/* Ink Size Toggle */}
            <button
              type="button"
              onClick={() =>
                setFontScale((s) => (s === 'normal' ? 'large' : 'normal'))
              }
              aria-label="Yazı boyutunu değiştir"
              className="rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#3F4556] whitespace-nowrap shrink-0"
            >
              {fontScale === 'normal' ? 'A+' : 'A−'}
            </button>

            {/* Parchment vs Night Paper */}
            <button
              type="button"
              onClick={() =>
                setPaperTheme((t) => (t === 'parchment' ? 'night' : 'parchment'))
              }
              aria-label="Sayfa kağıdı temasını değiştir"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#3F4556] whitespace-nowrap shrink-0"
            >
              {paperTheme === 'parchment' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#D4A24C]" aria-hidden="true" />
                  Gece
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                  Parşömen
                </>
              )}
            </button>

            {/* Publish / Export Book Action */}
            <button
              type="button"
              onClick={() => setIsPublishModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Kitap Olarak Yayınla
            </button>
          </div>
        </div>

        {/* Subtle Chapter Status Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
          <p className="truncate font-medium text-[#E4E4E7]">{activeChapterLabel}</p>
          <p className="font-mono tabular-nums text-[11px] text-[#71717A]">
            {isDesktopSpread && !isClosedCover && rightPageObj
              ? `Sayfa ${leftPageObj.pageNumber}–${rightPageObj.pageNumber} / ${totalPages}`
              : `Sayfa ${leftPageObj.pageNumber} / ${totalPages}`}{' '}
            · Çevirmek için sayfa kenarına tıklayın veya ← / → tuşlarını kullanın
          </p>
        </div>

        {/* 3D Open-Book Reading Desk */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="book-stage relative mt-5 flex items-center justify-center"
        >
          {/* Left Page Turn Arrow (Desktop) */}
          <button
            type="button"
            onClick={turnPrev}
            disabled={!canGoPrev || Boolean(flipDirection)}
            aria-label="Önceki sayfaya çevir"
            className="mr-3 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2C303D] bg-[#121318] text-white transition-colors hover:border-[#2563EB] hover:bg-[#181C28] disabled:cursor-not-allowed disabled:opacity-30 lg:flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Bound Hardcover Shell */}
          <div
            className={`relative transition-all duration-300 ${
              isClosedCover
                ? 'w-full max-w-[540px]'
                : isDesktopSpread
                  ? 'w-full max-w-[1140px]'
                  : 'w-full max-w-[540px]'
            }`}
          >
            {/* Hardcover Leather Board & Stacked Paper Fore-edges */}
            <div
              className={`relative rounded-xl border border-[#2F2721] bg-[#1A1512] p-2 shadow-[0_32px_90px_rgba(0,0,0,0.75)] sm:p-3 ${
                !isClosedCover && isDesktopSpread
                  ? 'before:pointer-events-none before:absolute before:inset-y-4 before:left-1 before:w-1.5 before:rounded-l before:bg-gradient-to-r before:from-[#CFC1A7] before:to-[#EFE4CE] after:pointer-events-none after:absolute after:inset-y-4 after:right-1 after:w-1.5 after:rounded-r after:bg-gradient-to-l after:from-[#CFC1A7] after:to-[#EFE4CE]'
                  : ''
              }`}
            >
              {/* Single Closed Cover OR Single Mobile Page */}
              {isClosedCover || !isDesktopSpread ? (
                <div className="relative h-[640px] w-full overflow-hidden rounded-lg sm:h-[700px]">
                  <div
                    onClick={() => {
                      if (isClosedCover) turnNext();
                    }}
                    className={`h-full w-full ${isClosedCover ? 'cursor-pointer' : ''}`}
                  >
                    <EbookPageCanvas
                      page={leftPageObj}
                      side="single"
                      paperTheme={paperTheme}
                      handwritingFont={handwritingFont}
                      fontScale={fontScale}
                      onJumpToPage={jumpToPageDirect}
                      onInspectCharacter={onInspectCharacter}
                      onOpenBook={() => jumpToPageDirect(2)}
                    />
                  </div>

                  {/* Mobile 3D Flip Overlay */}
                  {!isDesktopSpread && flipDirection && flipLeafPages && (
                    <div
                      className={`pointer-events-none absolute inset-0 z-20 ${
                        flipDirection === 'forward'
                          ? 'animate-flip-forward'
                          : 'animate-flip-backward'
                      }`}
                    >
                      <div className="book-backface-hidden absolute inset-0 overflow-hidden rounded-lg shadow-2xl">
                        <EbookPageCanvas
                          page={flipLeafPages.front}
                          side="single"
                          paperTheme={paperTheme}
                          handwritingFont={handwritingFont}
                          fontScale={fontScale}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Desktop Two-Page Open Spread */
                <div className="relative grid h-[670px] grid-cols-2 overflow-hidden rounded-lg">
                  {/* Left Verso Page */}
                  <div
                    onClick={() => {
                      if (canGoPrev) turnPrev();
                    }}
                    title={canGoPrev ? 'Önceki sayfaya çevirmek için tıklayın' : undefined}
                    className={`group relative h-full overflow-hidden border-r border-black/15 ${
                      canGoPrev ? 'cursor-pointer' : ''
                    }`}
                  >
                    <EbookPageCanvas
                      page={leftPageObj}
                      side="left"
                      paperTheme={paperTheme}
                      handwritingFont={handwritingFont}
                      fontScale={fontScale}
                      onJumpToPage={jumpToPageDirect}
                      onInspectCharacter={onInspectCharacter}
                    />
                    {canGoPrev && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-10 w-10 bg-gradient-to-tr from-black/15 via-black/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    )}
                  </div>

                  {/* Right Recto Page */}
                  <div
                    onClick={() => {
                      if (canGoNext) turnNext();
                    }}
                    title={canGoNext ? 'Sonraki sayfaya çevirmek için tıklayın' : undefined}
                    className={`group relative h-full overflow-hidden ${
                      canGoNext ? 'cursor-pointer' : ''
                    }`}
                  >
                    {rightPageObj ? (
                      <EbookPageCanvas
                        page={rightPageObj}
                        side="right"
                        paperTheme={paperTheme}
                        handwritingFont={handwritingFont}
                        fontScale={fontScale}
                        onJumpToPage={jumpToPageDirect}
                        onInspectCharacter={onInspectCharacter}
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center ${
                          paperTheme === 'night'
                            ? 'book-leaf-night-right'
                            : 'book-leaf-parchment-right'
                        }`}
                      >
                        <p className="font-handwriting text-xl opacity-45">
                          — Kitap Sonu —
                        </p>
                      </div>
                    )}
                    {canGoNext && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 h-10 w-10 bg-gradient-to-tl from-black/15 via-black/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    )}
                  </div>

                  {/* Center Book Gutter Spine Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-10 -translate-x-1/2 bg-gradient-to-r from-black/0 via-black/22 to-black/0"
                  />

                  {/* 3D Turning Page Leaf Overlay (Forward: Right -> Left) */}
                  {flipDirection === 'forward' && flipLeafPages && (
                    <div className="animate-flip-forward pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 shadow-2xl">
                      <div className="book-backface-hidden absolute inset-0 overflow-hidden">
                        <EbookPageCanvas
                          page={flipLeafPages.front}
                          side="right"
                          paperTheme={paperTheme}
                          handwritingFont={handwritingFont}
                          fontScale={fontScale}
                        />
                      </div>
                      <div
                        className="book-backface-hidden absolute inset-0 overflow-hidden"
                        style={{ transform: 'rotateY(180deg)' }}
                      >
                        <EbookPageCanvas
                          page={flipLeafPages.back}
                          side="left"
                          paperTheme={paperTheme}
                          handwritingFont={handwritingFont}
                          fontScale={fontScale}
                        />
                      </div>
                    </div>
                  )}

                  {/* 3D Turning Page Leaf Overlay (Backward: Left -> Right) */}
                  {flipDirection === 'backward' && flipLeafPages && (
                    <div className="animate-flip-backward pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 shadow-2xl">
                      <div className="book-backface-hidden absolute inset-0 overflow-hidden">
                        <EbookPageCanvas
                          page={flipLeafPages.front}
                          side="left"
                          paperTheme={paperTheme}
                          handwritingFont={handwritingFont}
                          fontScale={fontScale}
                        />
                      </div>
                      <div
                        className="book-backface-hidden absolute inset-0 overflow-hidden"
                        style={{ transform: 'rotateY(180deg)' }}
                      >
                        <EbookPageCanvas
                          page={flipLeafPages.back}
                          side="right"
                          paperTheme={paperTheme}
                          handwritingFont={handwritingFont}
                          fontScale={fontScale}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Page Turn Arrow (Desktop) */}
          <button
            type="button"
            onClick={turnNext}
            disabled={!canGoNext || Boolean(flipDirection)}
            aria-label="Sonraki sayfaya çevir"
            className="ml-3 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2C303D] bg-[#121318] text-white transition-colors hover:border-[#2563EB] hover:bg-[#181C28] disabled:cursor-not-allowed disabled:opacity-30 lg:flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Bottom Page Scrubber & Mobile Flip Buttons */}
        <div className="mx-auto mt-6 flex max-w-[1140px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <button
              type="button"
              onClick={turnPrev}
              disabled={!canGoPrev || Boolean(flipDirection)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#3F4556] disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Önceki Sayfa
            </button>
            <button
              type="button"
              onClick={turnNext}
              disabled={!canGoNext || Boolean(flipDirection)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#3F4556] disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0 sm:hidden"
            >
              Sonraki Sayfa
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-1 items-center gap-3 sm:px-6">
            <label htmlFor="ebook-page-scrubber" className="sr-only">
              Sayfa kaydırıcı
            </label>
            <input
              id="ebook-page-scrubber"
              type="range"
              min={1}
              max={totalPages}
              value={currentPage}
              onChange={(e) => jumpToPageDirect(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
            />
            <span className="font-mono text-xs tabular-nums text-[#A1A1AA] whitespace-nowrap shrink-0">
              {currentPage} / {totalPages}
            </span>
          </div>

          <button
            type="button"
            onClick={turnNext}
            disabled={!canGoNext || Boolean(flipDirection)}
            className="hidden items-center gap-1.5 rounded-lg border border-[#2C303D] bg-[#121318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#3F4556] disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0 sm:inline-flex"
          >
            Sonraki Sayfa
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Character & Scene Visual Jump Strip */}
        <div className="mx-auto mt-8 max-w-[1140px] border-t border-[#242731] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#E4E4E7]">
                Karakter ve Sahne Görselleri Hızlı Geçiş Şeridi
              </p>
              <p className="text-[11px] text-[#71717A]">
                Karakterlerin ilk kez görüldükleri sayfalara, Adamu&apos;nun zırhlı formuna ve önemli sahne illüstrasyonlarına doğrudan gidin.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStudio}
              className="text-xs font-medium text-[#60A5FA] hover:text-white"
            >
              Yeni Sahne Görseli Üret →
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-2" data-testid="visual-jump-strip">
            {orderedVisuals.map((item) => {
              const isActive =
                item.platePageNumber === leftPageObj.pageNumber ||
                item.platePageNumber === rightPageObj?.pageNumber;

              if (item.kind === 'debut') {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => jumpToPageDirect(item.platePageNumber)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-[#3B82F6] bg-[#172136]'
                        : 'border-[#242731] bg-[#121318] hover:border-[#2563EB] hover:bg-[#171B26]'
                    }`}
                  >
                    <span className="font-handwriting text-lg font-semibold text-white">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-[#94A3B8]">
                      s.{item.platePageNumber}→{item.debutPageNumber}
                    </span>
                  </button>
                );
              }

              if (item.kind === 'style-shift') {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => jumpToPageDirect(item.platePageNumber)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-[#60A5FA] bg-[#1C2A45]'
                        : 'border-[#2563EB]/45 bg-[#121826] hover:border-[#60A5FA] hover:bg-[#172136]'
                    }`}
                  >
                    <span className="font-handwriting text-lg font-semibold text-[#DBEAFE]">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-[#60A5FA]">
                      s.{item.platePageNumber}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => jumpToPageDirect(item.platePageNumber)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#F59E0B] bg-[#2B2316]'
                      : 'border-[#D4A24C]/40 bg-[#171512] hover:border-[#D4A24C] hover:bg-[#231E16]'
                  }`}
                >
                  <span className="font-handwriting text-lg font-semibold text-[#FDE68A]">
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-[#D4A24C]">
                    s.{item.platePageNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Drawer 1: Full Table of Contents */}
      {isTocOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bölüm İçindekiler"
          className="no-print fixed inset-0 z-50 flex justify-start bg-black/75 backdrop-blur-xs"
          onClick={() => setIsTocOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-r border-[#242731] bg-[#0F1015]"
          >
            <div className="flex items-center justify-between border-b border-[#242731] px-5 py-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  İçindekiler
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Uyuyan Kan · {ebook.chapters.length} Bölüm · {totalPages} Sayfa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTocOpen(false)}
                aria-label="İçindekileri kapat"
                className="rounded-lg border border-[#242731] p-2 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-[#242731] px-5 py-3">
              <input
                type="search"
                value={chapterSearch}
                onChange={(e) => setChapterSearch(e.target.value)}
                placeholder="Bölüm numarası veya başlık ara..."
                className="w-full rounded-lg border border-[#2C303D] bg-[#121318] px-3 py-2 text-xs text-white placeholder-[#71717A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3">
              <ul className="space-y-1">
                {filteredChapters.map((ch) => (
                  <li key={ch.chapterNumber}>
                    <button
                      type="button"
                      onClick={() => jumpToPageDirect(ch.startPageNumber)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[#171922]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#71717A]">
                          {ch.act} · Bölüm {ch.chapterNumber}
                        </p>
                        <p className="truncate font-handwriting text-xl text-[#F4F4F5]">
                          {ch.shortTitle}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#60A5FA] shrink-0">
                        s. {ch.startPageNumber}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Drawer 2: Character Visual Placement Index (Verifying N-1 Rule) */}
      {isCastDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Karakter Giriş Sayfaları"
          className="no-print fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          onClick={() => setIsCastDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[#242731] bg-[#0F1015]"
          >
            <div className="flex items-center justify-between border-b border-[#242731] px-5 py-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  Karakter İllüstrasyon Haritası
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Her karakter ilk göründüğü sayfadan tam 1 sayfa önce görsel olarak yer alır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCastDrawerOpen(false)}
                aria-label="Karakter haritasını kapat"
                className="rounded-lg border border-[#242731] p-2 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {orderedVisuals.map((item) => {
                const charObj = item.characterId
                  ? characters.find((c) => c.id === item.characterId)
                  : undefined;
                const thumbUrl = item.imageUrl || charObj?.portraitUrl;
                const isScene = item.kind === 'scene';
                const isShift = item.kind === 'style-shift';

                return (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                      isShift
                        ? 'border-[#2563EB]/45 bg-[#121826]'
                        : isScene
                          ? 'border-[#D4A24C]/35 bg-[#161411]'
                          : 'border-[#242731] bg-[#121318]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-md object-cover object-top shrink-0 border border-[#2C303D]"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md border border-[#2C303D] bg-[#0B0C10] font-display text-lg text-[#D4A24C] shrink-0">
                          {item.label.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-handwriting text-xl font-bold text-white">
                          {item.label}
                        </p>
                        <p className="truncate text-[11px] text-[#A1A1AA]">
                          {item.kind === 'debut'
                            ? `Bölüm ${item.chapterNumber} · Görsel: s. ${item.platePageNumber} → Metin: s. ${item.debutPageNumber}`
                            : `Bölüm ${item.chapterNumber} · Görsel: s. ${item.platePageNumber}`}
                        </p>
                        {item.sublabel && (
                          <p className="truncate text-[10px] text-[#60A5FA]">
                            {item.sublabel}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToPageDirect(item.platePageNumber)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                        isScene
                          ? 'border border-[#D4A24C]/55 bg-[#272017] text-[#FDE68A] hover:bg-[#3A2E1E]'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isScene ? 'Sahneye Git' : 'Görsele Git'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Publish & Export Book Edition */}
      {isPublishModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kitap Olarak Yayınla"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setIsPublishModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border border-[#242731] bg-[#121318] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#60A5FA]">
                  Basıma ve Yayına Hazır E-Kitap
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-white">
                  Uyuyan Kan — Yayınlama Seçenekleri
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                aria-label="Yayınlama penceresini kapat"
                className="rounded-lg border border-[#242731] p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              Romanın tamamı ({ebook.chapters.length} bölüm, {totalPages} sayfa) el yazısı
              tipografiyle ve her karakterin illüstrasyonu ilk göründüğü sayfadan bir önceki
              sayfada yer alacak şekilde kitap formatında hazırlanmıştır.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handlePrintBook}
                className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#2563EB]/60 bg-[#172554]/45 p-4 text-left transition-colors hover:bg-[#172554]/70"
              >
                <div className="flex items-start gap-3">
                  <Printer className="mt-0.5 h-5 w-5 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      PDF / Basılı Kitap Olarak Kaydet (A5 Kitap Dizgisi)
                    </p>
                    <p className="mt-0.5 text-xs text-[#CBD5E1]">
                      Tarayıcı yazdırma iletişim kutusundan &quot;PDF olarak kaydet&quot; seçerek
                      kapaklı, resimli ve sayfa kırılımlı basıma hazır PDF alın.
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={isExportingHtml}
                onClick={handleDownloadHtmlBook}
                className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#2C303D] bg-[#0E1016] p-4 text-left transition-colors hover:border-[#3F4556] disabled:opacity-60"
              >
                <div className="flex items-start gap-3">
                  {isExportingHtml ? (
                    <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#D4A24C]" aria-hidden="true" />
                  ) : (
                    <Download className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A24C]" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Bağımsız Yayınlanabilir E-Kitap (.html) İndir
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      Tüm karakter görselleri gömülü, çevrimdışı açılabilen ve doğrudan web&apos;de
                      yayınlanabilen eksiksiz el yazması kitap dosyası indirir.
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print-Only Complete Book Layout (Hidden on screen, active on window.print()) */}
      <div className="print-book-only hidden">
        {ebook.pages.map((page) => (
          <div key={`print-${page.id}`} className="print-book-page min-h-[96vh]">
            <EbookPageCanvas
              page={page}
              side="single"
              paperTheme="parchment"
              handwritingFont={handwritingFont}
              fontScale={fontScale}
            />
          </div>
        ))}
      </div>
    </>
  );
}
