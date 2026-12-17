import React from 'react';

interface CyberkavachLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom architectural faceted shield emblem for CyberKavach ("Kavach" = Armor/Shield).
 * Uses Deep Dark Blue + Saffron keystone fills for razor-sharp rendering in Light and Dark modes.
 */
export const CyberkavachLogo: React.FC<CyberkavachLogoProps> = ({
  size = 26,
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
      {/* Outer beveled octagonal armor shield in Dark Blue */}
      <path
        d="M16 2L27.2 6.2L28.8 16.4C28.8 22.7 23.4 27.6 16 30C8.6 27.6 3.2 22.7 3.2 16.4L4.8 6.2L16 2Z"
        className="fill-[#0F294A] dark:fill-[#1D4ED8]"
      />

      {/* Right metallic depth facet */}
      <path
        d="M16 2L27.2 6.2L28.8 16.4C28.8 22.7 23.4 27.6 16 30V2Z"
        className="fill-[#071526]/35 dark:fill-[#071526]/35"
      />

      {/* Upper crown bevel highlight */}
      <path
        d="M16 2L27.2 6.2L21.5 10.6H10.5L4.8 6.2L16 2Z"
        className="fill-white/20 dark:fill-white/25"
      />

      {/* Inner recessed navy core aperture */}
      <path
        d="M10.4 10.8H21.6L19.4 20.8L16 23.2L12.6 20.8L10.4 10.8Z"
        className="fill-[#091526] dark:fill-[#091526]"
      />

      {/* Inner precision guardian keystone accent in Saffron */}
      <path
        d="M13.2 13.4H18.8L17.6 18.8L16 20L14.4 18.8L13.2 13.4Z"
        className="fill-[#EA580C] dark:fill-[#F97316]"
      />
    </svg>
  );
};
