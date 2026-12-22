import React from 'react';
import Image from 'next/image';
import { ThemeMode } from '../data/barbershopData';

interface BrandLogoProps {
  size?: 'default' | 'lg';
  theme?: ThemeMode;
  className?: string;
  href?: string;
}

/** Brand identity: monogram + wordmark logo. */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'default',
  theme = 'dark',
  className = '',
  href = '#top',
}) => {
  const isLarge = size === 'lg';
  const isLight = theme === 'light';

  return (
    <a
      href={href}
      aria-label={href === '#top' ? "Akruti Salon & Academy — Back to top" : "Akruti Salon & Academy home"}
      className={`group inline-flex items-center shrink-0 select-none focus-ring ${className}`}
    >
      <Image
        src="/akruti-logo.png"
        alt="Akruti Salon & Academy"
        width={1921}
        height={819}
        priority={!isLarge}
        sizes={isLarge ? '184px' : '136px'}
        className={`h-auto transition-transform group-hover:scale-[1.03] ${isLarge ? 'w-[184px]' : 'w-[136px]'} ${isLight ? '' : 'invert hue-rotate-180'}`}
      />
    </a>
  );
};
