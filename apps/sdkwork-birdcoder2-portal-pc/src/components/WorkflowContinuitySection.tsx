import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCw } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { WORKFLOW_SCENARIOS } from '../data/codexData';
import { advanceWorkflowStep } from '../utils/codexState';

export function WorkflowContinuitySection() {
  const { t, formatBrandText } = usePreferences();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const scenarioData = WORKFLOW_SCENARIOS[scenarioIndex] ?? WORKFLOW_SCENARIOS[0];
  const scenarioCopy = t.continuity.scenarios[scenarioIndex] ?? t.continuity.scenarios[0];
  const activeStepData = scenarioData.steps[activeStepIndex] ?? scenarioData.steps[0];
  const activeStepCopy = scenarioCopy.steps[activeStepIndex] ?? scenarioCopy.steps[0];

  const handleSelectScenario = (idx: number) => {
    setScenarioIndex(idx);
    setActiveStepIndex(0);
  };

  const handleAdvance = () => {
    setActiveStepIndex((prev) => advanceWorkflowStep(prev, scenarioCopy.steps.length));
  };

  const stepOfText = t.continuity.stepOf
    .replace('{current}', String(activeStepIndex + 1))
    .replace('{total}', String(scenarioCopy.steps.length));

  return (
    <section
      id="continuity"
      className="scroll-mt-16 py-16 sm:py-24 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="flex flex-col gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
              {t.continuity.kicker}
            </p>
            <h2
              className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.continuity.headline}
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#E4EEFE] dark:bg-[#122241] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] self-start">
            {t.continuity.scenarios.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectScenario(idx)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  scenarioIndex === idx
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Step Interactive Timeline */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-5 sm:p-8">
          <div className="mb-4 h-1 w-full rounded-full bg-[#E4EEFE] dark:bg-[#142647] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563EB] dark:bg-[#38BDF8] transition-all duration-300"
              style={{
                width: `${((activeStepIndex + 1) / Math.max(1, scenarioCopy.steps.length)) * 100}%`,
              }}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {scenarioCopy.steps.map((step, idx) => {
              const isSelected = idx === activeStepIndex;
              const isCompleted = idx < activeStepIndex;
              return (
                <button
                  key={step.stage}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`text-left p-4 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#2563EB] text-white shadow-[0_12px_28px_-14px_rgba(37,99,235,0.6)]'
                      : 'bg-[#F3F7FF] hover:bg-[#E6EFFD] dark:bg-[#142647] dark:hover:bg-[#1A315B] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        isSelected ? 'text-[#BAE6FD]' : 'text-[#4B6488] dark:text-[#93ACD3]'
                      }`}
                    >
                      0{idx + 1} · {step.surface}
                    </span>
                    {isCompleted || isSelected ? (
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          isSelected ? 'text-white' : 'text-[#2563EB] dark:text-[#38BDF8]'
                        }`}
                      />
                    ) : null}
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      isSelected ? 'text-white' : 'text-[#0B1B36] dark:text-white'
                    }`}
                  >
                    {step.stage}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail Terminal */}
          <div className="rounded-xl bg-[#071226] text-[#EFF6FF] ring-1 ring-white/[0.08] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0D1E3D]">
              <div className="flex items-center gap-3 text-xs font-mono text-[#B6CAEB]">
                <span>{scenarioCopy.repo}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStepCopy.surface}</span>
              </div>
              <span className="text-xs font-medium text-[#38BDF8]">
                {activeStepCopy.statusLabel}
              </span>
            </div>

            <div className="py-5 space-y-3 font-mono text-xs sm:text-[13px]">
              <div className="text-white">{formatBrandText(activeStepData.command)}</div>
              <div className="text-[#93ACD3] leading-relaxed">{activeStepCopy.output}</div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-[#93ACD3] tabular-nums">{stepOfText}</span>
              <button
                type="button"
                onClick={handleAdvance}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
              >
                {activeStepIndex === scenarioCopy.steps.length - 1 ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5" />
                    {t.continuity.replay}
                  </>
                ) : (
                  <>
                    {t.continuity.nextStep}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
