'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  BookmarkCheck,
  Check,
  Clock,
  GitCompareArrows,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/barbershopData';
import {
  ALL_SIGNATURE_PACKAGES,
  SignaturePackageItem,
} from '../../data/salonPackages';

interface PackageWorkbenchProps {
  pkg: SignaturePackageItem;
  isLight: boolean;
}

type WorkbenchTab = 'itinerary' | 'compare';

export const PackageWorkbench: React.FC<PackageWorkbenchProps> = ({ pkg, isLight }) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('itinerary');
  const [focusedServiceId, setFocusedServiceId] = useState<string | null>(null);
  const [priorityByPackage, setPriorityByPackage] = useState<Record<string, string[]>>({});
  const [compareTargetId, setCompareTargetId] = useState<string>(() => {
    const fallback = ALL_SIGNATURE_PACKAGES.find((item) => item.id !== pkg.id);
    return fallback?.id ?? ALL_SIGNATURE_PACKAGES[0].id;
  });

  const prioritizedIds = priorityByPackage[pkg.id] ?? [];

  const compareTarget = useMemo(() => {
    const match = ALL_SIGNATURE_PACKAGES.find((item) => item.id === compareTargetId);
    if (match && match.id !== pkg.id) return match;
    return ALL_SIGNATURE_PACKAGES.find((item) => item.id !== pkg.id) ?? pkg;
  }, [compareTargetId, pkg]);

  const activeServiceIndex = useMemo(() => {
    if (!focusedServiceId) return 0;
    const idx = pkg.services.findIndex((s) => s.id === focusedServiceId);
    return idx >= 0 ? idx : 0;
  }, [focusedServiceId, pkg.services]);

  const inspectedService = pkg.services[activeServiceIndex] ?? pkg.services[0];

  const handleTogglePriority = (serviceId: string) => {
    setFocusedServiceId(serviceId);
    setPriorityByPackage((prev) => {
      const current = prev[pkg.id] ?? [];
      const exists = current.includes(serviceId);
      return {
        ...prev,
        [pkg.id]: exists
          ? current.filter((id) => id !== serviceId)
          : [...current, serviceId],
      };
    });
  };

  const handleResetPriorities = () => {
    setPriorityByPackage((prev) => ({
      ...prev,
      [pkg.id]: [],
    }));
  };

  const priorityNames = useMemo(
    () =>
      pkg.services
        .filter((svc) => prioritizedIds.includes(svc.id))
        .map((svc) => svc.name),
    [pkg.services, prioritizedIds]
  );

  const whatsappBookingHref = useMemo(() => {
    const priorityNote =
      priorityNames.length > 0
        ? ` My priority focus treatments are: ${priorityNames.join(', ')}.`
        : '';
    const text = `Hi Akruti Salon & Academy! I would like to book the "${pkg.name}" (${pkg.priceLabel} · Listed value ${pkg.listedTotalLabel} · ${pkg.totalDurationLabel}).${priorityNote} Please share available slots at Indira Circle.`;
    return `${BUSINESS_INFO.bookingUrl}?text=${encodeURIComponent(text)}`;
  }, [pkg, priorityNames]);

  const hairlineBorder = isLight ? 'border-[#211B20]/14' : 'border-[#FFC7DE]/18';
  const mutedText = isLight ? 'text-[#67505D]' : 'text-[#DDBACB]';
  const headingText = isLight ? 'text-[#211B20]' : 'text-[#FFFFFF]';

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-[24px] border p-6 sm:p-8 ${
        isLight
          ? 'border-[#211B20]/16 bg-[#FFFFFF] shadow-[0_24px_60px_-28px_rgba(33,27,32,0.18)]'
          : 'border-[#FFC7DE]/22 bg-[#2B2028] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.68)]'
      }`}
    >
      <div>
        {/* Workbench Top Row: Mode Segmented Tabs + Quick Count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Package workbench view"
            className={`inline-flex items-center gap-1 rounded-xl border p-1 ${
              isLight
                ? 'border-[#211B20]/14 bg-[#F3F0E7]'
                : 'border-[#FFC7DE]/18 bg-[#191419]'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'itinerary'}
              onClick={() => setActiveTab('itinerary')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-ring ${
                activeTab === 'itinerary'
                  ? isLight
                    ? 'bg-[#211B20] text-[#FFFFFF]'
                    : 'bg-[#FFC7DE] text-[#191419]'
                  : isLight
                    ? 'text-[#211B20]/80 hover:text-[#211B20]'
                    : 'text-[#FFC7DE] hover:text-[#FFFFFF]'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Session Itinerary</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'compare'}
              onClick={() => setActiveTab('compare')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-ring ${
                activeTab === 'compare'
                  ? isLight
                    ? 'bg-[#211B20] text-[#FFFFFF]'
                    : 'bg-[#FFC7DE] text-[#191419]'
                  : isLight
                    ? 'text-[#211B20]/80 hover:text-[#211B20]'
                    : 'text-[#FFC7DE] hover:text-[#FFFFFF]'
              }`}
            >
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare Two</span>
            </button>
          </div>

          <span className={`font-mono text-xs tabular-nums ${mutedText}`}>
            {pkg.serviceCount} {pkg.serviceCount === 1 ? 'item' : 'items'} · {pkg.totalDurationLabel}
          </span>
        </div>

        {/* Animated Content Switch Between Itinerary & Comparator */}
        <AnimatePresence mode="wait">
          {activeTab === 'itinerary' ? (
            <motion.div
              key={`itinerary-${pkg.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-5"
            >
              {/* Proportional Treatment Time-Block Sequence Bar */}
              <div className={`border-b pb-5 ${hairlineBorder}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                    Treatment time breakdown
                  </span>
                  {inspectedService && (
                    <span className={`text-xs font-medium tabular-nums ${headingText}`}>
                      {inspectedService.name} · {inspectedService.durationLabel} ·{' '}
                      <span className={isLight ? 'text-[#BA0057]' : 'text-[#FFC7DE]'}>
                        {inspectedService.listedValueLabel}
                      </span>
                    </span>
                  )}
                </div>

                <div
                  className={`flex h-4 w-full overflow-hidden rounded-full border p-0.5 gap-0.5 ${
                    isLight
                      ? 'border-[#211B20]/14 bg-[#EFECE3]'
                      : 'border-[#FFC7DE]/20 bg-[#191419]'
                  }`}
                  role="group"
                  aria-label="Proportional service time segments"
                >
                  {pkg.services.map((svc, idx) => {
                    const widthPct =
                      pkg.totalMinutes > 0
                        ? Math.max(4, (svc.minutes / pkg.totalMinutes) * 100)
                        : 100 / pkg.services.length;
                    const color =
                      pkg.theme.timelineColors[idx % pkg.theme.timelineColors.length];
                    const isFocused = idx === activeServiceIndex;

                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onMouseEnter={() => setFocusedServiceId(svc.id)}
                        onFocus={() => setFocusedServiceId(svc.id)}
                        onClick={() => setFocusedServiceId(svc.id)}
                        aria-label={`${svc.name}, ${svc.durationLabel}, ${svc.listedValueLabel}`}
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: color,
                          opacity: isFocused ? 1 : 0.62,
                        }}
                        className="h-full rounded-full transition-opacity duration-150 cursor-pointer focus:outline-none"
                      />
                    );
                  })}
                </div>

                <div className={`mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums ${mutedText}`}>
                  <span>Start 0 min</span>
                  <span>Total {pkg.totalDurationLabel}</span>
                </div>
              </div>

              {/* Scrollable Interactive Service Breakdown & Priority Pinning */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                    Tap any service to mark priority focus
                  </p>
                  {priorityNames.length > 0 && (
                    <button
                      type="button"
                      onClick={handleResetPriorities}
                      className={`inline-flex items-center gap-1 text-xs font-medium hover:underline cursor-pointer whitespace-nowrap shrink-0 focus-ring ${mutedText}`}
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Clear ({priorityNames.length})</span>
                    </button>
                  )}
                </div>

                <ul
                  aria-label="Included services in package"
                  className={`max-h-[272px] overflow-y-auto pr-1 divide-y ${
                    isLight ? 'divide-[#211B20]/10' : 'divide-[#FFC7DE]/14'
                  }`}
                >
                  {pkg.services.map((svc, idx) => {
                    const isFocused = idx === activeServiceIndex;
                    const isPrioritized = prioritizedIds.includes(svc.id);
                    const dotColor =
                      pkg.theme.timelineColors[idx % pkg.theme.timelineColors.length];

                    return (
                      <li key={svc.id}>
                        <button
                          type="button"
                          aria-pressed={isPrioritized}
                          onMouseEnter={() => setFocusedServiceId(svc.id)}
                          onClick={() => handleTogglePriority(svc.id)}
                          className={`flex w-full min-h-[48px] items-center justify-between gap-3 px-3 py-2.5 text-left rounded-xl transition-colors cursor-pointer focus-ring ${
                            isPrioritized
                              ? isLight
                                ? 'bg-[#211B20]/7'
                                : 'bg-[#FFC7DE]/12'
                              : isFocused
                                ? isLight
                                  ? 'bg-[#FFF9F7]'
                                  : 'bg-[#293529]'
                                : 'bg-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: dotColor }}
                            />
                            <div className="min-w-0">
                              <span className={`block truncate text-[13.5px] font-semibold ${headingText}`}>
                                {svc.name}
                              </span>
                              <span className={`flex items-center gap-2 text-[11px] tabular-nums ${mutedText}`}>
                                <span>Qty {svc.quantity}</span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  {svc.durationLabel}
                                </span>
                                {isPrioritized && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className={isLight ? 'text-[#211B20] font-semibold' : 'text-[#FFC7DE] font-semibold'}>
                                      Priority focus
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`font-mono text-xs font-semibold tabular-nums ${headingText}`}>
                              {svc.listedValueLabel}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                                isPrioritized
                                  ? isLight
                                    ? 'border-[#211B20] bg-[#211B20] text-[#FFFFFF]'
                                    : 'border-[#FFC7DE] bg-[#FFC7DE] text-[#191419]'
                                  : isLight
                                    ? 'border-[#211B20]/22 text-[#211B20]/55'
                                    : 'border-[#FFC7DE]/28 text-[#FFC7DE]/60'
                              }`}
                            >
                              {isPrioritized ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <BookmarkCheck className="h-3.5 w-3.5" />
                              )}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </motion.div>
          ) : (
            /* SIDE-BY-SIDE PACKAGE COMPARATOR */
            <motion.div
              key={`compare-${pkg.id}-${compareTarget.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 space-y-5"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label
                  htmlFor="package-compare-select"
                  className={`text-xs font-semibold uppercase tracking-[0.12em] ${mutedText}`}
                >
                  Compare {pkg.name} with
                </label>

                <select
                  id="package-compare-select"
                  value={compareTarget.id}
                  onChange={(e) => setCompareTargetId(e.target.value)}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer focus-ring ${
                    isLight
                      ? 'border-[#211B20]/24 bg-[#FFF9F7] text-[#211B20]'
                      : 'border-[#FFC7DE]/28 bg-[#191419] text-[#FFFFFF]'
                  }`}
                >
                  {ALL_SIGNATURE_PACKAGES.filter((item) => item.id !== pkg.id).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.priceLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`overflow-hidden rounded-2xl border ${hairlineBorder}`}
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr
                      className={
                        isLight
                          ? 'bg-[#F3F0E7] text-[#211B20]'
                          : 'bg-[#191419] text-[#FFC7DE]'
                      }
                    >
                      <th className="px-4 py-3 font-semibold">Metric</th>
                      <th className="px-4 py-3 font-semibold">{pkg.name}</th>
                      <th className="px-4 py-3 font-semibold">{compareTarget.name}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y tabular-nums ${
                      isLight ? 'divide-[#211B20]/12' : 'divide-[#FFC7DE]/14'
                    }`}
                  >
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Bundle Price</td>
                      <td className={`px-4 py-3 font-mono font-bold ${headingText}`}>
                        {pkg.priceLabel}
                      </td>
                      <td className={`px-4 py-3 font-mono font-bold ${headingText}`}>
                        {compareTarget.priceLabel}
                      </td>
                    </tr>
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Listed Value</td>
                      <td className={`px-4 py-3 font-mono ${headingText}`}>
                        {pkg.listedTotalLabel}
                      </td>
                      <td className={`px-4 py-3 font-mono ${headingText}`}>
                        {compareTarget.listedTotalLabel}
                      </td>
                    </tr>
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Net Savings</td>
                      <td className={`px-4 py-3 font-mono font-semibold ${isLight ? 'text-[#BA0057]' : 'text-[#FFC7DE]'}`}>
                        {pkg.savingsLabel} ({pkg.savingsPercent}%)
                      </td>
                      <td className={`px-4 py-3 font-mono font-semibold ${isLight ? 'text-[#BA0057]' : 'text-[#FFC7DE]'}`}>
                        {compareTarget.savingsLabel} ({compareTarget.savingsPercent}%)
                      </td>
                    </tr>
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Treatments</td>
                      <td className={`px-4 py-3 ${headingText}`}>
                        {pkg.serviceCount} ({pkg.totalSessions} visits)
                      </td>
                      <td className={`px-4 py-3 ${headingText}`}>
                        {compareTarget.serviceCount} ({compareTarget.totalSessions} visits)
                      </td>
                    </tr>
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Duration</td>
                      <td className={`px-4 py-3 ${headingText}`}>{pkg.totalDurationLabel}</td>
                      <td className={`px-4 py-3 ${headingText}`}>{compareTarget.totalDurationLabel}</td>
                    </tr>
                    <tr>
                      <td className={`px-4 py-3 ${mutedText}`}>Validity</td>
                      <td className={`px-4 py-3 ${headingText}`}>{pkg.validity}</td>
                      <td className={`px-4 py-3 ${headingText}`}>{compareTarget.validity}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Summary & Booking Action Bar */}
      <div className={`mt-6 border-t pt-5 ${hairlineBorder}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className={`block text-xs ${mutedText}`}>
              Bundle rate · {pkg.validity} validity
            </span>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span className={`font-display text-2xl sm:text-3xl font-semibold tabular-nums ${headingText}`}>
                {pkg.priceLabel}
              </span>
              {pkg.savingsAmount > 0 && (
                <span className={`font-mono text-xs font-semibold tabular-nums ${isLight ? 'text-[#BA0057]' : 'text-[#FFC7DE]'}`}>
                  Save {pkg.savingsLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={pkg.ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] items-center justify-center rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-ring ${
                isLight
                  ? 'border-[#211B20]/24 text-[#211B20] hover:bg-[#211B20]/6'
                  : 'border-[#FFC7DE]/28 text-[#FFFFFF] hover:bg-[#FFFFFF]/8'
              }`}
            >
              Call the salon
            </a>

            <a
              href={whatsappBookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 focus-ring ${
                isLight
                  ? 'bg-[#211B20] text-[#FFFFFF] hover:bg-[#293428]'
                  : 'bg-[#FFC7DE] text-[#191419] hover:bg-[#EFE0B4]'
              }`}
            >
              <span>Book on WhatsApp</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
