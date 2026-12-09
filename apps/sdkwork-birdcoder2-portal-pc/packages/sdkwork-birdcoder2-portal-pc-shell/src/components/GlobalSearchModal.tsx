import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  CornerDownLeft,
  Plug,
  Search,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import {
  collectRegisteredSearchEntries,
  getCategoryCounts,
  GLOBAL_SEARCH_UI,
  GlobalSearchCategory,
  GlobalSearchEntry,
  searchGlobalIndex,
  SpecificSearchCategory,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectEntry: (entry: GlobalSearchEntry) => void;
}

const CATEGORIES: GlobalSearchCategory[] = ['all', 'docs', 'sdk', 'market'];

const CATEGORY_ICONS: Record<SpecificSearchCategory, React.ReactNode> = {
  docs: <BookOpen className="w-4 h-4" />,
  sdk: <Code2 className="w-4 h-4" />,
  market: <Plug className="w-4 h-4" />,
};

export function GlobalSearchModal({
  open,
  onClose,
  onSelectEntry,
}: GlobalSearchModalProps) {
  const { locale, accentPalette, formatBrandText, localizeBrandData } = usePreferences();
  const ui = localizeBrandData(GLOBAL_SEARCH_UI[locale]);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlobalSearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const entries = useMemo(
    () =>
      collectRegisteredSearchEntries({
        locale,
        formatBrandText,
        localizeBrandData,
      }),
    [locale, formatBrandText, localizeBrandData],
  );

  const counts = useMemo(() => getCategoryCounts(entries, query), [entries, query]);

  const results = useMemo(
    () => searchGlobalIndex(entries, category, query, 24),
    [entries, category, query],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category, open]);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const frame = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const activeEl = itemRefs.current[activeIndex];
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
        );
        return;
      }
      if (e.key === 'Enter' && results.length > 0) {
        const chosen = results[activeIndex] ?? results[0];
        if (chosen) {
          e.preventDefault();
          onSelectEntry(chosen);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, results, activeIndex, onClose, onSelectEntry]);

  if (!open) return null;

  return (
    <div
      data-testid="global-search-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-search-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-16 bg-[#040B18]/65 dark:bg-[#020611]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#0D1A30] ring-1 ring-[#0B1B36]/[0.1] dark:ring-white/[0.11] shadow-[0_32px_90px_-20px_rgba(2,6,17,0.58)] dark:shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] overflow-hidden max-h-[84vh] flex flex-col">
        <h2 id="global-search-title" className="sr-only">
          {ui.modalTitle}
        </h2>

        {/* Search Input Header */}
        <div className="px-4 sm:px-5 pt-4 pb-3 bg-[#F3F7FF] dark:bg-[#122241] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] shrink-0 space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#0A152B] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#2563EB]/45 dark:focus-within:ring-[#3B82F6]/50">
            <Search
              className="w-4 h-4 shrink-0"
              style={{ color: accentPalette.primary }}
            />
            <input
              ref={inputRef}
              type="text"
              data-testid="global-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.inputPlaceholder}
              aria-label={ui.inputPlaceholder}
              className="flex-1 min-w-0 bg-transparent text-sm text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                data-testid="global-search-clear"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={ui.clearAria}
                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white hover:bg-[#EFF5FF] dark:hover:bg-[#15284B] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              data-testid="global-search-close"
              onClick={onClose}
              aria-label={ui.closeAria}
              className="inline-flex items-center justify-center px-2 py-1 rounded-lg text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] bg-[#F3F7FF] hover:bg-[#E2ECFE] dark:bg-[#142647] dark:hover:bg-[#1C3666] transition-colors cursor-pointer shrink-0"
            >
              ESC
            </button>
          </div>

          {/* Category Filter Tabs + Result Count */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label={ui.modalTitle}
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/80 dark:bg-[#0B162C]"
            >
              {CATEGORIES.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    data-testid={`global-search-tab-${cat}`}
                    aria-selected={selected}
                    onClick={() => setCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                    }`}
                  >
                    <span>{ui.tabs[cat]}</span>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        selected ? 'text-white/85' : 'text-[#7A91B5] dark:text-[#7A91B5]'
                      }`}
                    >
                      {counts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums px-1">
              {ui.resultsSummary.replace('{count}', String(results.length))}
            </span>
          </div>
        </div>

        {/* Search Results List */}
        <div
          role="listbox"
          aria-label={ui.modalTitle}
          className="p-3 sm:p-4 overflow-y-auto codex-scroll space-y-1.5 flex-1"
        >
          {results.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-4">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                  {ui.emptyTitle}
                </p>
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] max-w-md mx-auto">
                  {ui.emptyHint}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {ui.quickQueries.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setQuery(sample);
                      inputRef.current?.focus();
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F3F7FF] hover:bg-[#E2ECFE] dark:bg-[#142647] dark:hover:bg-[#1C3666] text-[#0B1B36] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {sample}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {ui.resetBtn}
                </button>
              </div>
            </div>
          ) : (
            results.map((entry, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  data-testid={`global-search-result-${entry.id}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => onSelectEntry(entry)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F5F9FF] dark:bg-[#122241] hover:bg-[#E6EFFD] dark:hover:bg-[#172D56] text-[#0B1B36] dark:text-white'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`mt-0.5 w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-white dark:bg-[#0D1A33] text-[#2563EB] dark:text-[#38BDF8]'
                      }`}
                    >
                      {CATEGORY_ICONS[entry.category]}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold truncate max-w-full">
                          {entry.title}
                        </span>
                      </div>

                      <p
                        className={`text-[11px] font-mono truncate mt-0.5 ${
                          isActive ? 'text-white/85' : 'text-[#2563EB] dark:text-[#38BDF8]'
                        }`}
                      >
                        <span>{entry.subCategory}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{entry.identifier}</span>
                      </p>

                      <p
                        className={`text-xs line-clamp-1 mt-1 ${
                          isActive ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 self-center whitespace-nowrap ${
                      isActive ? 'text-white' : 'text-[#2563EB] dark:text-[#60A5FA]'
                    }`}
                  >
                    {isActive && <span className="hidden sm:inline">{ui.openAction}</span>}
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-5 py-2.5 bg-[#F3F7FF] dark:bg-[#122241] border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#4B6488] dark:text-[#93ACD3] shrink-0">
          <div className="flex items-center gap-4 font-mono">
            <span>↑↓ {ui.footerNavHint}</span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" />
              <span>{ui.footerOpenHint}</span>
            </span>
            <span>ESC {ui.footerCloseHint}</span>
          </div>
          <span className="font-mono text-[#2563EB] dark:text-[#38BDF8]">
            ⌘K / Ctrl+K
          </span>
        </div>
      </div>
    </div>
  );
}
