'use client';

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Aperture, Grid2X2, Pause, Play, ChevronLeft, ChevronRight, RotateCcw, RotateCw, X } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { workImages } from '../data/workImages';
import { useElementInView } from '../hooks/useActivity';

const Tunnel = lazy(() => import('./ui/cylinder-tunnel-gallery'));

function WorkGrid({ onSelect }: { onSelect: (index: number) => void }) {
  return (
    <ul className="grid h-full grid-cols-3 gap-1 overflow-y-auto rounded-2xl bg-muted p-1 sm:grid-cols-4 md:gap-2 md:p-2 lg:grid-cols-6" aria-label="Salon inspiration photos" tabIndex={0}>
      {workImages.map((photo, i) => (
        <li key={photo.src}>
          <button type="button" onClick={() => onSelect(i)} className="focus-ring block w-full cursor-zoom-in rounded-xl">
            <img {...photo} loading="lazy" width={512} height={550} className="aspect-square w-full rounded-xl object-cover" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function PhotoViewer({ initial, onClose }: { initial: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; id: number } | null>(null);
  const [index, setIndex] = useState(initial);
  const total = workImages.length;
  const step = (delta: number) => setIndex(i => (i + delta + total) % total);
  const photo = workImages[index];

  useEffect(() => {
    const el = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  // Preload neighbours so next/previous feel instant, and keep the active thumbnail in view.
  useEffect(() => {
    for (const d of [1, -1]) {
      const img = new Image();
      img.src = workImages[(index + d + total) % total].src;
    }
    strip.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index, total]);

  return (
    <dialog ref={dialog} aria-label="Our Works photo viewer"
      className="works-viewer fixed inset-0 m-auto w-fit max-w-[94vw] overflow-hidden rounded-2xl bg-background p-0 text-foreground backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft') step(-1);
        else if (e.key === 'ArrowRight') step(1);
        else if (e.key === 'Home') setIndex(0);
        else if (e.key === 'End') setIndex(total - 1);
        else return;
        e.preventDefault();
      }}>
      <div className="relative w-[min(94vw,760px)]">
        <button type="button" aria-label="Close photo" onClick={onClose}
          className="focus-ring absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black/80"><X /></button>
        <div className="relative grid h-[min(64svh,640px)] cursor-grab select-none place-items-center overflow-hidden bg-black active:cursor-grabbing touch-pan-y"
          onPointerDown={e => { swipe.current = { x: e.clientX, id: e.pointerId }; }}
          onPointerUp={e => {
            const s0 = swipe.current;
            swipe.current = null;
            if (!s0 || s0.id !== e.pointerId) return;
            const dx = e.clientX - s0.x;
            if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => { swipe.current = null; }}>
          <img key={photo.src} src={photo.src} alt={photo.alt} draggable={false}
            className="works-viewer__img max-h-full max-w-full object-contain" />
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)}
            className="focus-ring absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-[#211B20] shadow-lg hover:bg-white max-sm:hidden"><ChevronLeft /></button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)}
            className="focus-ring absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-[#211B20] shadow-lg hover:bg-white max-sm:hidden"><ChevronRight /></button>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="focus-ring grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white sm:hidden"><ChevronLeft size={18} /></button>
          <p aria-live="polite" className="min-w-0 flex-1 truncate text-sm font-medium sm:text-left">{photo.alt}</p>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{index + 1} / {total}</span>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} className="focus-ring grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white sm:hidden"><ChevronRight size={18} /></button>
        </div>
        <div ref={strip} className="works-viewer__strip flex gap-2 overflow-x-auto px-4 pb-4 pt-3" aria-label="All photos">
          {workImages.map((w, i) => (
            <button key={w.src} type="button" onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}: ${w.alt}`}
              aria-current={i === index}
              className="focus-ring relative size-14 shrink-0 overflow-hidden rounded-lg opacity-55 transition hover:opacity-90 aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-primary dark:aria-[current=true]:ring-[#FF91BE]">
              <img src={w.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <style>{`
        .works-viewer__img { animation: works-fade .35s ease both; }
        @keyframes works-fade { from { opacity: 0; transform: scale(.985); } to { opacity: 1; transform: none; } }
        .works-viewer__strip { scrollbar-width: thin; }
        @media (prefers-reduced-motion: reduce) { .works-viewer__img { animation: none; } }
      `}</style>
    </dialog>
  );
}

export function OurWorksSection() {
  const section = useRef<HTMLElement>(null);
  const nearby = useElementInView(section, { rootMargin: '550px', once: true });
  const reduced = useReducedMotion();
  const [unsupported, setUnsupported] = useState(false);
  const [grid, setGrid] = useState(false);
  const [paused, setPaused] = useState(false);
  const showGrid = useCallback(() => setUnsupported(true), []);
  const canAnimate = !unsupported && !reduced;
  const [selected, setSelected] = useState<number | null>(null);
  const [reversed, setReversed] = useState(false);
  const fallback = <WorkGrid onSelect={setSelected} />;

  return (
    <section ref={section} id="works" aria-labelledby="works-heading" className="bg-background text-foreground">
      <div className="site-container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[.22em] text-primary dark:text-[#FF91BE]">Hair · Makeup · Bridal</p>
            <h2 id="works-heading" className="font-display text-4xl font-semibold uppercase leading-none tracking-tight sm:text-5xl lg:text-[3.5rem]">
              Our <span className="text-primary dark:text-[#FF91BE]">Works</span>
            </h2>
          </div>
          {canAnimate && (
            <div className="flex items-center gap-2">
              {!grid && (
                <button type="button" onClick={() => { setReversed(!reversed); setPaused(false); }}
                  aria-label="Reverse tunnel direction" aria-pressed={reversed} title="Reverse tunnel direction"
                  className="focus-ring grid size-11 place-items-center rounded-full border border-border hover:bg-muted aria-pressed:bg-muted">
                  {reversed ? <RotateCw size={17} /> : <RotateCcw size={17} />}
                </button>
              )}
              {!grid && (
                <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play gallery' : 'Pause gallery'}
                  className="focus-ring grid size-11 place-items-center rounded-full border border-border hover:bg-muted">
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                </button>
              )}
              <button type="button" onClick={() => setGrid(!grid)}
                className="focus-ring inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-[#930045]">
                {grid ? <Aperture size={16} /> : <Grid2X2 size={16} />}
                {grid ? 'Tunnel view' : 'Grid view'}
              </button>
            </div>
          )}
        </div>
        <div className="h-[clamp(370px,64svh,690px)] overflow-hidden rounded-3xl bg-muted">
          {nearby && (grid || !canAnimate ? fallback : (
            <Suspense fallback={fallback}>
              <Tunnel images={workImages} mode="auto" height="100%" spin={1.2} onSelect={setSelected} reversed={reversed} onDirectionChange={setReversed} paused={paused || selected !== null} onUnavailable={showGrid} />
            </Suspense>
          ))}
        </div>
        {selected !== null && <PhotoViewer initial={selected} onClose={() => setSelected(null)} />}
        <p className="mt-3 text-xs text-muted-foreground">{grid || !canAnimate ? 'Tap a photo to enlarge' : 'Drag to spin either way · Tap a photo to enlarge'} · Preview photos from Unsplash</p>
      </div>
    </section>
  );
}
