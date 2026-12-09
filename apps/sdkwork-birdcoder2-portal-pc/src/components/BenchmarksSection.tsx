import React, { useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import { ReasoningEffort } from '../data/codexData';
import { getBenchmarkScoresForEffort } from '../utils/codexState';

const EFFORT_LEVELS: ReasoningEffort[] = ['low', 'medium', 'high', 'xhigh'];

export function BenchmarksSection() {
  const { t, oemConfig } = usePreferences();
  const [effort, setEffort] = useState<ReasoningEffort>('high');
  const rows = getBenchmarkScoresForEffort(effort);
  const meta = t.benchmarks.efforts[effort];

  return (
    <section
      id="benchmarks"
      className="scroll-mt-16 py-16 sm:py-24 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Explanation + Effort Control */}
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
              {t.benchmarks.kicker}
            </p>
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              {t.benchmarks.headline}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4B6488] dark:text-[#93ACD3] mb-7">
              {t.benchmarks.description}
            </p>

            <div className="space-y-3">
              <span className="block text-xs font-medium text-[#4B6488] dark:text-[#93ACD3]">
                {t.benchmarks.effortLabel}
              </span>
              <div
                role="tablist"
                aria-label={t.benchmarks.tablistAria}
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EAF1FF] dark:bg-[#122241] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08]"
              >
                {EFFORT_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    role="tab"
                    aria-selected={effort === lvl}
                    onClick={() => setEffort(lvl)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      effort === lvl
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                    }`}
                  >
                    {t.benchmarks.efforts[lvl].label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-4 mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-[#0B1B36] dark:text-white">
                    {meta.label} {t.benchmarks.profileSuffix}
                  </span>
                  <span className="font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
                    {meta.avgTime}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
                  {meta.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Right Benchmark Bars — Flat Borderless Cards */}
          <div className="lg:col-span-7 space-y-4">
            {rows.map((row) => {
              const suiteCopy = t.benchmarks.suites[row.suite] ?? {
                suite: row.suite,
                description: row.description,
              };
              return (
                <div
                  key={row.suite}
                  className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="text-base font-semibold text-[#0B1B36] dark:text-white">
                      {suiteCopy.suite}
                    </h3>
                    <div className="flex items-baseline gap-2.5 tabular-nums">
                      <span className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
                        +{row.delta}
                        {row.unit} {t.benchmarks.vsBaseline}
                      </span>
                      <span className="text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                        {row.score}
                        {row.unit}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mb-4">
                    {suiteCopy.description}
                  </p>

                  {/* Progress Bar with Baseline Comparison Marker */}
                  <div className="space-y-2">
                    <div className="relative h-3 w-full rounded-full bg-[#DCE8FE] dark:bg-[#172C52] overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#2563EB] dark:bg-[#38BDF8] transition-all duration-300"
                        style={{ width: `${row.score}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 rounded-l-full bg-[#0B1B36]/20 dark:bg-[#060D1A]/35 transition-all duration-300"
                        style={{ width: `${row.baseline}%` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 w-0.5 bg-white/95 dark:bg-white shadow-xs transition-all duration-300"
                        style={{ left: `${row.baseline}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                      <span>
                        {t.benchmarks.priorBaseline}: {row.baseline}%
                      </span>
                      <span className="text-[#1D4ED8] dark:text-[#7DD3FC]">
                        {oemConfig.brandName} ({meta.label}): {row.score}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
