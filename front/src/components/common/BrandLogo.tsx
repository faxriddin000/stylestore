import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  className?: string;
  variant?: 'navbar' | 'footer' | 'hero';
  inverted?: boolean; // if true, uses #D2CF9A / #9A7E3B for dark olive backgrounds
}

export const BrandEmblemSvg: React.FC<{ size?: number; primaryColor?: string; secondaryColor?: string }> = ({
  size = 38,
  primaryColor = '#28301C',
  secondaryColor = '#9A7E3B',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0 transition-transform duration-500 group-hover:scale-105"
    >
      {/* Outer Luxury Octagon / Diamond Shield Frame */}
      <polygon
        points="50,4 96,50 50,96 4,50"
        stroke={primaryColor}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner Fine Accent Ring */}
      <circle
        cx="50"
        cy="50"
        r="40"
        stroke={secondaryColor}
        strokeWidth="1.2"
        strokeDasharray="4 2.5"
        fill="none"
      />

      {/* Haute Couture Architectural "S" Monogram */}
      <path
        d="M62 33 C62 26 56 22 50 22 C42 22 36 27 36 34 C36 43 45 46 51 49 C59 52 64 57 64 65 C64 74 57 78 49 78 C41 78 35 73 35 64"
        stroke={primaryColor}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Tailoring & Hanger Crest Geometry Elements */}
      <line x1="50" y1="12" x2="50" y2="20" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="50" y1="80" x2="50" y2="88" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="50,47 53,50 50,53 47,50" fill={secondaryColor} />
      <circle cx="50" cy="50" r="1.5" fill={primaryColor} />
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'navbar',
  inverted = false,
}) => {
  const primaryColor = inverted ? '#D2CF9A' : '#28301C';
  const secondaryColor = '#9A7E3B';
  const titleColor = inverted ? 'text-[#D2CF9A]' : 'text-[#28301C]';
  const subtitleColor = 'text-[#9A7E3B]';
  const hoverTitleColor = 'group-hover:text-[#9A7E3B]';

  const emblemSize = variant === 'footer' ? 42 : variant === 'hero' ? 56 : 32;

  return (
    <Link to="/" className={`inline-flex items-center space-x-2 sm:space-x-3 group select-none whitespace-nowrap ${className}`}>
      <BrandEmblemSvg size={emblemSize} primaryColor={primaryColor} secondaryColor={secondaryColor} />
      <div className="flex flex-col items-start leading-none">
        <span
          className={`font-serif text-base sm:text-2xl font-semibold tracking-[0.14em] sm:tracking-[0.22em] ${titleColor} transition-colors duration-300 ${hoverTitleColor}`}
        >
          STYLESTORE
        </span>
        <span
          className={`text-[7px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.32em] font-nav font-semibold mt-0.5 sm:mt-1 ${subtitleColor} transition-colors duration-300`}
        >
          Haute Couture • Atelier
        </span>
      </div>
    </Link>
  );
};
