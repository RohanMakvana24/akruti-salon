'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  CalendarHeart,
  Check,
  ChevronDown,
  Flower2,
  Gem,
  Hand,
  HeartHandshake,
  Palette,
  Sparkles,
  Wand2,
  Waves,
} from 'lucide-react';
import { useTheme } from '../hooks/useActivity';
import { BUSINESS_INFO } from '../data/barbershopData';
import { BlurRevealHeading } from './ui/blur-reveal-heading';
import './BridalCountdownSection.css';

/** Suggested pre-bridal steps, counted back from the wedding day. */
interface PrepStep {
  id: string;
  daysBefore: number;
  title: string;
  service: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PREP_STEPS: PrepStep[] = [
  {
    id: 'consult',
    daysBefore: 90,
    title: 'Bridal consultation & skin analysis',
    service: 'Skin Care & Facial',
    detail: 'We read your skin and hair, talk through your outfits and ceremonies, and map the plan below to you.',
    icon: HeartHandshake,
  },
  {
    id: 'hair-spa',
    daysBefore: 75,
    title: 'Hair spa series begins',
    service: 'Hair Treatments & Spa',
    detail: 'Regular nourishing spa sessions give lengths time to soften and shine before styling day.',
    icon: Waves,
  },
  {
    id: 'facial-1',
    daysBefore: 60,
    title: 'Glow facial ritual · I',
    service: 'Skin Care & Facial',
    detail: 'Starting early lets the skin settle between sessions, so there are no surprises close to the date.',
    icon: Flower2,
  },
  {
    id: 'colour',
    daysBefore: 45,
    title: 'Hair colour or gloss',
    service: 'Hair Colouring',
    detail: 'Colour now has a few weeks to soften into its final tone before photos.',
    icon: Palette,
  },
  {
    id: 'trial',
    daysBefore: 30,
    title: 'Bridal makeup & hair trial',
    service: 'Bridal Makeup',
    detail: 'Try the full look against your outfit and jewellery, and lock in shades, lashes and the hairstyle.',
    icon: Wand2,
  },
  {
    id: 'facial-2',
    daysBefore: 14,
    title: 'Glow facial ritual · II',
    service: 'Skin Care & Facial',
    detail: 'The last facial lands two weeks out, leaving time for any reaction to calm completely.',
    icon: Sparkles,
  },
  {
    id: 'nails',
    daysBefore: 3,
    title: 'Manicure, pedicure & nail art',
    service: 'Nail Care & Nail Art',
    detail: 'Close enough to stay fresh through mehendi and the pheras.',
    icon: Hand,
  },
  {
    id: 'final',
    daysBefore: 1,
    title: 'Final glow clean-up',
    service: 'Skin Care & Facial',
    detail: 'A gentle prep so the base sits beautifully on the day.',
    icon: Gem,
  },
];

const STORAGE_KEY = 'akruti-glow-countdown-v1';
const DAY = 86_400_000;

const QUICK_PICKS = [
  { label: 'In 1 month', days: 30 },
  { label: 'In 3 months', days: 90 },
  { label: 'In 6 months', days: 180 },
];

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fromISODate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const longDateFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

type StepStatus = 'done' | 'missed' | 'next' | 'upcoming' | 'today';

/** Animated integer that eases toward its target. */
function useCountUp(target: number, reduce: boolean | null) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (reduce) {
      setValue(target);
      return;
    }
    let raf = 0;
    const from = value;
    const start = performance.now();
    const dur = 650;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * e));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduce]);
  return value;
}

export function BridalCountdownSection() {
  const isLight = useTheme() === 'light';
  const reduce = useReducedMotion();

  // Client-only state (dates depend on "today" and saved progress), so start empty.
  const [weddingISO, setWeddingISO] = useState<string>('');
  const [isExample, setIsExample] = useState(true);
  const [done, setDone] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved?.date && fromISODate(saved.date) >= startOfToday()) {
        setWeddingISO(saved.date);
        setIsExample(false);
        setDone(Array.isArray(saved.done) ? saved.done : []);
        return;
      }
    } catch {
      /* ignore bad storage */
    }
    setWeddingISO(toISODate(new Date(startOfToday().getTime() + 90 * DAY)));
  }, []);

  useEffect(() => {
    if (!weddingISO || isExample) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: weddingISO, done }));
    } catch {
      /* storage full or blocked */
    }
  }, [weddingISO, isExample, done]);

  const pickDate = useCallback((iso: string) => {
    if (!iso) return;
    setWeddingISO(iso);
    setIsExample(false);
    setDone([]);
    setOpenId(null);
  }, []);

  const today = startOfToday();
  const wedding = weddingISO ? fromISODate(weddingISO) : null;
  const daysLeft = wedding ? Math.max(0, Math.round((wedding.getTime() - today.getTime()) / DAY)) : 0;
  const shownDays = useCountUp(daysLeft, reduce);

  const steps = useMemo(() => {
    if (!wedding) return [];
    let nextAssigned = false;
    return PREP_STEPS.map((step) => {
      const date = new Date(wedding.getTime() - step.daysBefore * DAY);
      const diff = Math.round((date.getTime() - today.getTime()) / DAY);
      let status: StepStatus;
      if (done.includes(step.id)) status = 'done';
      else if (diff < 0) status = 'missed';
      else if (diff === 0) status = 'today';
      else if (!nextAssigned) status = 'next';
      else status = 'upcoming';
      if (status === 'next' || status === 'today') nextAssigned = true;
      return { ...step, date, diff, status };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingISO, done, today.getTime()]);

  // Where "today" falls in the timeline, as a fraction of its height.
  const todayIndex = steps.findIndex((s) => s.diff >= 0);
  const todayFraction = todayIndex === -1 ? 1 : todayIndex / steps.length;

  const readiness = steps.length ? Math.round((done.length / steps.length) * 100) : 0;
  const missedCount = steps.filter((s) => s.status === 'missed').length;
  const nextStep = steps.find((s) => s.status === 'next' || s.status === 'today');

  const pace =
    daysLeft >= 90
      ? { tone: 'calm', text: 'Perfect timing: there is room for the full ritual.' }
      : daysLeft >= 30
      ? { tone: 'warm', text: `A focused plan works well. ${missedCount ? `We’ll fold ${missedCount} early ${missedCount === 1 ? 'step' : 'steps'} into your visits.` : ''}` }
      : { tone: 'hot', text: 'Express prep: we’ll prioritise your trial and skin first.' };

  const toggleDone = (id: string) =>
    setDone((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const sendPlan = () => {
    if (!wedding) return;
    const pending = steps.filter((s) => s.status !== 'done');
    const lines = [
      'Hi Akruti Salon & Academy! I’d like to plan my pre-bridal prep.',
      `Wedding date: ${longDateFmt.format(wedding)} (${daysLeft} days to go).`,
      done.length ? `Already done: ${steps.filter((s) => s.status === 'done').map((s) => s.title).join(', ')}.` : '',
      pending.length ? `Please help me book: ${pending.map((s) => s.title).join(', ')}.` : '',
    ].filter(Boolean);
    const url = new URL(BUSINESS_INFO.bookingUrl);
    url.searchParams.set('text', lines.join('\n'));
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  };

  const ringR = 34;
  const ringC = 2 * Math.PI * ringR;

  return (
    <section
      id="bridal-countdown"
      aria-labelledby="bridal-countdown-heading"
      className="glow-countdown relative overflow-hidden border-b py-20 md:py-28"
      data-theme-tone={isLight ? 'light' : 'dark'}
    >
      <div className="glow-countdown__aura" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="mb-10 lg:mb-14">
          <div className="mb-3 inline-flex items-center gap-2.5">
            <span className="glow-countdown__rule h-[1px] w-7" />
            <p className="glow-countdown__eyebrow font-mono text-xs uppercase tracking-[0.26em]">
              Akruti Salon · Pre-bridal planner
            </p>
          </div>
          <BlurRevealHeading
            id="bridal-countdown-heading"
            className="glow-countdown__title font-display text-4xl uppercase leading-none tracking-[-0.01em] sm:text-5xl md:text-[3.5rem]"
            segments={[{ text: 'YOUR GLOW' }, { text: 'COUNTDOWN', className: 'glow-countdown__accent' }]}
          />
          <p className="glow-countdown__lede mt-4 max-w-xl text-[15px] leading-relaxed">
            Pick your wedding date and we&apos;ll lay out when to book each step, from the first consultation to the
            final glow. Tick steps off as you go, and your progress stays saved on this device.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-14">
          {/* ---------------- Left: date + countdown ---------------- */}
          <div className="lg:sticky lg:top-[calc(var(--salon-header-h,74px)+24px)] lg:self-start">
            <div className="glow-card rounded-[28px] p-6 sm:p-7">
              <label htmlFor="wedding-date" className="glow-card__label flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
                <CalendarHeart className="h-3.5 w-3.5" />
                When&apos;s the big day?
              </label>
              <input
                id="wedding-date"
                type="date"
                className="glow-date mt-3 w-full rounded-2xl px-4 py-3 text-[15px] font-medium"
                min={toISODate(today)}
                value={weddingISO}
                onChange={(e) => pickDate(e.target.value)}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_PICKS.map((q) => {
                  const iso = toISODate(new Date(today.getTime() + q.days * DAY));
                  return (
                    <button
                      key={q.days}
                      type="button"
                      onClick={() => pickDate(iso)}
                      className="glow-chip rounded-full px-3 py-1.5 text-[12px] font-medium"
                      data-active={!isExample && weddingISO === iso}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="min-w-0 flex-1">
                  <div className="glow-days font-display tabular-nums leading-none" aria-live="polite">
                    {wedding ? shownDays : '–'}
                  </div>
                  <div className="glow-card__muted mt-1 text-[13px]">
                    {daysLeft === 0 && wedding ? 'It’s your wedding day! 💍' : 'days to go'}
                  </div>
                  {wedding && (
                    <div className="glow-card__muted mt-1 text-[12px]">
                      {longDateFmt.format(wedding)}
                      {isExample && <span className="glow-example ml-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">Example</span>}
                    </div>
                  )}
                </div>

                <div className="relative h-[84px] w-[84px] shrink-0" title="Prep readiness">
                  <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                    <circle cx="40" cy="40" r={ringR} className="glow-ring__track" strokeWidth="7" fill="none" />
                    <motion.circle
                      cx="40"
                      cy="40"
                      r={ringR}
                      className="glow-ring__value"
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringC}
                      initial={false}
                      animate={{ strokeDashoffset: ringC * (1 - readiness / 100) }}
                      transition={{ duration: reduce ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[17px] font-bold tabular-nums">{readiness}%</span>
                    <span className="glow-card__muted text-[9px] uppercase tracking-[0.14em]">ready</span>
                  </div>
                </div>
              </div>

              {wedding && (
                <div className="glow-pace mt-6 rounded-2xl px-4 py-3 text-[13px] leading-snug" data-tone={pace.tone}>
                  {pace.text}
                  {nextStep && (
                    <div className="mt-1.5 font-semibold">
                      Next up: {nextStep.title} · {nextStep.diff === 0 ? 'today' : `by ${dateFmt.format(nextStep.date)}`}
                    </div>
                  )}
                </div>
              )}

              <button type="button" onClick={sendPlan} className="glow-cta group mt-6 flex w-full items-center justify-between rounded-full py-2 pl-6 pr-2 text-[14px] font-semibold">
                <span>Send my plan on WhatsApp</span>
                <span className="glow-cta__orb flex h-9 w-9 items-center justify-center rounded-full">
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </button>
              <p className="glow-card__muted mt-3 text-center text-[11px]">
                Suggested timings · your stylist will tailor them at consultation.
              </p>
            </div>
          </div>

          {/* ---------------- Right: timeline ---------------- */}
          <div className="relative">
            <div className="glow-rail" aria-hidden="true">
              <motion.div
                className="glow-rail__fill"
                initial={false}
                animate={{ height: `${todayFraction * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <ol className="relative space-y-3">
              {steps.map((step, i) => {
                const Icon = step.icon;
                const open = openId === step.id;
                return (
                  <React.Fragment key={step.id}>
                    {i === todayIndex && (
                      <li className="glow-today relative flex items-center gap-3 py-1 pl-[52px]" aria-label="Today">
                        <span className="glow-today__dot" aria-hidden="true" />
                        <span className="glow-today__label text-[11px] font-bold uppercase tracking-[0.2em]">
                          Today · {dateFmt.format(today)}
                        </span>
                      </li>
                    )}
                    <motion.li
                      className="relative pl-[52px]"
                      initial={reduce ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.45, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDone(step.id)}
                        aria-pressed={step.status === 'done'}
                        aria-label={`${step.status === 'done' ? 'Mark not done' : 'Mark done'}: ${step.title}`}
                        className="glow-node absolute left-0 top-4 flex h-[38px] w-[38px] items-center justify-center rounded-full"
                        data-status={step.status}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {step.status === 'done' ? (
                            <motion.span key="done" initial={{ scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.4 }}>
                              <Check className="h-4 w-4" strokeWidth={3} />
                            </motion.span>
                          ) : (
                            <motion.span key="icon" initial={{ scale: 0.6 }} animate={{ scale: 1 }} exit={{ scale: 0.6 }}>
                              <Icon className="h-4 w-4" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>

                      <div className="glow-step rounded-2xl" data-status={step.status} data-open={open}>
                        <button
                          type="button"
                          className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
                          aria-expanded={open}
                          onClick={() => setOpenId(open ? null : step.id)}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="glow-step__date text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums">
                                {dateFmt.format(step.date)} · {step.daysBefore}d before
                              </span>
                              {step.status === 'next' && <span className="glow-badge" data-kind="next">Next up</span>}
                              {step.status === 'today' && <span className="glow-badge" data-kind="next">Today</span>}
                              {step.status === 'missed' && <span className="glow-badge" data-kind="missed">Squeeze in</span>}
                              {step.status === 'done' && <span className="glow-badge" data-kind="done">Done</span>}
                            </div>
                            <div className="glow-step__title mt-0.5 text-[15px] font-semibold sm:text-base">{step.title}</div>
                          </div>
                          <ChevronDown className={`glow-card__muted h-4 w-4 shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {open && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 sm:px-5">
                                <p className="glow-card__muted text-[13.5px] leading-relaxed">{step.detail}</p>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <span className="glow-service rounded-full px-2.5 py-1 text-[11px] font-medium">{step.service}</span>
                                  <button
                                    type="button"
                                    onClick={() => toggleDone(step.id)}
                                    className="glow-chip rounded-full px-3 py-1 text-[11.5px] font-semibold"
                                    data-active={step.status === 'done'}
                                  >
                                    {step.status === 'done' ? 'Undo' : 'Mark as done'}
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.li>
                  </React.Fragment>
                );
              })}

              {wedding && todayIndex === -1 && (
                <li className="glow-today relative flex items-center gap-3 py-1 pl-[52px]" aria-label="Today">
                  <span className="glow-today__dot" aria-hidden="true" />
                  <span className="glow-today__label text-[11px] font-bold uppercase tracking-[0.2em]">
                    Today · {dateFmt.format(today)}
                  </span>
                </li>
              )}
              {wedding && (
                <li className="relative pl-[52px]">
                  <span className="glow-node glow-node--wedding absolute left-0 top-3 flex h-[38px] w-[38px] items-center justify-center rounded-full" aria-hidden="true">
                    💍
                  </span>
                  <div className="glow-wedding rounded-2xl px-4 py-3.5 sm:px-5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums opacity-80">
                      {dateFmt.format(wedding)} · The big day
                    </span>
                    <div className="mt-0.5 text-base font-semibold">Bridal makeup, hair &amp; draping</div>
                  </div>
                </li>
              )}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
