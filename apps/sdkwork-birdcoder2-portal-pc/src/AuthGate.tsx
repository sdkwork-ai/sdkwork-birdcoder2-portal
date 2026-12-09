import React, { useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { usePreferences, useRuntime } from '@sdkwork/birdcoder2-portal-pc-commons';
import { PLATFORM_UI_COPY, SurfaceKind } from '@sdkwork/birdcoder2-portal-pc-core';

interface AuthGateProps {
  requiredSurface: Exclude<SurfaceKind, 'app'>;
  onBackToApp: () => void;
  children: React.ReactNode;
}

export function AuthGate({ requiredSurface, onBackToApp, children }: AuthGateProps) {
  const { locale } = usePreferences();
  const { iamRuntime, iamSession } = useRuntime();
  const copy = PLATFORM_UI_COPY[locale];
  const [emailInput, setEmailInput] = useState('builder@birdcoder.dev');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const authorized =
    requiredSurface === 'console'
      ? iamSession.authenticated
      : iamRuntime.hasRole('staff-operator');

  if (authorized) {
    return <>{children}</>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setErrorMsg(copy.emailPlaceholder);
      return;
    }
    setErrorMsg(null);
    iamRuntime.signIn({
      email: cleaned,
      role: requiredSurface === 'admin' ? 'staff-operator' : 'tenant-owner',
      tenantId:
        requiredSurface === 'admin' ? 'org-cloudrouter-prod' : 'org-birdcoder-core',
    });
  };

  return (
    <div
      data-testid="auth-gate-screen"
      className="min-h-screen bg-[#F5F8FF] dark:bg-[#060D1A] text-[#0B1B36] dark:text-[#EFF6FF] flex items-center justify-center p-5"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B172E] ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-5">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#2563EB]/12 text-[#2563EB] dark:text-[#38BDF8]">
            {requiredSurface === 'admin' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <KeyRound className="w-5 h-5" />
            )}
          </span>
          <button
            type="button"
            data-testid="auth-gate-back"
            onClick={onBackToApp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
            <span>{copy.backToApp}</span>
          </button>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-[#0B1B36] dark:text-white mb-2">
          {requiredSurface === 'admin' ? copy.adminGateTitle : copy.consoleGateTitle}
        </h1>
        <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-6">
          {requiredSurface === 'admin' ? copy.adminGateDesc : copy.consoleGateDesc}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 mb-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#0B1B36] dark:text-[#CFE1FF]">
              {copy.emailLabel}
            </span>
            <input
              type="email"
              data-testid="auth-gate-email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder={copy.emailPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F9FF] dark:bg-[#091428] ring-1 ring-[#0B1B36]/[0.08] dark:ring-white/[0.1] text-sm text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </label>
          {errorMsg && (
            <p className="text-xs text-red-500">{errorMsg}</p>
          )}
          <button
            type="submit"
            data-testid="auth-gate-submit"
            className="w-full py-2.5 rounded-full text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
          >
            {copy.signInSubmit}
          </button>
        </form>

        <div className="pt-4 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.08] space-y-2">
          {requiredSurface === 'console' && (
            <button
              type="button"
              data-testid="auth-gate-demo-owner"
              onClick={() =>
                iamRuntime.signIn({
                  email: 'owner@birdcoder.dev',
                  displayName: 'Alex Chen',
                  role: 'tenant-owner',
                  tenantId: 'org-birdcoder-core',
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-full text-xs font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              <span>{copy.demoCustomerLogin}</span>
            </button>
          )}

          <button
            type="button"
            data-testid="auth-gate-demo-operator"
            onClick={() =>
              iamRuntime.signIn({
                email: 'ops@birdcoder.dev',
                displayName: 'Staff Operator',
                role: 'staff-operator',
                tenantId: 'org-cloudrouter-prod',
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-full text-xs font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#122241] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
            <span>{copy.demoOperatorLogin}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
