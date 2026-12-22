'use client';

import { akrutiProducts } from '../data/akrutiProducts';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, MousePointerClick, SprayCan } from 'lucide-react';
import { DishOrbitCarousel } from './ui/dish-orbit-carousel';
import {
  ProductCategoryFilter,
  buildProductWhatsAppUrl,
} from '../data/barbershopData';
import { useTheme } from '../hooks/useActivity';
import { BlurRevealHeading } from './ui/blur-reveal-heading';

const CATEGORY_TABS: { id: ProductCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hair', label: 'Hair Care' },
  { id: 'styling', label: 'Styling' },
  { id: 'skin', label: 'Skin & Glow' },
];

const WISHLIST_STORAGE_KEY = 'akruti-salon-product-wishlist';

function readWishlist(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) ?? '[]');
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id): id is string =>
          typeof id === 'string' && akrutiProducts.some((product) => product.id === id)
        ))]
      : [];
  } catch {
    return [];
  }
}

export const ProductsSection: React.FC = () => {
  const theme = useTheme();
  const isLight = theme === 'light';
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    setWishlistIds(readWishlist());
    const syncWishlist = (event: StorageEvent) => {
      if (event.key === WISHLIST_STORAGE_KEY || event.key === null) {
        setWishlistIds(readWishlist());
      }
    };
    window.addEventListener('storage', syncWishlist);
    return () => window.removeEventListener('storage', syncWishlist);
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlistIds((current) => {
      const next = current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Keep the wishlist usable for this visit if storage is unavailable.
      }
      return next;
    });
  }, []);

  const visibleProducts = useMemo(
    () => akrutiProducts.filter(p => selectedCategory === 'all' || p.category === selectedCategory),
    [selectedCategory]
  );

  const dishes = useMemo(
    () =>
      visibleProducts.map((product, index) => {
        return {
          id: product.id,
          title: product.title,
          subtitle: product.subtitle,
          image: product.image,
          alt: `${product.name}`,
          eyebrow: `#${String(index + 1).padStart(2, '0')} · ${product.categoryLabel}`,
          label: `${product.name}`,
          chef: product.categoryLabel,
          kitchen: product.finish,
          description: product.description,
          ingredients: product.benefits,
          accent: product.accent,
        };
      }),
    [visibleProducts]
  );

  const activeProduct = visibleProducts[activeIndex] ?? visibleProducts[0];

  const enquire = (name: string) => {
    window.open(buildProductWhatsAppUrl([name]), '_blank', 'noopener,noreferrer');
  };

  const scrollToGallery = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <section
      id="products"
      className="relative bg-[var(--color-background)] py-16 text-[var(--color-foreground)] sm:py-20"
    >
      <div className="site-container relative z-10">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2.5">
              <span className={`h-[1px] w-7 ${isLight ? 'bg-[#BA0057]' : 'bg-[#FFC6DC]'}`} />
              <p
                className={`font-mono text-xs uppercase tracking-[0.26em] ${
                  isLight ? 'text-[#BA0057]' : 'text-[#FFC6DC]'
                }`}
              >
                SALON ESSENTIALS · RAJKOT, GUJARAT
              </p>
            </div>
            <BlurRevealHeading
              id="products-heading"
              className={`font-display text-4xl uppercase leading-none tracking-[-0.01em] sm:text-5xl md:text-[3.5rem] ${
                isLight ? 'text-[#BA0057]' : 'text-[#F5F6F7]'
              }`}
              segments={[
                { text: 'OUR' },
                { text: 'PRODUCTS', className: isLight ? 'text-[#BA0057]' : 'text-[#FFC6DC]' },
              ]}
            />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--color-muted-foreground)]">
              Preview Akruti’s hair and skin care concepts. Ask the salon about pricing and availability.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <div
              role="tablist"
              aria-label="Filter salon products by category"
              className="grid w-full grid-cols-2 items-center gap-1.5 rounded-2xl bg-[var(--color-card)] p-1.5 sm:inline-flex sm:w-auto sm:rounded-full"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => { setSelectedCategory(tab.id); setActiveIndex(0); }}
                    className={`cursor-pointer rounded-xl px-3 py-2.5 text-center text-[11px] font-semibold tracking-[0.03em] transition-all focus-ring sm:rounded-full sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.06em] ${
                      isActive
                        ? 'bg-[#BA0057] text-[#F8F6F2] border border-white/15 shadow-[0_4px_16px_rgba(186,0,87,0.28)]'
                        : 'text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p
              className={`inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] ${
                isLight ? 'text-[#BA0057]' : 'text-[#FFC6DC]'
              }`}
            >
              <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
              Swipe or tap to browse
            </p>
          </div>
        </div>

        <DishOrbitCarousel
          key={selectedCategory}
          dishes={dishes}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          loop={false}
          scrollWithPage={false}
          height="clamp(500px, 49vw, 680px)"
          stickyTop="var(--salon-header-h)"
          style={
            {
              '--dsh-surface': 'var(--color-background)',
              '--dsh-fg': 'var(--color-foreground)',
              '--dsh-muted': 'var(--color-muted-foreground)',
              '--dsh-ring': 'var(--color-primary)',
            } as React.CSSProperties
          }
          itemNoun="product"
          ariaLabel="Akruti Salon product collection"
          primaryActionLabel="View gallery"
          secondaryActionLabel="Ask on WhatsApp"
          overviewLabel="Overview"
          detailsLabel="Benefits"
          onPlay={scrollToGallery}
          onOrder={(dish) => enquire(dish.title + ' ' + dish.subtitle)}
          onMenu={() => document.getElementById('products-heading')?.scrollIntoView({ block: 'center' })}
          onChange={(index) => setActiveIndex(index)}
        />

        {/* Bottom Featured & Booking Strip */}
        <div className="mt-10 flex flex-col justify-between gap-6 rounded-2xl bg-[var(--color-card)] p-6 shadow-sm sm:mt-12 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  isLight ? 'bg-[#BA0057]/10 text-[#BA0057]' : 'bg-white/10 text-[#FFC6DC]'
                }`}
              >
                <SprayCan className="h-5 w-5" />
              </div>
              <div>
                <p
                  className={`text-[10px] uppercase tracking-[0.2em] ${
                    isLight ? 'text-[#BA0057]' : 'text-[#FFC6DC]'
                  }`}
                >
                  Featured · {activeProduct?.categoryLabel ?? 'Signature collection'}
                </p>
                <p className="mt-1 text-lg font-semibold text-[var(--color-foreground)]">
                  {activeProduct?.name ?? 'Signature collection'}
                  {activeProduct ? (
                    <span className="ml-2 font-mono text-sm font-normal text-[var(--color-muted-foreground)]">
                      Collection preview
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          </div>

          <a
            href={buildProductWhatsAppUrl([activeProduct.name])}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#F8F6F2] transition-all focus-ring sm:rounded-full ${
              isLight
                ? 'bg-[#BA0057] hover:bg-[#900043] shadow-[0_8px_24px_rgba(186,0,87,0.24)]'
                : 'bg-[#BA0057] hover:bg-[#900043] border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.4)]'
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span className="truncate">Chat on WhatsApp</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
