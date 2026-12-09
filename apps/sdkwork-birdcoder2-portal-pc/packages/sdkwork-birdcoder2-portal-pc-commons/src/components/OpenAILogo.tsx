import React, { useId } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import { OemLogoVariant, sanitizeCustomLogoUrl } from '@sdkwork/birdcoder2-portal-pc-core';

interface BrandLogoProps {
  className?: string;
  variant?: OemLogoVariant;
  customUrl?: string;
  alt?: string;
}

export function BrandLogoSvg({
  variant = 'bird',
  className = 'w-6 h-6',
}: {
  variant?: Exclude<OemLogoVariant, 'custom'> | OemLogoVariant;
  className?: string;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  switch (variant) {
    case 'prism':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 3 21 18.5H3L12 3Z" />
          <path d="M12 3v15.5M7.5 11l4.5 7.5 4.5-7.5" />
        </svg>
      );
    case 'cube':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="m12 2.5 8 4.5v10l-8 4.5-8-4.5V7l8-4.5Z" />
          <path d="m4 7 8 4.5L20 7M12 11.5v10" />
        </svg>
      );
    case 'terminal':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="3" y="4" width="18" height="16" rx="4" />
          <path d="m8 9.5 3 2.5-3 2.5" />
          <path d="M13 14.5h3.5" />
        </svg>
      );
    case 'spark':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 2.8 14.4 9.6 21.2 12l-6.8 2.4L12 21.2l-2.4-6.8L2.8 12l6.8-2.4L12 2.8Z" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'bird':
    default: {
      const bgId = `bc-bg-${uid}`;
      const wingId = `bc-wing-${uid}`;
      const winId = `bc-win-${uid}`;
      const shadowId = `bc-shadow-${uid}`;
      return (
        <svg
          viewBox="0 0 128 128"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <defs>
            <linearGradient id={bgId} x1="12" y1="8" x2="116" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00B4FF" />
              <stop offset="52%" stopColor="#1766FF" />
              <stop offset="100%" stopColor="#2236FA" />
            </linearGradient>
            <linearGradient id={wingId} x1="22" y1="54" x2="72" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5CE3FF" />
              <stop offset="100%" stopColor="#18B4FF" />
            </linearGradient>
            <linearGradient id={winId} x1="56" y1="62" x2="112" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2358" />
              <stop offset="100%" stopColor="#06163C" />
            </linearGradient>
            <filter id={shadowId} x="-12%" y="-12%" width="124%" height="128%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#041030" floodOpacity="0.34" />
            </filter>
          </defs>

          {/* Rounded squircle background */}
          <rect x="2" y="2" width="124" height="124" rx="28" fill={`url(#${bgId})`} />
          <rect
            x="3"
            y="3"
            width="122"
            height="122"
            rx="27"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="2"
          />

          {/* Dark code editor window */}
          <rect
            x="52"
            y="61"
            width="60"
            height="47"
            rx="9"
            fill={`url(#${winId})`}
            stroke="#7DD3FC"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          <circle cx="91.5" cy="69" r="2.3" fill="#FF5F56" />
          <circle cx="98.5" cy="69" r="2.3" fill="#FFBD2E" />
          <circle cx="105.5" cy="69" r="2.3" fill="#27C93F" />

          {/* Syntax-highlighted code lines */}
          <rect x="64" y="76.5" width="19" height="3.8" rx="1.9" fill="#22D3EE" />
          <rect x="85.5" y="76.5" width="17.5" height="3.8" rx="1.9" fill="#3B5B99" fillOpacity="0.7" />
          <rect x="70" y="83" width="24" height="3.8" rx="1.9" fill="#34D399" />
          <rect x="74" y="89.5" width="13" height="3.8" rx="1.9" fill="#8B5CF6" />
          <rect x="89.5" y="89.5" width="13.5" height="3.8" rx="1.9" fill="#3B5B99" fillOpacity="0.65" />
          <rect x="68" y="96" width="23" height="3.8" rx="1.9" fill="#4B6CA8" fillOpacity="0.85" />
          <rect x="74" y="102" width="13" height="3.2" rx="1.6" fill="#38BDF8" />

          {/* Bird body, wing feathers, tail & beak */}
          <g filter={`url(#${shadowId})`}>
            {/* Cyan forked tail feathers */}
            <path
              d="M53 75 C42 78, 28 83, 18 88 C28 89, 39 87, 49 84 C39 90, 29 97, 22 103 C34 100, 46 93, 56 83 Z"
              fill={`url(#${wingId})`}
            />

            {/* Cyan secondary wing feathers */}
            <path
              d="M27 37 C34 52, 46 63, 62 68 C50 69, 35 64, 22 51 C28 65, 42 73, 59 75 C44 77, 30 71, 20 57 C23 49, 25 43, 27 37 Z"
              fill={`url(#${wingId})`}
            />

            {/* Golden-amber beak */}
            <path d="M94.5 39.5 L108.5 43.2 L95.5 48.2 Z" fill="#FBBF24" />
            <path d="M95 44 L108.5 43.2 L95.5 48.2 Z" fill="#F59E0B" />

            {/* White flying bird */}
            <path
              d="M32 22 C43 38, 56 47, 68 50 C71 39, 79 31, 88.5 31 C95.5 31, 99.5 36.5, 98.5 43.5 C97.5 50.5, 93 58, 86.5 64.5 C76 74.5, 61 78.5, 44 78 C53 73, 59 69, 62 65 C43 60, 29 45, 32 22 Z"
              fill="#FFFFFF"
            />

            {/* Dark eye */}
            <circle cx="88.5" cy="40.5" r="4.2" fill="#0F2147" />
            <circle cx="89.7" cy="39.3" r="1.2" fill="#FFFFFF" fillOpacity="0.9" />
          </g>

          {/* Crisp white </> brackets */}
          <path
            d="M42.5 89.5 L34.5 96 L42.5 102.5"
            stroke="#FFFFFF"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M55 87 L48.5 105" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" />
          <path
            d="M61 89.5 L69 96 L61 102.5"
            stroke="#FFFFFF"
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
  }
}

export function BirdcoderMark({ className = 'w-6 h-6', variant, customUrl, alt }: BrandLogoProps) {
  const { oemConfig } = usePreferences();
  const activeVariant = variant ?? oemConfig.logoVariant;
  const activeUrl = sanitizeCustomLogoUrl(customUrl ?? oemConfig.customLogoUrl);

  if (activeVariant === 'custom' && activeUrl) {
    return (
      <img
        src={activeUrl}
        alt={alt ?? oemConfig.brandName}
        className={`${className} object-contain rounded-md shrink-0`}
      />
    );
  }

  return <BrandLogoSvg variant={activeVariant} className={className} />;
}

export function BirdcoderIcon({ className = 'w-5 h-5', variant, customUrl, alt }: BrandLogoProps) {
  const { oemConfig } = usePreferences();
  const activeVariant = variant ?? oemConfig.logoVariant;
  const activeUrl = sanitizeCustomLogoUrl(customUrl ?? oemConfig.customLogoUrl);

  if (activeVariant === 'custom' && activeUrl) {
    return (
      <img
        src={activeUrl}
        alt={alt ?? oemConfig.brandName}
        className={`${className} object-contain rounded-md shrink-0`}
      />
    );
  }

  return <BrandLogoSvg variant={activeVariant} className={className} />;
}
