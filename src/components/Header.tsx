'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, Calendar, ArrowRight, Sun, Moon } from 'lucide-react';
import { BUSINESS_INFO, ThemeMode } from '../data/barbershopData';
import Image from 'next/image';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBlueprintInspector?: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Services', href: '#services' },
  { label: 'Bridal', href: '#bridals' },
  { label: 'Packages', href: '#packages' },
  { label: 'Products', href: '#products' },
  { label: 'Our Works', href: '#works' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
  { label: 'Blog', href: '/blog' },
];

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
}) => {
  const pathname = usePathname();
  const isInteriorPage = pathname !== '/';
  const navigationLinks = NAV_LINKS.map((link) => ({
    ...link,
    href: isInteriorPage && link.href.startsWith('#') ? `/${link.href}` : link.href,
  }));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('#top');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const navigationCleanupRef = useRef<(() => void) | null>(null);
  const isLight = theme === 'light';
  // Keep the default 3-zone navbar seamlessly blended (transparent) over the hero before scrolling,
  // adapting its foreground ink directly to the active Light or Dark theme.
  const useLightSurface = isLight;

  useEffect(() => () => navigationCleanupRef.current?.(), []);

  useEffect(() => {
    const bar = headerBarRef.current;
    if (!bar) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty('--salon-header-h', `${bar.getBoundingClientRect().height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isInteriorPage) {
      setActiveSection(pathname.startsWith('/blog') ? '/blog' : '');
      return;
    }

    let lastScrolled = window.scrollY > 24;
    setIsScrolled(lastScrolled);

    const handleScroll = () => {
      const nextScrolled = window.scrollY > 24;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setIsScrolled(nextScrolled);
      }
      if (window.scrollY < 80) {
        setActiveSection((prev) => (prev === '#top' ? prev : '#top'));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const sectionIds = NAV_LINKS.map((link) => link.href).filter(
      (href) => href.startsWith('#') && href !== '#top',
    );
    const observed = sectionIds
      .map((href) => document.querySelector(href))
      .filter((el): el is HTMLElement => el instanceof HTMLElement);

    // Scroll-spy: the active section is the last one whose top has passed 30% of the viewport.
    // (An IntersectionObserver version picked by intersectionRatio, which favoured short
    // sections and stuck on stale entries.)
    let spyFrame = 0;
    const updateActive = () => {
      spyFrame = 0;
      if (window.scrollY < 80) return;
      const line = window.innerHeight * 0.3;
      let current: HTMLElement | null = null;
      for (const el of observed) {
        if (el.getBoundingClientRect().top <= line) current = el;
      }
      if (current?.id) {
        const nextId = `#${current.id}`;
        setActiveSection((prev) => (prev === nextId ? prev : nextId));
      }
    };
    const onSpyScroll = () => {
      if (!spyFrame) spyFrame = window.requestAnimationFrame(updateActive);
    };
    observed.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    window.addEventListener('scroll', onSpyScroll, { passive: true });
    window.addEventListener('resize', onSpyScroll);
    updateActive();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', onSpyScroll);
      window.removeEventListener('resize', onSpyScroll);
      if (spyFrame) window.cancelAnimationFrame(spyFrame);
    };
  }, [isInteriorPage, pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileMenuOpen]);

  const handleToggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => firstMobileLinkRef.current?.focus(), 50);
      }
      return next;
    });
  };

  const handleSectionNavigation = (event: React.MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const href = link?.getAttribute('href');
    const target = href ? document.getElementById(href.slice(1)) : null;
    if (!target || !href) return;
    event.preventDefault();
    navigationCleanupRef.current?.();
    setMobileMenuOpen(false);
    if (window.location.hash !== href) window.history.pushState(null, '', href);
    requestAnimationFrame(() => {
      const destination = () => {
        const headerHeight = headerBarRef.current?.getBoundingClientRect().height ?? 60;
        return href === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
      };
      if (Math.abs(window.scrollY - Math.max(0, destination())) < 1) return;
      const cleanup = () => {
        window.removeEventListener('scrollend', alignTarget);
        window.removeEventListener('wheel', cleanup);
        window.removeEventListener('touchstart', cleanup);
        window.removeEventListener('keydown', cleanup);
        window.removeEventListener('popstate', cleanup);
        navigationCleanupRef.current = null;
      };
      const alignTarget = () => {
        cleanup();
        // Responsive assets can settle during a long jump. Align once after scrolling ends.
        window.scrollTo({ top: destination(), behavior: 'instant' });
      };
      window.addEventListener('scrollend', alignTarget, { once: true });
      window.addEventListener('wheel', cleanup, { passive: true });
      window.addEventListener('touchstart', cleanup, { passive: true });
      window.addEventListener('keydown', cleanup);
      window.addEventListener('popstate', cleanup);
      navigationCleanupRef.current = cleanup;
      window.scrollTo({
        top: destination(),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  };

  return (
    <header
      onClick={handleSectionNavigation}
      className={`fixed top-0 left-0 right-0 z-[100] w-full transition-all duration-300 ${
        !isScrolled && !isInteriorPage
          ? useLightSurface
            ? 'bg-gradient-to-b from-[#FFF9F7]/90 via-[#FFF9F7]/45 to-transparent border-b border-transparent shadow-none'
            : 'bg-gradient-to-b from-[#191419]/90 via-[#191419]/45 to-transparent border-b border-transparent shadow-none'
          : useLightSurface
          ? 'bg-[#FFF9F7] lg:bg-[#FFF9F7]/88 lg:backdrop-blur-xl lg:backdrop-saturate-150 border-b border-[#DDBACB]/45 shadow-[0_4px_20px_rgba(33,27,32,0.08)]'
          : 'bg-[#191419] lg:bg-[#191419]/86 lg:backdrop-blur-xl lg:backdrop-saturate-150 border-b border-[#DDBACB]/20 shadow-[0_8px_32px_rgba(25,20,25,0.65)]'
      }`}
    >
      <div
        ref={headerBarRef}
        className={`site-container relative flex items-center justify-between gap-4 sm:gap-6 transition-[padding] duration-300 ${
          !isScrolled && !isInteriorPage ? 'py-3.5 sm:py-4' : 'py-2 sm:py-2.5'
        }`}
      >
        {/* Mobile & Tablet Left: Navigation Drawer Toggle */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={handleToggleMobileMenu}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors cursor-pointer shrink-0 focus-ring ${
            useLightSurface
              ? 'border-[#211B20]/25 bg-[#F8E5EC] text-[#211B20] hover:bg-[#DDBACB]/35'
              : 'border-[#DDBACB]/30 bg-[#2B2028]/80 text-[#FFF9F7] hover:border-[#FF91BE]/60 hover:bg-[#211B20]'
          }`}
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        {/* Zone 1: Centered on Mobile/Tablet (< xl), Left-Aligned on Desktop (xl+) */}
        <a
          href={isInteriorPage ? '/' : '#top'}
          aria-label={isInteriorPage ? 'Akruti Salon & Academy home' : 'Akruti Salon & Academy — Back to top'}
          className="shrink-0 focus-ring -translate-y-[3px] xl:-translate-y-[4px] max-xl:absolute max-xl:left-1/2 max-xl:-translate-x-1/2"
        >
          <Image
            src="/akruti-logo.png"
            alt="Akruti Salon & Academy"
            width={1921}
            height={819}
            priority
            sizes="(min-width: 1280px) 136px, 100px"
            className={`block h-auto w-[100px] xl:w-[136px] transition-transform hover:scale-[1.03] ${useLightSurface ? '' : 'invert hue-rotate-180'}`}
          />
        </a>

        {/* Zone 2: Center Navigation Links (Desktop) */}
        <nav
          aria-label="Primary section navigation"
          className="hidden xl:flex items-center gap-6 2xl:gap-9 text-[12.5px] font-medium tracking-[0.04em]"
        >
          {navigationLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.label}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-ring ${
                  isActive
                    ? useLightSurface
                      ? 'text-[#211B20] font-semibold'
                      : 'text-[#FFFFFF] font-semibold'
                    : useLightSurface
                    ? 'text-[#211B20]/75 hover:text-[#BA0057]'
                    : 'text-[#FFF9F7]/75 hover:text-[#FF91BE]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full transition-all duration-300 ${
                      useLightSurface ? 'bg-[#BA0057]' : 'bg-[#FF91BE]'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switcher (Light / Dark) + Book Now Pill CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <a
            href={BUSINESS_INFO.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative overflow-hidden hidden sm:inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full border text-xs font-semibold tracking-[0.06em] transition-all group focus-ring ${
              useLightSurface
                ? 'border-[#BA0057] bg-[#BA0057] text-[#FFFFFF] hover:bg-[#211B20] hover:border-[#211B20] shadow-[0_4px_16px_rgba(33,27,32,0.2)]'
                : 'border-[#FF91BE]/35 bg-[#BA0057] hover:bg-[#211B20] text-[#FFFFFF] shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
            <Calendar className="w-3.5 h-3.5 text-[#FFFFFF]/90 transition-colors" />
            <span>Booking</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]/90 group-hover:translate-x-0.5 transition-all" />
          </a>

          {/* Interactive Light / Dark Theme Toggle Button (Right Side) */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Switch to Dark Studio theme' : 'Switch to Warm Light theme'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border text-xs font-medium tracking-[0.04em] transition-all cursor-pointer focus-ring ${
              useLightSurface
                ? 'border-[#211B20]/25 bg-[#F8E5EC] text-[#211B20] hover:bg-[#DDBACB]/35'
                : 'border-[#DDBACB]/30 bg-[#2B2028]/80 text-[#FFF9F7] hover:border-[#FF91BE]/60 hover:bg-[#211B20]'
            }`}
          >
            {isLight ? (
              <Moon className="w-4 h-4 shrink-0 text-[#211B20]" />
            ) : (
              <Sun className="w-4 h-4 shrink-0 text-[#FF91BE]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Backdrop & Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-[var(--salon-header-h)] bg-[#191419]/65 backdrop-blur-xs z-[99] xl:hidden animate-fade-in"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile section navigation"
            className={`relative z-[100] xl:hidden max-h-[calc(100dvh-var(--salon-header-h))] overflow-y-auto border-b px-5 pt-3 pb-6 shadow-2xl transition-all ${
              useLightSurface
                ? 'bg-[#FFF9F7] border-[#DDBACB]/45 text-[#211B20]'
                : 'bg-[#191419] border-[#DDBACB]/25 text-[#FFF9F7]'
            }`}
          >
            <ul className="flex flex-col space-y-1">
              {navigationLinks.map((link, idx) => {
                const isActive = activeSection === link.href;
                return (
                  <li key={link.label}>
                    <a
                      ref={idx === 0 ? firstMobileLinkRef : undefined}
                      href={link.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between min-h-[44px] px-3 py-2.5 text-sm font-medium rounded-lg transition-colors focus-ring ${
                        isActive
                          ? useLightSurface
                            ? 'bg-[#BA0057]/12 text-[#211B20] font-semibold'
                            : 'bg-[#211B20] text-[#FFF9F7] font-semibold'
                          : useLightSurface
                          ? 'text-[#211B20] hover:bg-[#211B20]/8'
                          : 'text-[#FFF9F7] hover:bg-[#211B20]/55'
                      }`}
                    >
                      <span>{link.label}</span>
                      <span aria-hidden="true" className="opacity-55 text-xs font-mono">0{idx + 1}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 pt-3 border-t border-current/15 flex flex-col sm:flex-row gap-2.5">
              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.1em] bg-[#BA0057] hover:bg-[#211B20] text-[#FFFFFF] border border-[#BA0057] rounded-full transition-colors whitespace-nowrap focus-ring shadow-[0_4px_16px_rgba(33,27,32,0.28)]"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Booking</span>
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] border rounded-full transition-colors whitespace-nowrap focus-ring ${
                  useLightSurface
                    ? 'border-[#211B20]/35 text-[#211B20] hover:border-[#211B20] hover:bg-[#F8E5EC]'
                    : 'border-[#DDBACB]/40 text-[#FFF9F7] hover:border-[#FF91BE]'
                }`}
              >
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};
