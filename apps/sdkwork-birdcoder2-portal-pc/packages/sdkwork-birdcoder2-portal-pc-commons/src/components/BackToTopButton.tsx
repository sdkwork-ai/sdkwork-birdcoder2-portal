import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { ECOSYSTEM_TRANSLATIONS } from '../i18n/ecosystemTranslations';
import { shouldShowBackToTop } from '@sdkwork/birdcoder2-portal-pc-core';

interface BackToTopButtonProps {
  heroSelector?: string;
  scrollContainerSelector?: string;
}

export function BackToTopButton({
  heroSelector = '#overview',
  scrollContainerSelector = '#app-scroll-container',
}: BackToTopButtonProps) {
  const { locale, localizeBrandData } = usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const scrollEl = document.querySelector<HTMLElement>(scrollContainerSelector);
    const updateVisibility = () => {
      const heroEl = document.querySelector(heroSelector);
      const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : null;
      const scrollTop = scrollEl ? scrollEl.scrollTop : window.scrollY;
      setVisible(shouldShowBackToTop(heroBottom, scrollTop));
    };

    updateVisibility();
    const scrollTarget: EventTarget = scrollEl ?? window;
    scrollTarget.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      scrollTarget.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [heroSelector, scrollContainerSelector]);

  const handleScrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const scrollEl = document.querySelector<HTMLElement>(scrollContainerSelector);
    const target = scrollEl ?? window;
    target.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label={eco.backToTop.ariaLabel}
      title={eco.backToTop.label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-testid="back-to-top"
      className={`fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-30 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#060D1A] ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}
