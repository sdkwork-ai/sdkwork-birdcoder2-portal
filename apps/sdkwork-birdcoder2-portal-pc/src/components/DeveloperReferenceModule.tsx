import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Code2, Copy, Play, Terminal } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import {
  API_REFERENCE_ENDPOINTS,
  InvocationLanguage,
  MARKETPLACE_UI,
  SDK_REFERENCE_PACKAGES,
} from '../data/marketplaceData';
import {
  buildApiEndpointSnippet,
  MarketplaceInvocationResult,
  simulateApiEndpointCall,
  simulateSdkMethodCall,
} from '../utils/marketplaceEngine';
import type { PageId } from '../utils/pageRoutes';

interface DeveloperReferenceModuleProps {
  mode: 'api' | 'sdk';
  focusEndpointId?: string;
  focusSdkPackageId?: string;
  focusSdkMethodId?: string;
  focusNonce?: number;
  onNavigatePage: (page: PageId) => void;
}

const API_SNIPPET_LANGS: { id: InvocationLanguage; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'go', label: 'Go' },
];

export function DeveloperReferenceModule({
  mode,
  focusEndpointId,
  focusSdkPackageId,
  focusSdkMethodId,
  focusNonce,
  onNavigatePage,
}: DeveloperReferenceModuleProps) {
  const { locale, oemConfig, localizeBrandData, formatBrandText } = usePreferences();
  const ui = localizeBrandData(MARKETPLACE_UI[locale]);

  // API Reference State
  const [selectedEndpointId, setSelectedEndpointId] = useState(API_REFERENCE_ENDPOINTS[0].id);
  const [apiLang, setApiLang] = useState<InvocationLanguage>('curl');
  const [apiParams, setApiParams] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of API_REFERENCE_ENDPOINTS[0].params) {
      initial[p.name] = p.defaultValue;
    }
    return initial;
  });
  const [apiResult, setApiResult] = useState<MarketplaceInvocationResult>(() =>
    simulateApiEndpointCall(
      API_REFERENCE_ENDPOINTS[0],
      {
        repo: API_REFERENCE_ENDPOINTS[0].params[0].defaultValue,
        prompt: API_REFERENCE_ENDPOINTS[0].params[1]?.defaultValue ?? '',
      },
      locale,
    ),
  );

  // SDK Reference State
  const [selectedSdkId, setSelectedSdkId] = useState(SDK_REFERENCE_PACKAGES[0].id);
  const [selectedMethodId, setSelectedMethodId] = useState(SDK_REFERENCE_PACKAGES[0].methods[0].id);
  const [sdkRepo, setSdkRepo] = useState(SDK_REFERENCE_PACKAGES[0].methods[0].defaultRepo);
  const [sdkInput, setSdkInput] = useState(SDK_REFERENCE_PACKAGES[0].methods[0].defaultInput);
  const [sdkResult, setSdkResult] = useState<MarketplaceInvocationResult>(() =>
    simulateSdkMethodCall(
      SDK_REFERENCE_PACKAGES[0],
      SDK_REFERENCE_PACKAGES[0].methods[0],
      SDK_REFERENCE_PACKAGES[0].methods[0].defaultRepo,
      SDK_REFERENCE_PACKAGES[0].methods[0].defaultInput,
      locale,
    ),
  );

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const apiParamsRef = useRef(apiParams);
  const sdkRepoRef = useRef(sdkRepo);
  const sdkInputRef = useRef(sdkInput);
  apiParamsRef.current = apiParams;
  sdkRepoRef.current = sdkRepo;
  sdkInputRef.current = sdkInput;

  const activeEndpoint = useMemo(
    () => API_REFERENCE_ENDPOINTS.find((ep) => ep.id === selectedEndpointId) ?? API_REFERENCE_ENDPOINTS[0],
    [selectedEndpointId],
  );

  const activeSdkPkg = useMemo(
    () => SDK_REFERENCE_PACKAGES.find((pkg) => pkg.id === selectedSdkId) ?? SDK_REFERENCE_PACKAGES[0],
    [selectedSdkId],
  );

  const activeSdkMethod = useMemo(
    () => activeSdkPkg.methods.find((m) => m.id === selectedMethodId) ?? activeSdkPkg.methods[0],
    [activeSdkPkg, selectedMethodId],
  );

  useEffect(() => {
    const nextParams: Record<string, string> = {};
    for (const p of activeEndpoint.params) {
      nextParams[p.name] = p.defaultValue;
    }
    apiParamsRef.current = nextParams;
    setApiParams(nextParams);
    setApiResult(simulateApiEndpointCall(activeEndpoint, nextParams, locale));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEndpoint]);

  useEffect(() => {
    setApiResult(simulateApiEndpointCall(activeEndpoint, apiParamsRef.current, locale));
  }, [locale, activeEndpoint]);

  useEffect(() => {
    if (focusEndpointId && API_REFERENCE_ENDPOINTS.some((ep) => ep.id === focusEndpointId)) {
      setSelectedEndpointId(focusEndpointId);
    }
  }, [focusEndpointId, focusNonce]);

  useEffect(() => {
    if (!focusSdkPackageId) return;
    const pkg = SDK_REFERENCE_PACKAGES.find((p) => p.id === focusSdkPackageId);
    if (!pkg) return;
    setSelectedSdkId(pkg.id);
    const method =
      pkg.methods.find((m) => m.id === focusSdkMethodId) ?? pkg.methods[0];
    setSelectedMethodId(method.id);
    setSdkRepo(method.defaultRepo);
    setSdkInput(method.defaultInput);
    sdkRepoRef.current = method.defaultRepo;
    sdkInputRef.current = method.defaultInput;
    setSdkResult(simulateSdkMethodCall(pkg, method, method.defaultRepo, method.defaultInput, locale));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSdkPackageId, focusSdkMethodId, focusNonce]);

  useEffect(() => {
    setSdkResult(
      simulateSdkMethodCall(activeSdkPkg, activeSdkMethod, sdkRepoRef.current, sdkInputRef.current, locale),
    );
  }, [locale, activeSdkPkg, activeSdkMethod]);

  const handleSelectSdkPkg = (pkgId: string) => {
    const pkg = SDK_REFERENCE_PACKAGES.find((p) => p.id === pkgId) ?? SDK_REFERENCE_PACKAGES[0];
    const firstMethod = pkg.methods[0];
    setSelectedSdkId(pkg.id);
    setSelectedMethodId(firstMethod.id);
    setSdkRepo(firstMethod.defaultRepo);
    setSdkInput(firstMethod.defaultInput);
    setSdkResult(simulateSdkMethodCall(pkg, firstMethod, firstMethod.defaultRepo, firstMethod.defaultInput, locale));
  };

  const handleSelectMethod = (methodId: string) => {
    const found = activeSdkPkg.methods.find((m) => m.id === methodId) ?? activeSdkPkg.methods[0];
    setSelectedMethodId(found.id);
    setSdkRepo(found.defaultRepo);
    setSdkInput(found.defaultInput);
    setSdkResult(simulateSdkMethodCall(activeSdkPkg, found, found.defaultRepo, found.defaultInput, locale));
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback in headless environments
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  if (mode === 'api') {
    const codeSnippet = formatBrandText(buildApiEndpointSnippet(activeEndpoint, apiLang, apiParams));

    return (
      <section
        id="api-reference-console"
        data-testid="api-reference-console"
        className="py-14 sm:py-20 bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200"
      >
        <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Endpoint Sidebar */}
            <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-4 space-y-2">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8]">
                  {ui.apiReference.endpointsHeading}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigatePage('marketplace/api')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <span>{ui.apiReference.openMarketBtn}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1.5">
                {API_REFERENCE_ENDPOINTS.map((endpoint) => {
                  const selected = endpoint.id === activeEndpoint.id;
                  return (
                    <button
                      key={endpoint.id}
                      type="button"
                      onClick={() => setSelectedEndpointId(endpoint.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F5F9FF] dark:bg-[#142647] hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[11px] font-mono font-semibold ${
                            selected ? 'text-white/95' : 'text-[#2563EB] dark:text-[#38BDF8]'
                          }`}
                        >
                          {endpoint.method} {endpoint.path}
                        </span>
                      </div>
                      <p
                        className={`text-xs font-medium ${
                          selected ? 'text-white' : 'text-[#0B1B36] dark:text-[#EFF6FF]'
                        }`}
                      >
                        {endpoint.title[locale]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Endpoint Detail + Live Call Runner */}
            <div className="lg:col-span-8 min-w-0 space-y-6">
              <div className="rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                    {activeEndpoint.title[locale]}
                  </h2>
                  <p className="text-xs font-mono text-[#4B6488] dark:text-[#93ACD3] tabular-nums">
                    <span>{ui.apiReference.authLabel}: {activeEndpoint.scope}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ui.apiReference.rateLimitLabel}: {activeEndpoint.rateLimit}</span>
                  </p>
                </div>

                <p className="text-sm font-mono text-[#2563EB] dark:text-[#38BDF8] mb-3">
                  {activeEndpoint.method} https://api.{oemConfig.websiteDomain}{activeEndpoint.path}
                </p>
                <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed mb-6">
                  {activeEndpoint.summary[locale]}
                </p>

                {/* Request Parameters Table */}
                <h3 className="text-xs font-semibold text-[#0B1B36] dark:text-white mb-3">
                  {ui.apiReference.paramsHeading}
                </h3>
                <div className="overflow-x-auto rounded-xl bg-[#F5F9FF] dark:bg-[#142647] p-2 mb-6">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[#2563EB] dark:text-[#38BDF8] font-semibold">
                        <th className="py-2.5 px-3">{ui.apiReference.paramCol}</th>
                        <th className="py-2.5 px-3">{ui.apiReference.typeCol}</th>
                        <th className="py-2.5 px-3">{ui.apiReference.requiredCol}</th>
                        <th className="py-2.5 px-3">{ui.apiReference.descCol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeEndpoint.params.map((param) => (
                        <tr key={param.name} className="text-[#0B1B36] dark:text-[#E2ECFF]">
                          <td className="py-2.5 px-3 font-mono font-medium">{param.name}</td>
                          <td className="py-2.5 px-3 font-mono text-[#4B6488] dark:text-[#93ACD3]">
                            {param.type}
                          </td>
                          <td className="py-2.5 px-3">
                            {param.required ? ui.apiReference.requiredYes : ui.apiReference.requiredNo}
                          </td>
                          <td className="py-2.5 px-3 text-[#4B6488] dark:text-[#93ACD3]">
                            {param.description[locale]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Response Fields */}
                <h3 className="text-xs font-semibold text-[#0B1B36] dark:text-white mb-2.5">
                  {ui.apiReference.responseSchemaHeading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
                  {activeEndpoint.responseFields.map((field) => (
                    <div key={field.field} className="rounded-xl bg-[#F5F9FF] dark:bg-[#142647] p-3.5">
                      <p className="text-xs font-mono font-semibold text-[#0B1B36] dark:text-white">
                        {field.field}{' '}
                        <span className="font-normal text-[#2563EB] dark:text-[#38BDF8]">
                          {field.type}
                        </span>
                      </p>
                      <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-1">
                        {field.description[locale]}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Interactive Call Tester */}
                <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0A1428] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#0B1B36] dark:text-white flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                      <span>{ui.apiReference.tryCallHeading}</span>
                    </h3>

                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#122241]">
                      {API_SNIPPET_LANGS.map((langOpt) => (
                        <button
                          key={langOpt.id}
                          type="button"
                          onClick={() => setApiLang(langOpt.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            apiLang === langOpt.id
                              ? 'bg-[#2563EB] text-white'
                              : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                          }`}
                        >
                          {langOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeEndpoint.params.slice(0, 2).map((param) => (
                      <label key={param.name} className="block space-y-1">
                        <span className="text-[11px] font-mono font-medium text-[#4B6488] dark:text-[#93ACD3]">
                          {param.name}
                        </span>
                        <input
                          type="text"
                          value={apiParams[param.name] ?? ''}
                          onChange={(e) =>
                            setApiParams((prev) => ({ ...prev, [param.name]: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0E1C36] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      data-testid="api-reference-invoke-btn"
                      onClick={() => setApiResult(simulateApiEndpointCall(activeEndpoint, apiParams, locale))}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{ui.apiReference.runTestBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy('api-code', codeSnippet)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white dark:bg-[#122241] text-[#0B1B36] dark:text-white hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedKey === 'api-code' ? (
                        <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedKey === 'api-code' ? ui.workbench.copiedBtn : ui.workbench.copyCodeBtn}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="min-w-0 rounded-xl bg-[#071226] ring-1 ring-white/[0.08] p-4 text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed">
                      <p className="text-[11px] text-[#7DD3FC] mb-2">{ui.workbench.codeSnippetTab}</p>
                      <pre className="whitespace-pre-wrap break-words">
                        <code>{codeSnippet}</code>
                      </pre>
                    </div>

                    <div
                      data-testid="api-reference-response"
                      className="min-w-0 rounded-xl bg-[#071226] ring-1 ring-white/[0.08] p-4 text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed space-y-3"
                    >
                      <p className="text-[11px] text-[#7DD3FC] tabular-nums">
                        {apiResult.statusText} · {apiResult.latencyMs}ms · {apiResult.traceId}
                      </p>
                      <pre className="whitespace-pre-wrap break-words">
                        <code>{formatBrandText(apiResult.responsePayloadJson)}</code>
                      </pre>
                      <ul className="space-y-1 pt-2 border-t border-white/10 text-[11px] text-[#CBE2FF]">
                        {apiResult.steps.map((step) => (
                          <li key={step} className="flex items-start gap-1.5">
                            <Check className="w-3 h-3 text-[#38BDF8] shrink-0 mt-0.5" />
                            <span>{formatBrandText(step)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // SDK Reference Mode
  return (
    <section
      id="sdk-reference-console"
      data-testid="sdk-reference-console"
      className="py-14 sm:py-20 bg-[#F3F7FF] dark:bg-[#0A1428] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10 space-y-6">
        {/* Language Switcher Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={ui.sdkReference.languagesHeading}
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#E4EEFE] dark:bg-[#122241]"
          >
            {SDK_REFERENCE_PACKAGES.map((pkg) => {
              const active = pkg.id === activeSdkPkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectSdkPkg(pkg.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {pkg.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigatePage('marketplace/sdk')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-white dark:bg-[#0E1C36] text-[#2563EB] dark:text-[#60A5FA] hover:bg-[#E4EEFE] dark:hover:bg-[#142647] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>{ui.sdkReference.openMarketBtn}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Install + Initialization Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 min-w-0 rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0B1B36] dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{formatBrandText(activeSdkPkg.packageName)}</span>
              </h2>
              <span className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
                {activeSdkPkg.version}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-1.5">
                {ui.sdkReference.installLabel}
              </p>
              <div className="rounded-xl bg-[#071226] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-mono text-[#E2ECFF]">
                <span className="truncate">$ {formatBrandText(activeSdkPkg.installCmd)}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('sdk-install', formatBrandText(activeSdkPkg.installCmd))}
                  aria-label={ui.workbench.copyCodeBtn}
                  className="text-[#93ACD3] hover:text-white cursor-pointer shrink-0"
                >
                  {copiedKey === 'sdk-install' ? (
                    <Check className="w-3.5 h-3.5 text-[#38BDF8]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#4B6488] dark:text-[#93ACD3] mb-1.5">
                {ui.sdkReference.initLabel}
              </p>
              <pre className="rounded-xl bg-[#071226] p-3.5 text-xs font-mono text-[#E2ECFF] whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                <code>{formatBrandText(activeSdkPkg.initSnippet)}</code>
              </pre>
            </div>
          </div>

          {/* Methods + Live SDK Runner */}
          <div className="lg:col-span-7 min-w-0 rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.08] p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {activeSdkPkg.methods.map((method) => {
                const active = method.id === activeSdkMethod.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => handleSelectMethod(method.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-[#E2ECFF] hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B]'
                    }`}
                  >
                    {method.title[locale]}
                  </button>
                );
              })}
            </div>

            <div>
              <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] mb-1.5 break-all">
                {activeSdkMethod.signature}
              </p>
              <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
                {activeSdkMethod.summary[locale]}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeSdkMethod.params.map((p) => (
                <div key={p.name} className="rounded-xl bg-[#F5F9FF] dark:bg-[#142647] p-3">
                  <p className="text-xs font-mono font-semibold text-[#0B1B36] dark:text-white">
                    {p.name}{' '}
                    <span className="font-normal text-[#2563EB] dark:text-[#38BDF8]">{p.type}</span>
                  </p>
                  <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-1">
                    {p.description[locale]}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#F3F7FF] dark:bg-[#0A1428] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#0B1B36] dark:text-white">
                  {ui.sdkReference.liveInvokeHeading}
                </h3>
                <span className="text-[11px] font-mono text-[#4B6488] dark:text-[#93ACD3]">
                  {ui.sdkReference.returnTypeLabel}: {activeSdkMethod.returnType}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                    {ui.workbench.targetRepoLabel}
                  </span>
                  <input
                    type="text"
                    value={sdkRepo}
                    onChange={(e) => setSdkRepo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0E1C36] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#4B6488] dark:text-[#93ACD3]">
                    {ui.workbench.inputPayloadLabel}
                  </span>
                  <input
                    type="text"
                    value={sdkInput}
                    onChange={(e) => setSdkInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0E1C36] text-xs text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                  />
                </label>
              </div>

              <button
                type="button"
                data-testid="sdk-reference-invoke-btn"
                onClick={() =>
                  setSdkResult(simulateSdkMethodCall(activeSdkPkg, activeSdkMethod, sdkRepo, sdkInput, locale))
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{ui.sdkReference.runMethodBtn}</span>
              </button>

              <div
                data-testid="sdk-reference-response"
                className="min-w-0 rounded-xl bg-[#071226] p-4 text-xs font-mono text-[#E2ECFF] overflow-x-auto leading-relaxed space-y-3"
              >
                <p className="text-[11px] text-[#7DD3FC] tabular-nums">
                  {formatBrandText(sdkResult.statusText)} · {sdkResult.latencyMs}ms · {sdkResult.traceId}
                </p>
                <pre className="whitespace-pre-wrap break-words">
                  <code>{formatBrandText(sdkResult.responsePayloadJson)}</code>
                </pre>
                <ul className="space-y-1 pt-2 border-t border-white/10 text-[11px] text-[#CBE2FF]">
                  {sdkResult.steps.map((step) => (
                    <li key={step} className="flex items-start gap-1.5">
                      <Check className="w-3 h-3 text-[#38BDF8] shrink-0 mt-0.5" />
                      <span>{formatBrandText(step)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
