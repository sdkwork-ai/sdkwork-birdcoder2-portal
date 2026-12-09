import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  GitPullRequest,
  Layers,
  Puzzle,
  ShieldCheck,
} from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { SandboxProfile } from '../data/codexData';
import { ECOSYSTEM_TRANSLATIONS } from '../i18n/ecosystemTranslations';

export function CapabilitiesSection() {
  const { locale, t, formatBrandText, localizeBrandData } = usePreferences();
  const eco = localizeBrandData(ECOSYSTEM_TRANSLATIONS[locale]);
  const [prFixApplied, setPrFixApplied] = useState(false);
  const [activeAgentIdx, setActiveAgentIdx] = useState(0);
  const [copiedExec, setCopiedExec] = useState(false);
  const [sandboxProfile, setSandboxProfile] = useState<SandboxProfile>('workspace_write');
  const [automationId, setAutomationId] = useState<'triage' | 'deps' | 'release'>('triage');

  const activeProfile = t.capabilities.sandbox.profiles[sandboxProfile];
  const activeAutomation =
    eco.automationPresets.find((p) => p.id === automationId) ?? eco.automationPresets[0];
  const execCommand = `${formatBrandText('birdcoder exec')} ${activeAutomation.scheduleFlag} --json ${activeAutomation.prompt}`;

  const handleCopyExec = async () => {
    try {
      await navigator.clipboard.writeText(execCommand);
    } catch {
      // Clipboard API fallback
    }
    setCopiedExec(true);
    window.setTimeout(() => setCopiedExec(false), 1600);
  };

  return (
    <section
      id="capabilities"
      className="scroll-mt-16 py-16 sm:py-24 bg-white dark:bg-[#060D1A] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="max-w-2xl mb-12 sm:mb-16">
          <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
            {t.capabilities.kicker}
          </p>
          <h2
            className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {t.capabilities.headline}
          </h2>
        </div>

        {/* Asymmetric Flat Borderless Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card 1: Automated PR Code Reviews (Interactive) */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <GitPullRequest className="w-4 h-4" />
                <span>{t.capabilities.review.eyebrow}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
                {t.capabilities.review.headline}
              </h3>
              <p className="text-sm leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-6">
                {t.capabilities.review.bodyBefore}{' '}
                <code className="font-mono text-xs bg-[#E4EEFE] dark:bg-[#142647] text-[#1D4ED8] dark:text-[#7DD3FC] px-1.5 py-0.5 rounded-md">
                  {formatBrandText('@birdcoder review')}
                </code>{' '}
                {t.capabilities.review.bodyAfter}
              </p>
            </div>

            {/* Interactive PR Comment Box (Flat Borderless) */}
            <div className="rounded-xl bg-white dark:bg-[#081224] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08] overflow-hidden">
              <div className="px-4 py-2.5 bg-[#E6EFFD] dark:bg-[#122343] flex items-center justify-between gap-3 text-xs font-mono text-[#1E3A8A] dark:text-[#93ACD3]">
                <span className="min-w-0 truncate">PR #918 · src/billing/taxCalculator.py</span>
                <span className="shrink-0 whitespace-nowrap">{t.capabilities.review.prLine}</span>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs sm:text-[13px] text-[#0B1B36] dark:text-[#E2ECFF] leading-relaxed">
                  <strong>{t.capabilities.review.commentPrefix}</strong>{' '}
                  {t.capabilities.review.comment1}{' '}
                  <code className="font-mono">Decimal(amount_float)</code>{' '}
                  {t.capabilities.review.comment2}{' '}
                  <code className="font-mono">tax_rate</code>{' '}
                  {t.capabilities.review.comment3}{' '}
                  <code className="font-mono">0.0825</code>
                  {t.capabilities.review.comment4}
                </p>

                <div className="rounded-lg bg-[#F4F8FF] dark:bg-[#0E1C36] p-3 font-mono text-[11.5px] overflow-x-auto">
                  {!prFixApplied ? (
                    <>
                      <div className="text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-500/15 px-2 py-0.5 rounded-sm">
                        - total = Decimal(subtotal_cents / 100) * (1 + rate)
                      </div>
                      <div className="text-[#1E3A8A] bg-[#DBEAFE] dark:text-[#BAE6FD] dark:bg-[#0EA5E9]/15 px-2 py-0.5 rounded-sm mt-1">
                        + total = (Decimal(subtotal_cents) / Decimal(100)) * (Decimal(1) + rate)
                      </div>
                    </>
                  ) : (
                    <div className="text-[#1E3A8A] bg-[#DBEAFE] dark:text-[#BAE6FD] dark:bg-[#0EA5E9]/15 px-2 py-1 rounded-sm flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                      <span>{t.capabilities.review.resolvedLine}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-[#4B6488] dark:text-[#93ACD3]">
                    {prFixApplied
                      ? t.capabilities.review.statusResolved
                      : t.capabilities.review.statusPending}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrFixApplied((prev) => !prev)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {prFixApplied
                      ? t.capabilities.review.resetBtn
                      : t.capabilities.review.applyBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Multi-Agent Parallelism */}
          <div className="lg:col-span-5 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <Layers className="w-4 h-4" />
                <span>{t.capabilities.multiAgent.eyebrow}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
                {t.capabilities.multiAgent.headline}
              </h3>
              <p className="text-sm leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-6">
                {t.capabilities.multiAgent.body}
              </p>
            </div>

            <div className="space-y-2.5">
              {t.capabilities.multiAgent.agents.map((agent, idx) => {
                const selected = idx === activeAgentIdx;
                return (
                  <button
                    key={agent.label}
                    type="button"
                    onClick={() => setActiveAgentIdx(idx)}
                    aria-pressed={selected}
                    className={`w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-[#132445] hover:bg-[#E6EFFD] dark:hover:bg-[#193059]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-mono ${
                          selected ? 'text-white/85' : 'text-[#4B6488] dark:text-[#93ACD3]'
                        }`}
                      >
                        {agent.label}
                      </p>
                      <p
                        className={`text-sm font-medium truncate ${
                          selected ? 'text-white' : 'text-[#0B1B36] dark:text-white'
                        }`}
                      >
                        {agent.detail}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        selected ? 'text-white' : 'text-[#2563EB] dark:text-[#38BDF8]'
                      }`}
                    >
                      {agent.state}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 3: Skills & MCP */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <Puzzle className="w-4 h-4" />
                <span>{t.capabilities.skills.eyebrow}</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
                {t.capabilities.skills.headline}
              </h3>
              <p className="text-sm leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-5">
                {t.capabilities.skills.bodyBefore}{' '}
                <code className="font-mono text-xs bg-[#E4EEFE] dark:bg-[#132445] text-[#1D4ED8] dark:text-[#7DD3FC] px-1.5 py-0.5 rounded-md">
                  SKILL.md
                </code>{' '}
                {t.capabilities.skills.bodyAfter}
              </p>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#091529] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06] text-xs overflow-hidden">
              {t.capabilities.skills.items.map((item) => (
                <div
                  key={item.name}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <code className="font-mono font-medium text-[#0B1B36] dark:text-white">
                    {item.name}
                  </code>
                  <span className="text-[#4B6488] dark:text-[#93ACD3] text-right">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Automations & CI */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <Clock className="w-4 h-4" />
                <span>{t.capabilities.automation.eyebrow}</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
                {t.capabilities.automation.headline}
              </h3>
              <p className="text-sm leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-4">
                {t.capabilities.automation.bodyBefore}{' '}
                <code className="font-mono text-xs bg-[#E4EEFE] dark:bg-[#132445] text-[#1D4ED8] dark:text-[#7DD3FC] px-1.5 py-0.5 rounded-md">
                  {formatBrandText('birdcoder exec')}
                </code>{' '}
                {t.capabilities.automation.bodyAfter}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1 p-1 bg-[#E4EEFE] dark:bg-[#132445] rounded-xl">
                {eco.automationPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAutomationId(preset.id)}
                    aria-pressed={automationId === preset.id}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                      automationId === preset.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-[#071226] text-[#E2ECFF] ring-1 ring-white/[0.08] p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto relative group">
                <div className="flex items-center justify-between gap-2">
                  <span>$ {formatBrandText('birdcoder exec')} {activeAutomation.scheduleFlag} --json \</span>
                  <button
                    type="button"
                    onClick={handleCopyExec}
                    aria-label={t.common.copy}
                    className="inline-flex items-center gap-1 text-[10.5px] font-sans text-[#93ACD3] hover:text-white shrink-0 cursor-pointer transition-colors"
                  >
                    {copiedExec ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span className="text-[#38BDF8]">{t.common.copied}</span>
                      </>
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="pl-3 text-[#7DD3FC]">{activeAutomation.prompt}</div>
              </div>
            </div>
          </div>

          {/* Card 5: Interactive Sandboxed Security */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F3F7FF] dark:bg-[#0D192E] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-8 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
                <ShieldCheck className="w-4 h-4" />
                <span>{t.capabilities.sandbox.eyebrow}</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-3">
                {t.capabilities.sandbox.headline}
              </h3>

              <div className="flex items-center gap-1 p-1 bg-[#E4EEFE] dark:bg-[#132445] rounded-xl mb-4">
                {(['read_only', 'workspace_write', 'cloud_isolated'] as SandboxProfile[]).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSandboxProfile(key)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        sandboxProfile === key
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                      }`}
                    >
                      {t.capabilities.sandbox.tabs[key]}
                    </button>
                  )
                )}
              </div>

              <p className="text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3] mb-4">
                {activeProfile.description}
              </p>
            </div>

            <dl className="rounded-xl bg-white dark:bg-[#091529] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06] text-xs overflow-hidden">
              <div className="flex justify-between gap-2 px-3.5 py-2.5">
                <dt className="text-[#4B6488] dark:text-[#93ACD3]">
                  {t.capabilities.sandbox.fsLabel}
                </dt>
                <dd className="font-medium text-[#0B1B36] dark:text-white text-right">
                  {activeProfile.fsAccess}
                </dd>
              </div>
              <div className="flex justify-between gap-2 px-3.5 py-2.5">
                <dt className="text-[#4B6488] dark:text-[#93ACD3]">
                  {t.capabilities.sandbox.netLabel}
                </dt>
                <dd className="font-medium text-[#0B1B36] dark:text-white text-right">
                  {activeProfile.network}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
