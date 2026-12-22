'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, ExternalLink, Info, Sparkles } from 'lucide-react';
import {
  BRIDAL_CATALOG_ITEMS,
  BridalLookItem,
  BridalLookSelection,
  BridalSlotKey,
  HarmonyMetric,
  getCuratedLook,
  ITEM_BY_KEY,
  SLOT_META,
  SLOT_ORDER,
} from '../../data/bridalLookBuilderData';
import { formatINR } from '../../data/bridalAtelierData';

interface BridalLookSummaryColumnProps {
  isLight: boolean;
  look: BridalLookSelection;
  totalPrice: number;
  harmonyScores: HarmonyMetric[];
  hoveredSlot: BridalSlotKey | null;
  lastChangedSlot: BridalSlotKey | null;
  changePulseKey: number;
  bookBadgeCount: number;
  bookSweepKey: number;
  bookedReady: boolean;
  whatsappUrl: string;
  onHoverSlot: (slot: BridalSlotKey | null) => void;
  onClickLookRow: (slot: BridalSlotKey) => void;
  onSelectRecommendation: (item: BridalLookItem, sourceEl: HTMLElement | null) => void;
  onBookLookClick: (buttonEl: HTMLElement | null) => void;
  registerLookRowThumbRef: (slot: BridalSlotKey, el: HTMLDivElement | null) => void;
}

function useAnimatedNumber(target: number, duration = 600): number {
  const [displayed, setDisplayed] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === target) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      currentRef.current = next;
      setDisplayed(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, duration]);

  return displayed;
}

const HarmonyScoreRow: React.FC<{
  metric: HarmonyMetric;
  isLight: boolean;
  delayMs: number;
}> = ({ metric, isLight, delayMs }) => {
  const animatedScore = useAnimatedNumber(metric.score, 580);
  const passed = metric.score >= 80;

  return (
    <div className="group relative flex items-center justify-between gap-2 py-1 text-[12px]">
      <div className="flex min-w-0 items-center gap-2">
        <span
          style={{ transitionDelay: `${delayMs}ms` }}
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
            passed
              ? isLight
                ? 'border-[#191419] bg-[#191419] text-white'
                : 'border-[#FF91BE] bg-[#FF91BE] text-[#191419]'
              : isLight
                ? 'border-[#d3cfc8] bg-transparent text-transparent'
                : 'border-[#425242] bg-transparent text-transparent'
          }`}
        >
          <Check className="h-2.5 w-2.5 stroke-[2.8]" />
        </span>
        <span
          className={`truncate font-medium ${
            isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
          }`}
        >
          {metric.label}
        </span>
        <Info
          className={`h-3 w-3 shrink-0 ${
            isLight ? 'text-[#98778A]' : 'text-[#98778A]'
          }`}
        />
      </div>

      <span
        className={`shrink-0 font-semibold tabular-nums ${
          isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
        }`}
      >
        {animatedScore}%
      </span>

      {/* Hover Note Bubble */}
      <div className="pointer-events-none absolute -top-9 left-0 z-30 max-w-[240px] rounded-[8px] bg-[#191419] px-2.5 py-1.5 text-[11px] leading-snug text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100">
        {metric.note}
      </div>
    </div>
  );
};

export const BridalLookSummaryColumn: React.FC<BridalLookSummaryColumnProps> = ({
  isLight,
  look,
  totalPrice,
  harmonyScores,
  hoveredSlot,
  lastChangedSlot,
  changePulseKey,
  bookBadgeCount,
  bookSweepKey,
  bookedReady,
  whatsappUrl,
  onHoverSlot,
  onClickLookRow,
  onSelectRecommendation,
  onBookLookClick,
  registerLookRowThumbRef,
}) => {
  const preset = getCuratedLook(look);
  const animatedTotal = useAnimatedNumber(totalPrice, 600);
  const ctaBtnRef = useRef<HTMLButtonElement | null>(null);

  // 3 dynamically recommended items not currently worn, preferring the active makeup mood tag
  const recommendations = useMemo(() => {
    const activeKeys = new Set(Object.values(look));
    const primaryMood = ITEM_BY_KEY[look.makeup]?.tags[0] ?? 'heritage';

    const candidates = BRIDAL_CATALOG_ITEMS.filter((item) => !activeKeys.has(item.key));
    const preferred = candidates.filter((item) => item.tags.includes(primaryMood));
    const fallback = candidates.filter((item) => !item.tags.includes(primaryMood));

    const combined = [...preferred, ...fallback];
    // Pick up to 3 across distinct slots first for variety
    const picked: BridalLookItem[] = [];
    const usedSlots = new Set<BridalSlotKey>();
    for (const item of combined) {
      if (picked.length >= 3) break;
      if (!usedSlots.has(item.slot)) {
        picked.push(item);
        usedSlots.add(item.slot);
      }
    }
    for (const item of combined) {
      if (picked.length >= 3) break;
      if (!picked.includes(item)) picked.push(item);
    }
    return picked;
  }, [look]);

  const panelClass = isLight
    ? 'bg-[#f7f6f3] border border-[#F8E5EC] shadow-[0_1px_1px_rgba(0,0,0,0.02),0_10px_30px_-18px_rgba(40,30,20,0.18)]'
    : 'bg-[#2B2028] border border-[#402A37] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.5)]';

  return (
    <div className="flex h-full flex-col gap-3">
      {/* TOP CARD: YOUR LOOK */}
      <div className={`flex flex-1 flex-col rounded-[14px] p-4 ${panelClass}`}>
        {/* Header + Animated Live INR Total */}
        <div
          className={`flex items-baseline justify-between border-b pb-3 ${
            isLight ? 'border-[#F8E5EC]' : 'border-[#402A37]'
          }`}
        >
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
              isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
            }`}
          >
            YOUR LOOK
          </span>
          <span
            className={`text-[15px] font-semibold tabular-nums ${
              isLight ? 'text-[#191419]' : 'text-[#FF91BE]'
            }`}
          >
            {formatINR(animatedTotal)}
          </span>
        </div>

        {preset && (
          <div className="mt-3 flex items-center gap-3">
            <img loading="lazy" decoding="async" src={preset.photo} alt="" className="h-16 w-12 rounded-lg object-cover" />
            <div className="text-xs leading-4">
              <p className="font-semibold">{preset.name}</p>
              <p>Jewellery inspiration · {preset.jewellery}</p>
            </div>
          </div>
        )}

        {/* 4 Interactive Piece Rows */}
        <div className="my-2.5 flex flex-1 flex-col justify-between gap-2">
          {SLOT_ORDER.map((slot) => {
            const item = ITEM_BY_KEY[look[slot]];
            const isHighlighted = hoveredSlot === slot;
            const justChanged = lastChangedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => onClickLookRow(slot)}
                onMouseEnter={() => onHoverSlot(slot)}
                onMouseLeave={() => onHoverSlot(null)}
                className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] p-1.5 text-left transition-colors duration-200 ${
                  isHighlighted
                    ? isLight
                      ? 'bg-[#F8E5EC]'
                      : 'bg-[#2A352A]'
                    : isLight
                      ? 'hover:bg-[#efede9]'
                      : 'hover:bg-[#273227]'
                }`}
              >
                <div
                  ref={(el) => registerLookRowThumbRef(slot, el)}
                  className={`relative h-[56px] w-[64px] shrink-0 overflow-hidden rounded-[8px] border ${
                    isHighlighted
                      ? isLight
                        ? 'border-[#191419]'
                        : 'border-[#FF91BE]'
                      : isLight
                        ? 'border-[#F8E5EC] bg-[#F8E5EC]'
                        : 'border-[#402A37] bg-[#191419]'
                  }`}
                >
                  {item && (
                    <img loading="lazy" decoding="async"
                      key={justChanged ? `${item.key}-${changePulseKey}` : item.key}
                      src={item.thumb}
                      alt={item.name}
                      style={{ objectPosition: item.thumbPosition }}
                      className={`h-full w-full object-cover ${justChanged ? 'bridal-row-swapin' : ''}`}
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[9px] font-semibold uppercase tracking-[0.14em] ${
                      isLight ? 'text-[#98778A]' : 'text-[#98778A]'
                    }`}
                  >
                    {SLOT_META[slot].shortLabel} {item && `· ${item.ceremonyLabel}`}
                  </p>
                  <p
                    className={`truncate text-[12px] font-medium ${
                      isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
                    }`}
                  >
                    {item?.name ?? 'Choose a style'}
                  </p>
                  <p
                    className={`text-[11px] font-medium tabular-nums ${
                      isLight ? 'text-[#67505D]' : 'text-[#FF91BE]'
                    }`}
                  >
                    {item && formatINR(item.price)}
                  </p>
                </div>

                <ChevronRight
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] ${
                    isLight ? 'text-[#98778A] group-hover:text-[#191419]' : 'text-[#98778A] group-hover:text-[#FFF9F7]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* STYLE & FIT / BRIDAL HARMONY */}
        {harmonyScores.length > 0 && (
          <div
            className={`border-t pt-3 ${
              isLight ? 'border-[#F8E5EC]' : 'border-[#402A37]'
            }`}
          >
            <p
              className={`mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                isLight ? 'text-[#98778A]' : 'text-[#98778A]'
              }`}
            >
              STYLE & FIT
            </p>
            <div className="space-y-0.5">
              {harmonyScores.map((metric, idx) => (
                <HarmonyScoreRow
                  key={metric.id}
                  metric={metric}
                  isLight={isLight}
                  delayMs={idx * 140}
                />
              ))}
            </div>
          </div>
        )}

        {/* PRIMARY CTA: Book This Look (+ direct WhatsApp confirmation action) */}
        <div className="mt-3.5 space-y-2">
          <button
            ref={ctaBtnRef}
            type="button"
            onClick={() => onBookLookClick(ctaBtnRef.current)}
            disabled={!whatsappUrl}
            className={`relative disabled:cursor-default disabled:opacity-50 flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[9px] text-[12px] font-medium tracking-[0.02em] transition-colors ${
              isLight
                ? 'bg-[#2b2b2b] text-white hover:bg-[#191419]'
                : 'bg-[#FF91BE] text-[#191419] hover:bg-[#cbb77e]'
            }`}
          >
            {bookSweepKey > 0 && (
              <span
                key={bookSweepKey}
                aria-hidden="true"
                className="bridal-cta-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />
            )}
            <span className="relative z-10">
              {bookedReady ? 'Look Added · Ready to Book' : 'Book the Look'}
            </span>
            <ExternalLink className="relative z-10 h-3.5 w-3.5" />
            {bookedReady && bookBadgeCount > 0 && (
              <span
                className={`relative z-10 ml-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  isLight
                    ? 'bg-white text-[#191419]'
                    : 'bg-[#191419] text-[#FFF9F7]'
                }`}
              >
                {bookBadgeCount}
              </span>
            )}
          </button>

          {/* Direct WhatsApp Booking Link (safe anchor, zero window.open) */}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex h-[36px] w-full items-center justify-center gap-1.5 rounded-[9px] border text-[11px] font-semibold tracking-[0.03em] transition-colors ${
                bookedReady
                  ? isLight
                    ? 'border-[#BA0057] bg-[#BA0057] text-white hover:bg-[#930045]'
                    : 'border-[#BA0057] bg-[#BA0057] text-white hover:bg-[#930045]'
                  : isLight
                    ? 'border-[#F8E5EC] bg-white text-[#191419] hover:border-[#191419]'
                    : 'border-[#402A37] bg-[#191419] text-[#FFF9F7] hover:border-[#FF91BE]'
              }`}
            >
              <span>Confirm on WhatsApp</span>
              <span className="tabular-nums opacity-85">· {formatINR(totalPrice)}</span>
            </a>
          )}
        </div>
      </div>

      {/* BOTTOM CARD: RECOMMENDED FOR YOU */}
      <div className={`rounded-[14px] p-3.5 ${panelClass}`}>
        <div className="mb-2.5 flex items-center gap-1.5">
          <Sparkles
            className={`h-3.5 w-3.5 ${
              isLight ? 'text-[#BA0057]' : 'text-[#FF91BE]'
            }`}
          />
          <span
            className={`text-[12px] font-semibold ${
              isLight ? 'text-[#191419]' : 'text-[#FFF9F7]'
            }`}
          >
            Recommended for you
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {recommendations.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={(e) => onSelectRecommendation(item, e.currentTarget)}
              className="group cursor-pointer text-left"
            >
              <div
                className={`relative aspect-[523/450] w-full overflow-hidden rounded-[8px] border transition-colors ${
                  isLight
                    ? 'border-transparent bg-[#F8E5EC] group-hover:border-[#191419]'
                    : 'border-transparent bg-[#191419] group-hover:border-[#FF91BE]'
                }`}
              >
                <img loading="lazy" decoding="async"
                  src={item.thumb}
                  alt={item.name}
                  style={{ objectPosition: item.thumbPosition }}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p
                className={`mt-1.5 truncate text-[9px] font-semibold uppercase tracking-[0.1em] ${
                  isLight ? 'text-[#98778A]' : 'text-[#98778A]'
                }`}
              >
                {SLOT_META[item.slot].shortLabel}
              </p>
              <p
                className={`truncate text-[11px] font-medium leading-tight ${
                  isLight ? 'text-[#211B20]' : 'text-[#FFF9F7]'
                }`}
              >
                {item.name}
              </p>
              <p
                className={`text-[10px] font-medium tabular-nums ${
                  isLight ? 'text-[#67505D]' : 'text-[#FF91BE]'
                }`}
              >
                {formatINR(item.price)}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
