import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2, Search, X } from 'lucide-react';
import {
  filterLanguageGroups,
  getShortRegionLabel,
  type LanguagePickerGroup,
  type LanguagePickerItem,
} from '../utils/languageSearch';

interface LanguagePickerProps<T extends LanguagePickerItem> {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (code: string) => void;
  groups: LanguagePickerGroup<T>[];
  includeAutoOption?: boolean;
  autoOptionLabel?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
  placement?: 'top' | 'bottom';
  size?: 'sm' | 'md';
  triggerClassName?: string;
  popoverWidthClassName?: string;
  testId?: string;
}

export function LanguagePicker<T extends LanguagePickerItem>({
  id,
  ariaLabel,
  value,
  onChange,
  groups,
  includeAutoOption = false,
  autoOptionLabel = 'Auto-detect language',
  disabled = false,
  align = 'left',
  placement = 'bottom',
  size = 'md',
  triggerClassName = '',
  popoverWidthClassName = 'w-80 sm:w-96',
  testId,
}: LanguagePickerProps<T>) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<string>('all');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;

  const allLanguages = useMemo(
    () => groups.flatMap((group) => group.languages),
    [groups]
  );

  const selectedLanguage = useMemo(
    () => allLanguages.find((lang) => lang.code === value) ?? null,
    [allLanguages, value]
  );

  const filteredGroups = useMemo(
    () => filterLanguageGroups(groups, searchQuery, activeRegion),
    [groups, searchQuery, activeRegion]
  );

  const showAutoOption =
    includeAutoOption && !searchQuery.trim() && activeRegion === 'all';

  const flatOptionCodes = useMemo(() => {
    const codes: string[] = [];
    if (showAutoOption) codes.push('auto');
    for (const group of filteredGroups) {
      for (const lang of group.languages) {
        codes.push(lang.code);
      }
    }
    return codes;
  }, [filteredGroups, showAutoOption]);

  const totalMatches = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.languages.length, 0),
    [filteredGroups]
  );

  const closeAndReturnFocus = () => {
    setOpen(false);
    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 10);
  };

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAndReturnFocus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  // Autofocus search input and initialize highlight when opening
  useEffect(() => {
    if (open) {
      const currentIdx = flatOptionCodes.indexOf(value);
      setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      const focusTimer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => {
        window.clearTimeout(focusTimer);
      };
    } else {
      setSearchQuery('');
      setActiveRegion('all');
      setHighlightedIndex(0);
    }
  }, [open]);

  // Keep highlight index bounded when search or region filters change
  useEffect(() => {
    if (!open) return;
    setHighlightedIndex(0);
  }, [searchQuery, activeRegion, open]);

  // Keep highlighted option visible in scroll container
  useEffect(() => {
    if (!open) return;
    const code = flatOptionCodes[highlightedIndex];
    if (!code) return;
    const el = optionRefs.current.get(code);
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, flatOptionCodes, open]);

  const handleSelect = (code: string) => {
    onChange(code);
    closeAndReturnFocus();
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatOptionCodes.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % flatOptionCodes.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex(
        (prev) => (prev - 1 + flatOptionCodes.length) % flatOptionCodes.length
      );
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(flatOptionCodes.length - 1);
      return;
    }
    if (event.key === 'Enter') {
      const chosen = flatOptionCodes[highlightedIndex];
      if (chosen) {
        event.preventDefault();
        handleSelect(chosen);
      }
    }
  };

  const highlightedCode = flatOptionCodes[highlightedIndex] ?? null;
  const activeDescendantId = highlightedCode
    ? `${listboxId}-opt-${highlightedCode}`
    : undefined;

  const displayTitle =
    value === 'auto' && includeAutoOption
      ? autoOptionLabel
      : selectedLanguage
        ? `${selectedLanguage.nativeLabel} (${selectedLanguage.label})`
        : value;

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-1.5 text-xs min-h-[36px]'
      : 'px-3 py-2.5 text-sm min-h-[44px]';

  const placementClasses =
    placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';

  const alignClasses = align === 'right' ? 'end-0' : 'start-0';

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        data-testid={testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel ? `${ariaLabel}: ${displayTitle}` : displayTitle}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full inline-flex items-center justify-between gap-2 rounded-lg border border-stone-300 dark:border-[#2a3833] bg-white dark:bg-[#131917] text-start font-medium text-[#111815] dark:text-[#eef4f1] hover:border-stone-400 dark:hover:border-[#394d46] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none disabled:opacity-55 disabled:cursor-not-allowed transition-colors ${sizeClasses} ${triggerClassName}`}
      >
        <span className="truncate">{displayTitle}</span>
        <ChevronDown
          className={`w-4 h-4 text-stone-400 dark:text-[#7f948c] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel || 'Select language'}
          data-testid={testId ? `${testId}-popover` : undefined}
          className={`absolute z-50 ${placementClasses} ${alignClasses} ${popoverWidthClassName} max-w-[calc(100vw-2rem)] bg-white dark:bg-[#131917] border border-stone-200 dark:border-[#2a3833] ring-1 ring-black/5 dark:ring-white/10 rounded-xl shadow-2xl overflow-hidden animate-fade-in`}
        >
          {/* Search Bar */}
          <div className="p-2.5 border-b border-stone-200 dark:border-[#24302c] space-y-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-stone-400 dark:text-[#7f948c] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                role="combobox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-activedescendant={activeDescendantId}
                aria-autocomplete="list"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={`Search ${allLanguages.length} languages or regions…`}
                aria-label="Search languages by name, script, or region"
                className="w-full rounded-lg border border-stone-200 dark:border-[#2a3833] bg-stone-50 dark:bg-[#0e1412] ps-8 pe-7 py-1.5 text-xs text-[#111815] dark:text-[#eef4f1] placeholder:text-stone-400 dark:placeholder:text-[#7f948c] focus:bg-white dark:focus:bg-[#0e1412] focus:border-emerald-700 dark:focus:border-emerald-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear language search"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#111815] dark:hover:text-[#eef4f1]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* World Region Quick Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter languages by world region"
              className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeRegion === 'all'}
                onClick={() => setActiveRegion('all')}
                className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  activeRegion === 'all'
                    ? 'bg-emerald-700 dark:bg-emerald-400 text-white dark:text-[#061a14]'
                    : 'text-stone-600 dark:text-[#96aaa2] hover:bg-stone-100 dark:hover:bg-[#1b2421]'
                }`}
              >
                All ({allLanguages.length})
              </button>
              {groups.map((group) => {
                const isSelected = activeRegion === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveRegion(group.id)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-emerald-700 dark:bg-emerald-400 text-white dark:text-[#061a14]'
                        : 'text-stone-600 dark:text-[#96aaa2] hover:bg-stone-100 dark:hover:bg-[#1b2421]'
                    }`}
                  >
                    {getShortRegionLabel(group.id, group.label)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Results List */}
          <div
            id={listboxId}
            role="listbox"
            aria-label="Available languages"
            className="max-h-72 overflow-y-auto p-1.5 space-y-2"
          >
            {showAutoOption && (
              <button
                ref={(el) => {
                  if (el) optionRefs.current.set('auto', el);
                  else optionRefs.current.delete('auto');
                }}
                id={`${listboxId}-opt-auto`}
                type="button"
                role="option"
                aria-selected={value === 'auto'}
                onMouseEnter={() => setHighlightedIndex(0)}
                onClick={() => handleSelect('auto')}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-start transition-colors ${
                  value === 'auto'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
                    : highlightedCode === 'auto'
                      ? 'bg-stone-100 dark:bg-[#1b2421] text-[#111815] dark:text-[#eef4f1]'
                      : 'text-stone-700 dark:text-[#c7d6d0] hover:bg-stone-100 dark:hover:bg-[#1b2421]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Globe2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{autoOptionLabel}</span>
                </span>
                {value === 'auto' && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            )}

            {filteredGroups.length === 0 ? (
              <div className="py-8 px-4 text-center space-y-1.5">
                <p className="text-xs font-medium text-stone-700 dark:text-[#eef4f1]">
                  No languages match &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveRegion('all');
                  }}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Show all {allLanguages.length} languages
                </button>
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.id} className="space-y-0.5">
                  <div className="px-2.5 pt-1.5 pb-1 flex items-center justify-between text-[11px] font-semibold text-stone-400 dark:text-[#7f948c]">
                    <span>{group.label}</span>
                    <span className="font-mono tabular-nums">{group.languages.length}</span>
                  </div>
                  {group.languages.map((lang) => {
                    const isSelected = lang.code === value;
                    const isHighlighted = lang.code === highlightedCode;
                    const optionIdx = flatOptionCodes.indexOf(lang.code);
                    return (
                      <button
                        key={lang.code}
                        ref={(el) => {
                          if (el) optionRefs.current.set(lang.code, el);
                          else optionRefs.current.delete(lang.code);
                        }}
                        id={`${listboxId}-opt-${lang.code}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => {
                          if (optionIdx >= 0) setHighlightedIndex(optionIdx);
                        }}
                        onClick={() => handleSelect(lang.code)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs text-start transition-colors ${
                          isSelected
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
                            : isHighlighted
                              ? 'bg-stone-100 dark:bg-[#1b2421] text-[#111815] dark:text-[#eef4f1] ring-1 ring-emerald-700/30 dark:ring-emerald-400/40'
                              : 'text-[#111815] dark:text-[#eef4f1] hover:bg-stone-100 dark:hover:bg-[#1b2421]'
                        }`}
                      >
                        <span className="min-w-0 truncate">
                          <span>{lang.nativeLabel}</span>
                          <span className="text-stone-500 dark:text-[#96aaa2] font-normal">
                            {' '}
                            ({lang.label})
                          </span>
                          {lang.dir === 'rtl' && (
                            <span className="text-[10px] font-mono text-stone-400 dark:text-[#7f948c]">
                              {' '}
                              · RTL
                            </span>
                          )}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Quiet Footer Count & Keyboard Hint */}
          <div className="px-3 py-1.5 border-t border-stone-100 dark:border-[#1e2925] bg-stone-50/80 dark:bg-[#0e1412] flex items-center justify-between text-[11px] text-stone-500 dark:text-[#8fa59c]">
            <span className="font-mono tabular-nums">
              {totalMatches} of {allLanguages.length} languages
            </span>
            <span>↑↓ + Enter · Esc</span>
          </div>
        </div>
      )}
    </div>
  );
}
