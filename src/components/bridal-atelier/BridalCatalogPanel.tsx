'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Heart,
  Home,
  Search,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import {
  BRIDAL_CATALOG_ITEMS,
  BridalCatalogTab,
  BridalCeremonyId,
  BridalLookItem,
  BridalLookSelection,
  CEREMONY_TILES,
  SLOT_META,
} from '../../data/bridalLookBuilderData';
import { formatINR } from '../../data/bridalAtelierData';

interface BridalCatalogPanelProps {
  isLight: boolean;
  look: BridalLookSelection;
  activeTab: BridalCatalogTab;
  activeCeremony: BridalCeremonyId | null;
  searchQuery: string;
  savedOnly: boolean;
  savedKeys: string[];
  onChangeTab: (tab: BridalCatalogTab) => void;
  onToggleCeremony: (ceremony: BridalCeremonyId) => void;
  onClearCeremony: () => void;
  onApplyCeremonyFullLook: (ceremony: BridalCeremonyId) => void;
  onChangeSearch: (q: string) => void;
  onToggleSaved: (key: string) => void;
  onWearItem: (item: BridalLookItem, sourceEl: HTMLElement | null) => void;
  onResetAllFilters: () => void;
  onToggleSavedOnly: (next: boolean) => void;
  onRunStylist: () => void;
  onProfileClick: () => void;
}

const CATALOG_TABS: { id: BridalCatalogTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'makeup', label: 'Makeup' },
  { id: 'hair', label: 'Hairstyle' },
  { id: 'draping', label: 'Draping' },
  { id: 'nails', label: 'Nails' },
  { id: 'ceremonies', label: 'Ceremonies' },
];

export const BridalCatalogPanel: React.FC<BridalCatalogPanelProps> = ({
  isLight,
  look,
  activeTab,
  activeCeremony,
  searchQuery,
  savedOnly,
  savedKeys,
  onChangeTab,
  onToggleCeremony,
  onClearCeremony,
  onApplyCeremonyFullLook,
  onChangeSearch,
  onToggleSaved,
  onWearItem,
  onResetAllFilters,
  onToggleSavedOnly,
  onRunStylist,
  onProfileClick,
}) => {
  const tabRowRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<BridalCatalogTab, HTMLButtonElement | null>>>({});
  const [underline, setUnderline] = useState({ left: 0, width: 0, ready: false });
  const [filterAnimKey, setFilterAnimKey] = useState(0);

  // Measure sliding underline for active tab
  const updateUnderline = () => {
    const row = tabRowRef.current;
    const btn = tabButtonRefs.current[activeTab];
    if (!row || !btn) return;
    setUnderline({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updateUnderline();
  }, [activeTab]);

  useEffect(() => {
    const onResize = () => updateUnderline();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTab]);

  // Trigger staggered card entrance animation whenever filters change
  useEffect(() => {
    setFilterAnimKey((k) => k + 1);
  }, [activeTab, activeCeremony, searchQuery, savedOnly]);

  const activeSet = useMemo(() => new Set(Object.values(look)), [look]);
  const savedSet = useMemo(() => new Set(savedKeys), [savedKeys]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BRIDAL_CATALOG_ITEMS.filter((item) => {
      if (savedOnly && !savedSet.has(item.key)) return false;
      if (activeCeremony && item.ceremony !== activeCeremony) return false;
      if (activeTab !== 'all' && activeTab !== 'ceremonies' && item.slot !== activeTab) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.detail} ${item.ceremonyLabel} ${SLOT_META[item.slot].label} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, activeCeremony, searchQuery, savedOnly, savedSet]);

  const activeCeremonyMeta = activeCeremony
    ? CEREMONY_TILES.find((c) => c.id === activeCeremony)
    : null;

  const gridHeading = savedOnly
    ? 'Saved pieces'
    : activeCeremonyMeta
      ? `${activeCeremonyMeta.name} picks`
      : activeTab === 'ceremonies'
        ? 'Ceremony curated pieces'
        : 'Popular in bridal style';

  const panelClass = isLight
    ? 'bg-[#f7f6f3] border border-[#F8E5EC] shadow-[0_1px_1px_rgba(0,0,0,0.02),0_10px_30px_-18px_rgba(40,30,20,0.18)]'
    : 'bg-[#2B2028] border border-[#402A37] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.5)]';

  const bottomNavActive: 'home' | 'explore' | 'saved' = savedOnly
    ? 'saved'
    : activeTab === 'all' && !activeCeremony && !searchQuery
      ? 'explore'
      : 'explore';

  return (
    <div className={`flex h-full max-h-[820px] flex-col overflow-hidden rounded-[14px] ${panelClass}`}>
      {/* Search Pill */}
      <div className="px-3.5 pt-3.5">
        <div
          className={`flex h-[40px] items-center gap-2 rounded-[22px] border px-3.5 transition-shadow ${
            isLight
              ? 'border-[#ebe8e2] bg-white shadow-[0_2px_10px_rgba(40,30,20,0.05)] focus-within:border-[#c9c3b8]'
              : 'border-[#402A37] bg-[#191419] shadow-[0_2px_12px_rgba(0,0,0,0.28)] focus-within:border-[#FF91BE]'
          }`}
        >
          <Search
            className={`h-3.5 w-3.5 shrink-0 ${
              isLight ? 'text-[#98778A]' : 'text-[#98778A]'
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search makeup, hairstyles, draping..."
            aria-label="Search bridal makeup, hairstyles, draping, and ceremonies"
            className={`w-full bg-transparent text-[12px] outline-none ${
              isLight
                ? 'text-[#191419] placeholder:text-[#98778A]'
                : 'text-[#FFF9F7] placeholder:text-[#98778A]'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="Clear search"
              className={`cursor-pointer rounded-full p-0.5 ${
                isLight ? 'text-[#98778A] hover:text-[#191419]' : 'text-[#98778A] hover:text-[#FFF9F7]'
              }`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Sliding-Underline Category Tabs */}
      <div
        className={`relative mt-2.5 border-b px-3.5 ${
          isLight ? 'border-[#F8E5EC]' : 'border-[#402A37]'
        }`}
      >
        <div
          ref={tabRowRef}
          className="bridal-no-scrollbar relative flex items-center gap-4 overflow-x-auto pb-2.5 pt-1"
          role="tablist"
          aria-label="Bridal service categories"
        >
          {CATALOG_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  onToggleSavedOnly(false);
                  onChangeTab(tab.id);
                }}
                className={`shrink-0 cursor-pointer text-[12px] transition-colors ${
                  isActive
                    ? isLight
                      ? 'font-medium text-[#191419]'
                      : 'font-medium text-[#FFF9F7]'
                    : isLight
                      ? 'font-normal text-[#98778A] hover:text-[#67505D]'
                      : 'font-normal text-[#98778A] hover:text-[#DDBACB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          {/* Sliding 2px Ink Bar */}
          {underline.ready && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-0 h-[2px] rounded-full transition-all duration-[400ms] [transition-timing-function:cubic-bezier(0.6,0,0.2,1)] ${
                isLight ? 'bg-[#191419]' : 'bg-[#FF91BE]'
              }`}
              style={{
                left: `${underline.left}px`,
                width: `${underline.width}px`,
              }}
            />
          )}
        </div>
      </div>

      {/* Scrollable Catalog Area */}
      <div className="bridal-no-scrollbar flex-1 overflow-y-auto px-3.5 py-3.5">
        {/* 1. Shop by Ceremony Heading */}
        <div className="mb-2 flex items-center justify-between">
          <span
            className={`text-[12px] font-semibold ${
              isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
            }`}
          >
            Shop by Ceremony
          </span>
          <button
            type="button"
            onClick={onClearCeremony}
            className={`cursor-pointer text-[11px] font-medium transition-colors ${
              activeCeremony
                ? isLight
                  ? 'text-[#191419] underline underline-offset-2'
                  : 'text-[#FF91BE] underline underline-offset-2'
                : isLight
                  ? 'text-[#98778A] hover:text-[#67505D]'
                  : 'text-[#98778A] hover:text-[#FFF9F7]'
            }`}
          >
            See all
          </button>
        </div>

        {/* 2. Four Ceremony Studio Tiles */}
        <div className="mb-4 grid grid-cols-4 gap-1.5">
          {CEREMONY_TILES.map((tile) => {
            const isSelected = activeCeremony === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => onToggleCeremony(tile.id)}
                title={`Filter by ${tile.name}`}
                className={`flex h-[50px] cursor-pointer items-center justify-center rounded-[8px] border-[1.5px] px-1 text-center transition-all duration-200 hover:-translate-y-[2px] ${
                  isSelected
                    ? isLight
                      ? 'border-[#191419] bg-white text-[#191419] shadow-sm'
                      : 'border-[#FF91BE] bg-[#191419] text-[#FF91BE]'
                    : isLight
                      ? 'border-transparent bg-[#F8E5EC] text-[#191419] hover:bg-[#e4e1db]'
                      : 'border-transparent bg-[#2B2028] text-[#FFF9F7] hover:bg-[#2f3c2f]'
                }`}
              >
                {tile.styleVariant === 'tracked' && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
                    {tile.label}
                  </span>
                )}
                {tile.styleVariant === 'italic' && (
                  <span className="text-[12px] italic [font-family:'Lora',Georgia,serif]">
                    {tile.label}
                  </span>
                )}
                {tile.styleVariant === 'serif' && (
                  <span className="font-serif text-[10px] font-semibold uppercase tracking-[0.06em]">
                    {tile.label}
                  </span>
                )}
                {tile.styleVariant === 'stacked' && (
                  <span className="whitespace-pre-line text-[9px] font-semibold uppercase leading-[1.15] tracking-[0.1em]">
                    {tile.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick-Apply Ceremony Banner when a ceremony tile is active */}
        {activeCeremonyMeta && (
          <div
            className={`mb-3 flex items-center justify-between rounded-[9px] border px-2.5 py-2 ${
              isLight
                ? 'border-[#F8E5EC] bg-white'
                : 'border-[#402A37] bg-[#191419]'
            }`}
          >
            <span
              className={`text-[11px] font-medium ${
                isLight ? 'text-[#67505D]' : 'text-[#DDBACB]'
              }`}
            >
              Wear full <strong className={isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'}>{activeCeremonyMeta.name}</strong> look
            </span>
            <button
              type="button"
              onClick={() => onApplyCeremonyFullLook(activeCeremonyMeta.id)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                isLight
                  ? 'bg-[#191419] text-white hover:bg-[#333]'
                  : 'bg-[#FF91BE] text-[#191419] hover:bg-[#cbb77e]'
              }`}
            >
              Apply all 4
            </button>
          </div>
        )}

        {/* 3. Section Heading + Live Item Count */}
        <div className="mb-2.5 flex items-baseline justify-between">
          <span
            className={`text-[12px] font-semibold ${
              isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
            }`}
          >
            {gridHeading}
          </span>
          <span
            className={`text-[11px] tabular-nums ${
              isLight ? 'text-[#98778A]' : 'text-[#98778A]'
            }`}
          >
            {filteredItems.length} {filteredItems.length === 1 ? 'style' : 'styles'}
          </span>
        </div>

        {/* 4. Two-Column Bridal Piece Card Grid */}
        {filteredItems.length === 0 ? (
          <div
            className={`rounded-[10px] border border-dashed px-4 py-8 text-center ${
              isLight ? 'border-[#d8d4cd] text-[#67505D]' : 'border-[#402A37] text-[#9EA69A]'
            }`}
          >
            <p className="text-[12px] font-medium">No bridal styles match this filter.</p>
            <button
              type="button"
              onClick={onResetAllFilters}
              className={`mt-2 cursor-pointer text-[11px] font-semibold underline underline-offset-2 ${
                isLight ? 'text-[#191419]' : 'text-[#FF91BE]'
              }`}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div key={filterAnimKey} className="grid grid-cols-2 gap-x-3 gap-y-3.5">
            {filteredItems.map((item, idx) => {
              const isWearing = activeSet.has(item.key);
              const isSaved = savedSet.has(item.key);

              return (
                <div
                  key={item.key}
                  style={{ animationDelay: `${Math.min(idx, 10) * 35}ms` }}
                  className="bridal-card-enter group flex flex-col"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => onWearItem(item, e.currentTarget)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onWearItem(item, e.currentTarget);
                      }
                    }}
                    className={`relative aspect-[523/400] w-full cursor-pointer overflow-hidden rounded-[8px] border-[1.5px] transition-all duration-200 ${
                      isWearing
                        ? isLight
                          ? 'border-[#191419] bg-[#F8E5EC]'
                          : 'border-[#FF91BE] bg-[#191419]'
                        : isLight
                          ? 'border-transparent bg-[#F8E5EC] group-hover:border-[#d3cfc8]'
                          : 'border-transparent bg-[#191419] group-hover:border-[#495A49]'
                    }`}
                  >
                    <img loading="lazy" decoding="async"
                      src={item.thumb}
                      alt={item.name}
                      style={{ objectPosition: item.thumbPosition }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />

                    {/* Heart Save Toggle (Top-Right) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaved(item.key);
                      }}
                      aria-label={isSaved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                      aria-pressed={isSaved}
                      className={`absolute right-1.5 top-1.5 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-transform duration-200 active:scale-90 ${
                        isSaved
                          ? isLight
                            ? 'bg-white/95 text-[#191419] scale-105'
                            : 'bg-[#191419]/90 text-[#FF91BE] scale-105'
                          : 'bg-white/80 text-[#67505D] hover:bg-white hover:text-[#191419]'
                      }`}
                    >
                      <Heart
                        className={`h-3 w-3 transition-transform duration-200 ${
                          isSaved ? 'fill-current scale-110' : ''
                        }`}
                      />
                    </button>

                    {/* WEARING Ink Tag (Bottom-Left) */}
                    {isWearing && (
                      <span
                        className={`bridal-wearing-pop absolute bottom-1.5 left-1.5 z-10 rounded-[4px] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] ${
                          isLight
                            ? 'bg-[#191419] text-white'
                            : 'bg-[#FF91BE] text-[#191419]'
                        }`}
                      >
                        WEARING
                      </span>
                    )}

                    {/* Hover "Try on" White Chip (Bottom-Right) */}
                    {!isWearing && (
                      <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium text-[#191419] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
                        Try on
                      </span>
                    )}
                  </div>

                  {/* Card Metadata */}
                  <button
                    type="button"
                    onClick={(e) => onWearItem(item, e.currentTarget.previousElementSibling as HTMLElement | null)}
                    className="mt-1.5 cursor-pointer text-left"
                  >
                    <p
                      className={`text-[9px] font-semibold uppercase tracking-[0.12em] ${
                        isLight ? 'text-[#191419]' : 'text-[#DDBACB]'
                      }`}
                    >
                      {SLOT_META[item.slot].shortLabel} · {item.ceremonyLabel}
                    </p>
                    <p
                      className={`truncate text-[11.5px] leading-snug ${
                        isLight ? 'text-[#67505D]' : 'text-[#FFF9F7]'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p
                      className={`mt-0.5 text-[11.5px] font-medium tabular-nums ${
                        isLight ? 'text-[#191419]' : 'text-[#FF91BE]'
                      }`}
                    >
                      {formatINR(item.price)}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Bottom Tab Bar (Home / Explore / Stylist / Saved / Profile) */}
      <div
        className={`grid grid-cols-5 border-t px-1 py-2 ${
          isLight
            ? 'border-[#F8E5EC] bg-[#f7f6f3]'
            : 'border-[#402A37] bg-[#1D261D]'
        }`}
      >
        <button
          type="button"
          onClick={onResetAllFilters}
          className={`flex cursor-pointer flex-col items-center gap-0.5 text-[10px] transition-colors ${
            isLight
              ? 'text-[#98778A] hover:text-[#191419]'
              : 'text-[#98778A] hover:text-[#FFF9F7]'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSavedOnly(false)}
          className={`flex cursor-pointer flex-col items-center gap-0.5 text-[10px] font-medium transition-colors ${
            bottomNavActive === 'explore'
              ? isLight
                ? 'text-[#191419]'
                : 'text-[#FF91BE]'
              : isLight
                ? 'text-[#98778A] hover:text-[#191419]'
                : 'text-[#98778A] hover:text-[#FFF9F7]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>Explore</span>
        </button>

        <button
          type="button"
          onClick={onRunStylist}
          className={`flex cursor-pointer flex-col items-center gap-0.5 text-[10px] transition-colors ${
            isLight
              ? 'text-[#BA0057] hover:text-[#191419]'
              : 'text-[#FF91BE] hover:text-[#FFF9F7]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Stylist</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSavedOnly(!savedOnly)}
          className={`relative flex cursor-pointer flex-col items-center gap-0.5 text-[10px] transition-colors ${
            savedOnly
              ? isLight
                ? 'font-medium text-[#191419]'
                : 'font-medium text-[#FF91BE]'
              : isLight
                ? 'text-[#98778A] hover:text-[#191419]'
                : 'text-[#98778A] hover:text-[#FFF9F7]'
          }`}
        >
          <span className="relative">
            <Heart className={`h-4 w-4 ${savedOnly ? 'fill-current' : ''}`} />
            {savedKeys.length > 0 && (
              <span
                className={`absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-0.5 text-[8px] font-bold ${
                  isLight
                    ? 'bg-[#191419] text-white'
                    : 'bg-[#FF91BE] text-[#191419]'
                }`}
              >
                {savedKeys.length}
              </span>
            )}
          </span>
          <span>Saved</span>
        </button>

        <button
          type="button"
          onClick={onProfileClick}
          className={`flex cursor-pointer flex-col items-center gap-0.5 text-[10px] transition-colors ${
            isLight
              ? 'text-[#98778A] hover:text-[#191419]'
              : 'text-[#98778A] hover:text-[#FFF9F7]'
          }`}
        >
          <UserRound className="h-4 w-4" />
          <span>Profile</span>
        </button>
      </div>
    </div>
  );
};
