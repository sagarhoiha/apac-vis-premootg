import React from 'react';
import { SiteHeaderConfig } from '../types';
import { DEFAULT_SITE_HEADER_CONFIG } from '../services/platformConfig';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  orientation?: 'horizontal' | 'vertical';
  showBadgeOnly?: boolean;
  config?: SiteHeaderConfig;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showSubtitle = false,
  orientation = 'horizontal',
  showBadgeOnly = false,
  config = DEFAULT_SITE_HEADER_CONFIG,
}) => {
  const badgeDimensions = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const titleSizes = {
    sm: 'text-sm font-bold tracking-tight',
    md: 'text-base sm:text-lg font-bold tracking-tight',
    lg: 'text-xl sm:text-2xl font-bold tracking-tight',
    xl: 'text-2xl sm:text-3xl font-bold tracking-tight',
  };

  const logoSrc = config.logoUrl || '/apac-vis-premoot-logo.svg';

  if (showBadgeOnly) {
    return (
      <div className={`relative ${badgeDimensions[size]} ${className} shrink-0`}>
        <img
          src={logoSrc}
          alt={`${config.competitionName} Official Emblem`}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex ${
        orientation === 'vertical' ? 'flex-col items-center text-center' : 'items-center'
      } gap-3 ${className}`}
    >
      <div
        className={`relative ${badgeDimensions[size]} shrink-0 rounded-full bg-white p-0.5 border border-neutral-300 overflow-hidden`}
      >
        <img
          src={logoSrc}
          alt={`${config.competitionName} Logo`}
          className="w-full h-full object-contain"
        />
      </div>

      <div className="flex flex-col min-w-0">
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <span className={`${titleSizes[size]} text-neutral-950 font-serif`}>
            {config.competitionName}
          </span>
          {config.editionTag && (
            <span className="text-xs font-mono font-medium text-neutral-600">
              {config.editionTag}
            </span>
          )}
        </div>
        {showSubtitle && config.tagline && (
          <div className="text-[11px] text-neutral-600 font-sans truncate">
            {config.tagline}
          </div>
        )}
      </div>
    </div>
  );
};
