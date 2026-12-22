'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import {
  ArrowUpRight,
  Camera,
  Download,
  Flower2,
  Heart,
  MoveHorizontal,
  Shuffle,
  Sparkles,
  Star,
  Sun,
  Wand2,
  Wind,
  X,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/barbershopData';
import { FadeIn } from './FadeIn';
import '../HeroSection.css';
import './HeroInteractive.css';
import { Magnet } from './Magnet';
import {
  LivingBridePortrait,
  type CompareMode,
  type LivingBrideHandle,
} from './LivingBridePortrait';
import {
  BRIDAL_OUTFITS,
  type BridalOutfitId,
  type LightingMood,
} from './bridal-data';

interface HeroSectionProps {
  onOpenContact: (prefill?: string) => void;
  revealToken?: number;
}

const LIGHTING_OPTIONS: Array<{ id: LightingMood; label: string; short: string }> = [
  { id: 'studio', label: 'Studio', short: 'Studio' },
  { id: 'golden', label: 'Golden Hour', short: 'Golden' },
  { id: 'candle', label: 'Candlelight', short: 'Candle' },
];

const SHORT_DRAPE_LABELS: Record<BridalOutfitId, string> = {
  rose: 'Pink',
  olive: 'Olive',
  ivory: 'Ivory',
  emerald: 'Emerald',
};

/** "Get the look" pins, positioned as % of the portrait box (the image keeps a 3:4 ratio). */
const LOOK_HOTSPOTS: Array<{ id: string; u: number; v: number; title: string; note: string }> = [
  { id: 'tikka', u: 52, v: 17.5, title: 'Maang Tikka', note: 'Centred to frame the parting' },
  { id: 'base', u: 60.5, v: 28, title: 'HD Airbrush Base', note: 'Lightweight 16-hr finish' },
  { id: 'jhumka', u: 39.5, v: 33.5, title: 'Temple Jhumkas', note: 'Balanced to the jawline' },
  { id: 'kundan', u: 52, v: 44, title: 'Kundan Set Styling', note: 'Layered to the neckline' },
  { id: 'waves', u: 27.5, v: 53, title: 'Soft Bridal Waves', note: 'Set to last through the pheras' },
  { id: 'drape', u: 73, v: 71, title: 'Drape', note: 'Pleated & pinned for movement' },
];

/** The italic headline word follows the chosen drape. */
const HEADLINE_WORDS: Record<BridalOutfitId, string> = {
  rose: 'radiance',
  olive: 'glow',
  ivory: 'grace',
  emerald: 'royalty',
};

const wordVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
  exit: { transition: { staggerChildren: 0.018, staggerDirection: -1 } },
};

const letterVariants: Variants = {
  hidden: { opacity: 0, y: '0.38em', rotate: 6, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: '0em',
    rotate: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: '-0.28em',
    filter: 'blur(4px)',
    transition: { duration: 0.2, ease: 'easeIn' },
  },
};

export function HeroSection({ onOpenContact, revealToken = 0 }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  // Parallax and scroll-exit only on desktop with a real mouse; touch layouts stack vertically.
  const [motionEnabled, setMotionEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setMotionEnabled(mq.matches && !reduceMotion);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reduceMotion]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 90, damping: 18, mass: 0.7 });
  const springY = useSpring(pointerY, { stiffness: 90, damping: 18, mass: 0.7 });
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const exitY = useTransform(scrollYProgress, [0, 0.7], [0, -80]);
  const exitOpacity = useTransform(scrollYProgress, [0.05, 0.55], [1, 0]);
  const leftX = useTransform(springX, (v) => v * -14);
  const leftY = useTransform([springY, exitY], ([p, e]: number[]) => p * -10 + e);
  const rightX = useTransform(springX, (v) => v * 18);
  const rightY = useTransform([springY, exitY], ([p, e]: number[]) => p * 12 + e);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      el.style.setProperty('--hero-mx', `${(nx * 100).toFixed(2)}%`);
      el.style.setProperty('--hero-my', `${(ny * 100).toFixed(2)}%`);
      if (el.dataset.pointer !== 'on') el.dataset.pointer = 'on';
      if (motionEnabled) {
        pointerX.set(nx * 2 - 1);
        pointerY.set(ny * 2 - 1);
      }
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('.hero-spotlight');
      if (card) {
        const cr = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${e.clientX - cr.left}px`);
        card.style.setProperty('--spot-y', `${e.clientY - cr.top}px`);
      }
    },
    [motionEnabled, pointerX, pointerY]
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
    if (sectionRef.current) sectionRef.current.dataset.pointer = 'off';
  }, [pointerX, pointerY]);

  const brideRef = useRef<LivingBrideHandle | null>(null);
  useEffect(() => {
    if (revealToken > 0) brideRef.current?.triggerWelcome();
  }, [revealToken]);

  const portraitStageRef = useRef<HTMLDivElement | null>(null);
  const [beforeMode, setBeforeMode] = useState(false);
  const [compareMode, setCompareMode] = useState<CompareMode>('lens');
  const [splitPosition, setSplitPosition] = useState(0.5);
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [ctaHovering, setCtaHovering] = useState(false);
  const [outfit, setOutfit] = useState<BridalOutfitId>('rose');
  const [lighting, setLighting] = useState<LightingMood>('studio');
  const [glowIntensity, setGlowIntensity] = useState(0.45);
  const [breezeOn, setBreezeOn] = useState(false);
  const [glowTrailOn, setGlowTrailOn] = useState(false);
  const [cameraFlash, setCameraFlash] = useState(false);
  const [snapshot, setSnapshot] = useState<{
    dataUrl: string;
    outfitLabel: string;
    lightingLabel: string;
  } | null>(null);
  const [reactionNote, setReactionNote] = useState<string | null>(null);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const announceReaction = useCallback((msg: string) => {
    setReactionNote(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setReactionNote(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeOutfit = BRIDAL_OUTFITS.find((o) => o.id === outfit) ?? BRIDAL_OUTFITS[0];
  const activeLighting = LIGHTING_OPTIONS.find((l) => l.id === lighting) ?? LIGHTING_OPTIONS[0];

  const handleCaptureLook = useCallback(() => {
    setCameraFlash(true);
    window.setTimeout(() => setCameraFlash(false), 280);
    const dataUrl = brideRef.current?.captureSnapshot({
      outfitLabel: activeOutfit.label,
      lightingLabel: activeLighting.label,
    });
    if (dataUrl) {
      setSnapshot({
        dataUrl,
        outfitLabel: activeOutfit.label,
        lightingLabel: activeLighting.label,
      });
      announceReaction(`Captured ${activeOutfit.label} look card`);
    }
  }, [activeOutfit.label, activeLighting.label, announceReaction]);

  const handleSurpriseStyle = useCallback(() => {
    const otherOutfits = BRIDAL_OUTFITS.filter((o) => o.id !== outfit);
    const nextOutfit = otherOutfits[Math.floor(Math.random() * otherOutfits.length)];
    const nextLight = LIGHTING_OPTIONS[Math.floor(Math.random() * LIGHTING_OPTIONS.length)];
    setBeforeMode(false);
    setOutfit(nextOutfit.id);
    setLighting(nextLight.id);
    setGlowIntensity(Number((0.4 + Math.random() * 0.55).toFixed(2)));
    brideRef.current?.triggerPetals();
    announceReaction(`Surprise edit: ${nextOutfit.label} · ${nextLight.label}`);
  }, [outfit, announceReaction]);

  // Drag handler for Split Wipe comparison curtain
  useEffect(() => {
    if (!draggingSplit) return;
    const onMove = (e: PointerEvent) => {
      const stage = portraitStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      setSplitPosition(Math.max(0.08, Math.min(0.92, ratio)));
    };
    const onUp = () => setDraggingSplit(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [draggingSplit]);

  // Quick studio keyboard shortcuts when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const hero = document.getElementById('top');
      if (!hero || hero.closest('[inert]')) return;
      const bounds = hero.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        (e.target as HTMLElement | null)?.isContentEditable ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT'
      ) {
        return;
      }
      if (e.key === '1') setOutfit('rose');
      else if (e.key === '2') setOutfit('olive');
      else if (e.key === '3') setOutfit('ivory');
      else if (e.key === '4') setOutfit('emerald');
      else if (e.key.toLowerCase() === 'p') brideRef.current?.triggerPetals();
      else if (e.key.toLowerCase() === 'k') brideRef.current?.triggerKiss();
      else if (e.key.toLowerCase() === 's') brideRef.current?.triggerSparkle();
      else if (e.key.toLowerCase() === 'b') setBreezeOn((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const radiancePct = Math.round(glowIntensity * 100);
  const headlineWord = HEADLINE_WORDS[outfit];

  return (
    <section
      ref={sectionRef}
      id="top"
      data-lighting={lighting}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Akruti Salon & Academy Interactive Bridal Studio"
      className="bridal-studio relative flex flex-col justify-between transition-colors duration-700"
    >
      {/* Pure Seamless Atmospheric Light behind Centered Bride (Zero Background Lines) */}
      <div className="hero-center-glow" aria-hidden="true" />
      <div className="hero-pointer-glow" aria-hidden="true" />
      <div className="hero-bokeh" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={`hero-bokeh__orb hero-bokeh__orb--${i + 1}`} />
        ))}
      </div>

      {/* Subtle Studio Camera Flash Overlay on Snap Look */}
      <AnimatePresence>
        {cameraFlash && (
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-50 bg-white"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Main 3-Column Centered-Bride Composition */}
      <div className="hero-grid">
        {/* LEFT SIDE: Clean Editorial Luxury Typography & Actions */}
        <motion.div
          className="hero-left"
          style={motionEnabled ? { x: leftX, y: leftY, opacity: exitOpacity } : undefined}
        >
          <FadeIn delay={0} y={12}>
            <div className="hero-badge">
              <span className="hero-badge__dot" aria-hidden="true" />
              <span>Akruti Salon & Academy · Rajkot</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.08} y={20}>
            <h1 className="hero-heading font-serif-editorial">
              Your bridal
              <span className="hero-heading__italic">
                <span className="hero-word">
                  <span className="sr-only">{headlineWord}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={outfit}
                      aria-hidden="true"
                      className="hero-word__letters"
                      variants={reduceMotion ? undefined : wordVariants}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                    >
                      {headlineWord.split('').map((ch, i) => (
                        <motion.span
                          key={`${ch}-${i}`}
                          className="hero-word__letter"
                          variants={reduceMotion ? undefined : letterVariants}
                        >
                          {ch}
                        </motion.span>
                      ))}
                    </motion.span>
                  </AnimatePresence>
                  <svg
                    className="hero-word__swash"
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="hero-swash-grad" x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0%" stopColor="var(--hero-accent)" />
                        <stop offset="100%" stopColor={activeOutfit.swatch} />
                      </linearGradient>
                    </defs>
                    <motion.path
                      key={outfit}
                      d="M3 9 C 48 3, 96 12, 140 6 S 186 5, 197 8"
                      stroke="url(#hero-swash-grad)"
                      initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.85 }}
                      transition={{ duration: 0.7, delay: 0.25, ease: [0.65, 0, 0.35, 1] }}
                    />
                  </svg>
                </span>
                ,
              </span>
              perfected<span className="hero-heading__dot">.</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.16} y={16}>
            <p className="hero-copy">
              Still you &mdash; only more unforgettable. Couture bridal makeup, sculpted hair &amp; precision draping tailored to your wedding light.
            </p>
          </FadeIn>

          <FadeIn delay={0.24} y={14}>
            <div className="hero-actions">
              <Magnet padding={40} strength={4}>
                <button
                  type="button"
                  onClick={() =>
                    onOpenContact(
                      `Interested in ${activeOutfit.label} bridal look (${activeLighting.label} lighting, ${radiancePct}% radiance).`
                    )
                  }
                  onPointerEnter={() => setCtaHovering(true)}
                  onPointerLeave={() => setCtaHovering(false)}
                  className="hero-cta group"
                >
                  <span>Book Bridal Trial</span>
                  <span className="hero-cta__orb">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>
              </Magnet>

              <button
                type="button"
                onClick={handleSurpriseStyle}
                aria-label="Try a surprise bridal look combination"
                title="Surprise Bridal Edit"
                className="hero-surprise-btn group"
              >
                <Shuffle className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180" />
              </button>
            </div>
          </FadeIn>

          <FadeIn delay={0.32} y={14}>
            <div className="hero-highlights">
              <div className="hero-highlight-chip hero-spotlight">
                <strong>HD &amp; Airbrush</strong>
                <span>16-hr bridal finish</span>
              </div>
              <div className="hero-highlight-chip hero-spotlight">
                <strong>Private Suite</strong>
                <span>By appointment</span>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.4} y={12}>
            <a
              href={BUSINESS_INFO.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-rating hero-spotlight"
              aria-label={`Rated ${BUSINESS_INFO.googleSnapshot.rating} across ${BUSINESS_INFO.googleSnapshot.reviewCount}+ Rajkot ratings`}
            >
              <span className="hero-rating__stars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="hero-rating__star" style={{ animationDelay: `${0.9 + i * 0.09}s` }} />
                ))}
              </span>
              <span className="hero-rating__score">{BUSINESS_INFO.googleSnapshot.rating.split(' ')[0]}</span>
              <span className="hero-rating__count">
                {BUSINESS_INFO.googleSnapshot.reviewCount}+ Rajkot ratings
              </span>
            </a>
          </FadeIn>
        </motion.div>

        {/* CENTER SPACER (Reserves clean space on desktop for the centered Living Bride) */}
        <div className="hero-center-spacer" aria-hidden="true" />

        {/* RIGHT SIDE: Sculpted Floating Ivory Atelier Capsules (No Cluttered Box or Wireframes) */}
        <motion.div
          className="hero-right"
          style={motionEnabled ? { x: rightX, y: rightY, opacity: exitOpacity } : undefined}
        >
        <FadeIn delay={0.16} y={18} className="hero-right__inner">
          {/* Capsule 1: Bridal Drape Medallions */}
          <div className="hero-capsule hero-spotlight">
            <div className="hero-capsule__top">
              <span className="hero-capsule__eyebrow">Bridal Palette</span>
              <span className="hero-capsule__serif font-serif-editorial">
                {activeOutfit.label}
              </span>
            </div>

            <div
              className="hero-swatches"
              role="radiogroup"
              aria-label="Select bridal outfit"
            >
              {BRIDAL_OUTFITS.map((item) => {
                const isSelected = outfit === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Switch outfit to ${item.label}`}
                    onClick={() => {
                      setBeforeMode(false);
                      setOutfit(item.id);
                      announceReaction(`Couture drape: ${item.label}`);
                    }}
                    className="hero-swatch"
                    data-active={isSelected}
                  >
                    <span className="hero-swatch__ring">
                      {isSelected && (
                        <motion.span
                          layoutId="hero-center-swatch"
                          className="hero-swatch__orbit"
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="hero-swatch__disc"
                        style={{
                          background: `radial-gradient(circle at 32% 28%, ${item.accent}70 0%, ${item.swatch} 58%, ${item.swatch} 100%)`,
                        }}
                      />
                    </span>
                    <span className="hero-swatch__label">
                      {SHORT_DRAPE_LABELS[item.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capsule 2: Studio Lighting & Skin Radiance */}
          <div className="hero-capsule hero-spotlight">
            <div className="hero-capsule__top">
              <span className="hero-capsule__eyebrow">
                <Sun className="w-3 h-3" />
                <span>Studio Light</span>
              </span>
              <span className="hero-capsule__note">{activeLighting.label}</span>
            </div>

            <div
              className="hero-mood-bar"
              role="radiogroup"
              aria-label="Select studio lighting mood"
            >
              {LIGHTING_OPTIONS.map((option) => {
                const isSelected = lighting === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setLighting(option.id);
                      announceReaction(`${option.label} lighting`);
                    }}
                    className="hero-mood-btn"
                    data-active={isSelected}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="hero-center-light"
                        className="hero-mood-btn__bg"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{option.short}</span>
                  </button>
                );
              })}
            </div>

            <div className="hero-radiance-wrap">
              <div className="hero-capsule__top" style={{ marginBottom: 6 }}>
                <label htmlFor="studio-radiance" className="hero-capsule__eyebrow">
                  Skin Radiance
                </label>
                <output
                  htmlFor="studio-radiance"
                  className="hero-capsule__metric tabular-nums"
                >
                  {radiancePct}%
                </output>
              </div>
              <div className="hero-fader">
                <input
                  id="studio-radiance"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={glowIntensity}
                  onChange={(event) => setGlowIntensity(Number(event.target.value))}
                  style={{
                    background: `linear-gradient(to right, var(--hero-accent) ${radiancePct}%, var(--hero-track) ${radiancePct}%)`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Capsule 3: Direct Jump to Full Bridal Atelier */}
          <a href="#bridal-countdown" className="hero-atelier-link hero-spotlight group">
            <span className="hero-atelier-link__copy">
              <strong>Plan your glow countdown</strong>
              <span>Pre-bridal timeline to your date</span>
            </span>
            <span className="hero-atelier-link__orb">
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>
        </FadeIn>
        </motion.div>
      </div>

      {/* DEAD-CENTER LIVING BRIDAL PORTRAIT (Unobstructed, Zero Lines Behind Her) */}
      <div ref={portraitStageRef} className="studio-portrait">
        <FadeIn delay={0.2} y={28}>
          <LivingBridePortrait
            ref={brideRef}
            beforeMode={beforeMode}
            compareMode={compareMode}
            splitPosition={splitPosition}
            ctaHovering={ctaHovering}
            outfit={outfit}
            lighting={lighting}
            glowIntensity={glowIntensity}
            breezeOn={breezeOn}
            glowTrailOn={glowTrailOn}
            onOutfitCycle={(next) => setOutfit(next)}
            onReaction={announceReaction}
          />
        </FadeIn>

        {/* "Get the look" pins: hidden in Before mode, where there is no bridal styling to point at */}
        <AnimatePresence>
          {!beforeMode && (
            <motion.div
              className="hero-hotspots"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: revealToken ? 1.4 : 0, duration: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              onPointerLeave={() => setActiveHotspot(null)}
            >
              {LOOK_HOTSPOTS.map((spot, i) => {
                const title = spot.id === 'drape' ? `${activeOutfit.label} Drape` : spot.title;
                const open = activeHotspot === spot.id;
                return (
                  <div
                    key={spot.id}
                    className="hero-hotspot"
                    data-open={open}
                    style={{ left: `${spot.u}%`, top: `${spot.v}%`, ['--i' as string]: i }}
                  >
                    <button
                      type="button"
                      className="hero-hotspot__pin"
                      aria-label={`${title}: ${spot.note}`}
                      aria-expanded={open}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setActiveHotspot(spot.id)}
                      onBlur={() => setActiveHotspot((cur) => (cur === spot.id ? null : cur))}
                      onClick={() => {
                        // Always open on click/tap/Enter; tapping elsewhere blurs and closes it.
                        setActiveHotspot(spot.id);
                        announceReaction(`${title} · ${spot.note}`);
                      }}
                    >
                      <span className="hero-hotspot__core" />
                    </button>
                    <AnimatePresence>
                      {open && (
                        <motion.span
                          role="tooltip"
                          className="hero-hotspot__tip"
                          initial={{ opacity: 0, y: 6, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <strong>{title}</strong>
                          <span>{spot.note}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Split-Wipe Silk Curtain Handle (when Before + Split Wipe active) */}
        {beforeMode && compareMode === 'split' && (
          <div
            className="absolute inset-y-8 z-30 pointer-events-none"
            style={{ left: `${splitPosition * 100}%` }}
          >
            <div className="w-px h-full bg-[#BA0057]/80 shadow-[0_0_12px_rgba(230,0,108,0.45)]" />
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDraggingSplit(true);
              }}
              aria-label="Drag to compare before and bridal look"
              className="pointer-events-auto cursor-ew-resize absolute top-[44%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#BA0057] text-white border-2 border-[#FFF9F7] shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
            >
              <MoveHorizontal className="w-4 h-4" />
            </button>
            <span className="absolute top-3 right-3 text-[10px] uppercase tracking-[0.18em] text-[#BA0057] bg-[#FFF9F7]/90 px-2 py-0.5 rounded-full border border-[#DDBACB]/45">
              Before
            </span>
            <span className="absolute top-3 left-3 text-[10px] uppercase tracking-[0.18em] text-white bg-[#BA0057]/95 px-2 py-0.5 rounded-full">
              Bridal
            </span>
          </div>
        )}
      </div>

      {/* Floating Captured Bridal Look Polaroid Card */}
      <AnimatePresence>
        {snapshot && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.94, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="studio-snapshot fixed bottom-20 left-6 z-40 w-[230px] sm:w-[250px] rounded-2xl p-3"
            aria-label="Captured bridal look card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="studio-snapshot__label text-[10px] uppercase tracking-[0.18em] font-medium">
                Bridal Look Card
              </span>
              <button
                type="button"
                onClick={() => setSnapshot(null)}
                aria-label="Dismiss snapshot"
                className="studio-snapshot__close cursor-pointer rounded-full p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DDBACB]/35 bg-[#FFF9F7] aspect-[3/4] mb-2.5">
              <img
                src={snapshot.dataUrl}
                alt={`Captured ${snapshot.outfitLabel} bridal look`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2">
              <a
                href={snapshot.dataUrl}
                download={`akruti-bridal-${outfit}.png`}
                className="studio-snapshot__dl flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PNG</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const note = `I loved my captured ${snapshot.outfitLabel} look in ${snapshot.lightingLabel} lighting!`;
                  setSnapshot(null);
                  onOpenContact(note);
                }}
                className="flex-1 cursor-pointer rounded-full bg-[#BA0057] py-1.5 text-[11px] font-medium text-white hover:bg-[#211B20] transition-colors whitespace-nowrap"
              >
                Book Look
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Sleek Floating Bottom Studio Effects Dock */}
      <div className="hero-dock-wrap">
        <div className="hero-dock">
          <p className="hero-dock__hint">
            {reactionNote
              ? reactionNote
              : beforeMode && compareMode === 'split'
              ? 'Drag the silk divider across her to compare Before & Bridal'
              : beforeMode
              ? 'Sweep your cursor across her to reveal the bridal glow'
              : 'Her eyes follow your cursor · Drag a cheek to play'}
          </p>

          <div className="hero-dock__actions">
            <button
              type="button"
              onClick={() => brideRef.current?.triggerPetals()}
              className="studio-fx-btn"
            >
              <Flower2 className="w-3.5 h-3.5 text-[#BA0057]" />
              <span>Petals</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBreezeOn((prev) => {
                  const next = !prev;
                  announceReaction(next ? 'Soft silk breeze on' : 'Silk breeze paused');
                  return next;
                });
              }}
              aria-pressed={breezeOn}
              className="studio-fx-btn"
              data-active={breezeOn}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Breeze</span>
            </button>

            <button
              type="button"
              onClick={() => brideRef.current?.triggerKiss()}
              className="studio-fx-btn"
            >
              <Heart className="w-3.5 h-3.5 text-[#BA0057]" />
              <span>Kiss</span>
            </button>

            <button
              type="button"
              onClick={() => brideRef.current?.triggerSparkle()}
              className="studio-fx-btn"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF91BE]" />
              <span>Shimmer</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGlowTrailOn((prev) => {
                  const next = !prev;
                  if (next) brideRef.current?.triggerSparkle();
                  announceReaction(next ? 'Gold stardust cursor trail on' : 'Stardust trail off');
                  return next;
                });
              }}
              aria-pressed={glowTrailOn}
              className="studio-fx-btn"
              data-active={glowTrailOn}
              data-tone="brass"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Glow Dust</span>
            </button>

            <button
              type="button"
              onClick={handleCaptureLook}
              className="studio-fx-btn"
            >
              <Camera className="w-3.5 h-3.5 text-[#BA0057]" />
              <span>Snap Look</span>
            </button>

            {beforeMode && (
              <div className="studio-compare-toggle inline-flex items-center p-0.5 rounded-full">
                <button
                  type="button"
                  onClick={() => setCompareMode('lens')}
                  className={`cursor-pointer px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                    compareMode === 'lens'
                      ? 'bg-[#BA0057] text-white'
                      : 'studio-compare-toggle__idle'
                  }`}
                >
                  Lens
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode('split')}
                  className={`cursor-pointer px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                    compareMode === 'split'
                      ? 'bg-[#BA0057] text-white'
                      : 'studio-compare-toggle__idle'
                  }`}
                >
                  Split
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setBeforeMode((prev) => {
                  const next = !prev;
                  announceReaction(
                    next
                      ? 'Before compare active — use Lens or Split Wipe'
                      : 'Full bridal look'
                  );
                  return next;
                });
              }}
              aria-pressed={beforeMode}
              className="studio-fx-btn studio-fx-btn--compare"
              data-active={beforeMode}
            >
              <span>{beforeMode ? 'Back to bridal' : 'See the before'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
