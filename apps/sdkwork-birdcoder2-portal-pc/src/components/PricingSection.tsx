import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { DownloadPlatformTab, mapOsToModalTab } from './DownloadModal';

interface PricingSectionProps {
  onOpenDownload: (tab?: DownloadPlatformTab) => void;
}

export function PricingSection({ onOpenDownload }: PricingSectionProps) {
  const { t, detectedPlatform } = usePreferences();
  const [billingMode, setBillingMode] = useState<'workspace' | 'api'>('workspace');
  const plans = billingMode === 'workspace' ? t.pricing.workspacePlans : t.pricing.apiPlans;
  const detectedTab = mapOsToModalTab(detectedPlatform.os);

  return (
    <section
      id="pricing"
      className="scroll-mt-16 py-16 sm:py-24 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
              {t.pricing.kicker}
            </p>
            <h2
              className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.pricing.headline}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={t.pricing.tablistAria}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAF1FF] dark:bg-[#122241] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingMode === 'workspace'}
              onClick={() => setBillingMode('workspace')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                billingMode === 'workspace'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
              }`}
            >
              {t.pricing.workspaceTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billingMode === 'api'}
              onClick={() => setBillingMode('api')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                billingMode === 'api'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
              }`}
            >
              {t.pricing.apiTab}
            </button>
          </div>
        </div>

        <div
          className={`grid gap-6 ${
            plans.length === 4
              ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
              : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {plans.map((plan, idx) => {
            const targetTab: DownloadPlatformTab =
              billingMode === 'workspace'
                ? idx === plans.length - 1
                  ? 'enterprise'
                  : detectedTab
                : idx === plans.length - 1
                ? 'enterprise'
                : 'cli';

            return (
              <div
                key={plan.name}
                className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-150 ${
                  plan.badge
                    ? 'bg-[#E2ECFE] dark:bg-[#13294F] ring-1 ring-[#2563EB]/45 dark:ring-[#38BDF8]/45 shadow-[0_18px_48px_-20px_rgba(37,99,235,0.28)] dark:shadow-[0_22px_54px_-18px_rgba(56,189,248,0.16)]'
                    : 'bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]'
                }`}
              >
                {plan.badge && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#2563EB]"
                  />
                )}
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h3 className="text-lg font-semibold text-[#0B1B36] dark:text-white">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8] whitespace-nowrap shrink-0">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-3 tabular-nums">
                    <span className="text-3xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                      {plan.cadence}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-5">
                    {plan.summary}
                  </p>

                  <ul className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07] mb-7">
                    {plan.includes.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] py-2.5"
                      >
                        <Check className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDownload(targetTab)}
                  className={`w-full py-2.5 px-4 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    plan.badge
                      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                      : 'bg-white hover:bg-[#DCE8FE] text-[#0B1B36] dark:bg-[#162B52] dark:hover:bg-[#1D386A] dark:text-white'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
