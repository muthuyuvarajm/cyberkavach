import React from 'react';

interface CyberkavachLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom architectural faceted shield emblem for CYBERKAVACH ("Kavach" = Armor/Shield).
 * Uses Obsidian Slate facets + Luminous Cyber Teal keystone fills for crisp rendering across Light, Dark, and High-Contrast modes.
 */
export const CyberkavachLogo: React.FC<CyberkavachLogoProps> = ({
  size = 28,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Outer beveled octagonal armor shield */}
      <path
        d="M16 2L27.2 6.2L28.8 16.4C28.8 22.7 23.4 27.6 16 30C8.6 27.6 3.2 22.7 3.2 16.4L4.8 6.2L16 2Z"
        className="fill-[#0F172A] dark:fill-[#101827] stroke-[#0F172A]/15 dark:stroke-[#2DD4BF]/50"
        strokeWidth="0.9"
      />

      {/* Right metallic depth facet */}
      <path
        d="M16 2L27.2 6.2L28.8 16.4C28.8 22.7 23.4 27.6 16 30V2Z"
        className="fill-[#070B12]/50 dark:fill-[#070B12]/65"
      />

      {/* Upper crown bevel highlight */}
      <path
        d="M16 2L27.2 6.2L21.5 10.6H10.5L4.8 6.2L16 2Z"
        className="fill-white/15 dark:fill-[#2DD4BF]/15"
      />

      {/* Inner recessed core aperture */}
      <path
        d="M10.4 10.8H21.6L19.4 20.8L16 23.2L12.6 20.8L10.4 10.8Z"
        className="fill-[#070B12] dark:fill-[#05080E]"
      />

      {/* Inner precision guardian keystone accent in Cyber Teal */}
      <path
        d="M13.2 13.4H18.8L17.6 18.8L16 20L14.4 18.8L13.2 13.4Z"
        className="fill-[#0F766E] dark:fill-[#2DD4BF]"
      />
    </svg>
  );
};
