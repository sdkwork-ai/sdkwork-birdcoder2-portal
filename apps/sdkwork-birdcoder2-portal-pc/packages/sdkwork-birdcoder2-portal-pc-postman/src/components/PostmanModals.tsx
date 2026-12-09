import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileJson,
  Play,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { POSTMAN_STUDIO_UI } from '../i18n/postmanTranslations';
import type {
  PostmanCollectionSpec,
  PostmanEndpointSpec,
  PostmanRunnerItemResult,
} from '../types/postmanTypes';
import {
  runPostResponseTests,
  simulateApiEndpointCall,
} from '../utils/postmanEngine';

interface PostmanImportModalProps {
  open: boolean;
  onClose: () => void;
  onImportText: (rawText: string) => boolean;
}

const SAMPLE_CURL = `curl -X POST "https://api.birdcoder.dev/v1/tasks?dry_run=false" \\
  -H "Authorization: Bearer {{api_key}}" \\
  -H "Content-Type: application/json" \\
  -d '{"repo":"acme/billing-service","prompt":"Audit payment webhooks and retry handler"}'`;

const SAMPLE_POSTMAN_V21 = JSON.stringify(
  {
    info: {
      name: 'Cloudflare Edge Workers',
      description: 'Sample Postman v2.1 collection for edge route verification',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    variable: [{ key: 'baseUrl', value: 'https://api.cloudflare.com/client/v4' }],
    item: [
      {
        name: 'List Workers Scripts',
        request: {
          method: 'GET',
          url: { raw: '{{baseUrl}}/accounts/cf_acc_8921a/workers/scripts?limit=20' },
        },
        event: [
          {
            listen: 'test',
            script: {
              exec: [
                'pm.test("Status code is 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });',
              ],
            },
          },
        ],
      },
      {
        name: 'Purge Edge Cache',
        request: {
          method: 'POST',
          url: { raw: '{{baseUrl}}/zones/zn_prod_01/purge_cache' },
          body: { mode: 'raw', raw: '{\n  "purge_everything": true\n}' },
        },
      },
    ],
  },
  null,
  2,
);

export function PostmanImportModal({ open, onClose, onImportText }: PostmanImportModalProps) {
  const { locale, t } = usePreferences();
  const ui = POSTMAN_STUDIO_UI[locale];
  const [rawInput, setRawInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onImportText(rawInput);
    if (!ok) {
      setErrorMsg(ui.importModal.invalidError);
      return;
    }
    setRawInput('');
    setErrorMsg(null);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawInput(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.importModal.title}
      data-testid="postman-import-modal"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.1] dark:border-white/[0.1] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-3.5 border-b border-[#0B1B36]/[0.08] dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#0B1B36] dark:text-white truncate">
              {ui.importModal.title}
            </h2>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-0.5">
              {ui.importModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto codex-scroll">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="import-fill-curl-btn"
              onClick={() => {
                setRawInput(SAMPLE_CURL);
                setErrorMsg(null);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#1D4ED8] dark:text-[#7DD3FC] border border-[#2563EB]/20 dark:border-[#38BDF8]/25 cursor-pointer"
            >
              {ui.importModal.sampleCurlBtn}
            </button>
            <button
              type="button"
              data-testid="import-fill-v21-btn"
              onClick={() => {
                setRawInput(SAMPLE_POSTMAN_V21);
                setErrorMsg(null);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#1D4ED8] dark:text-[#7DD3FC] border border-[#2563EB]/20 dark:border-[#38BDF8]/25 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 inline mr-1" />
              {ui.importModal.sampleCollectionBtn}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white border border-[#0B1B36]/[0.08] dark:border-white/[0.09] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 inline mr-1" />
              {ui.importModal.uploadJsonBtn}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <textarea
            rows={10}
            data-testid="postman-import-textarea"
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setErrorMsg(null);
            }}
            placeholder={ui.importModal.placeholder}
            className="w-full p-3 rounded-xl bg-[#071226] border border-white/[0.08] text-xs font-mono text-[#E2ECFF] placeholder:text-[#647DA4] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50"
          />

          {errorMsg && (
            <p className="flex items-center gap-1.5 text-xs text-[#DC2626] dark:text-[#F87171]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white cursor-pointer"
            >
              {t.common.close}
            </button>
            <button
              type="submit"
              data-testid="postman-import-submit-btn"
              disabled={!rawInput.trim()}
              className="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white cursor-pointer"
            >
              {ui.importModal.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PostmanRunnerModalProps {
  open: boolean;
  onClose: () => void;
  collection: PostmanCollectionSpec;
  endpoints: PostmanEndpointSpec[];
  baseUrl: string;
  envName: string;
  envVars: Record<string, string>;
  onSelectEndpoint: (endpointId: string) => void;
}

export function PostmanRunnerModal({
  open,
  onClose,
  collection,
  endpoints,
  baseUrl,
  envName,
  envVars,
  onSelectEndpoint,
}: PostmanRunnerModalProps) {
  const { locale, t } = usePreferences();
  const ui = POSTMAN_STUDIO_UI[locale];
  const [selectedIds, setSelectedIds] = useState<string[]>(() => endpoints.map((e) => e.id));
  const [results, setResults] = useState<PostmanRunnerItemResult[]>([]);
  const [running, setRunning] = useState(false);
  const stopFlagRef = useRef(false);

  useEffect(() => {
    setSelectedIds(endpoints.map((e) => e.id));
    setResults([]);
    setRunning(false);
    stopFlagRef.current = false;
  }, [collection.id, endpoints]);

  if (!open) return null;

  const handleToggleAll = () => {
    if (selectedIds.length === endpoints.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(endpoints.map((e) => e.id));
    }
  };

  const handleRun = async () => {
    const queue = endpoints.filter((e) => selectedIds.includes(e.id));
    if (queue.length === 0) return;
    stopFlagRef.current = false;
    setRunning(true);
    setResults([]);

    for (const ep of queue) {
      if (stopFlagRef.current) break;
      const defaultMap: Record<string, string> = {};
      for (const p of ep.params) {
        defaultMap[p.name] = p.defaultValue;
      }
      const sim = simulateApiEndpointCall(ep, defaultMap, locale, {
        baseUrl,
        envName,
        headers: collection.defaultHeaders,
        authScheme: collection.authScheme,
      });
      const tested = runPostResponseTests({
        collection,
        statusCode: sim.statusCode,
        latencyMs: sim.latencyMs,
        responsePayloadJson: sim.responsePayloadJson,
        responseHeaders: sim.responseHeaders,
        customTestScript: ep.defaultTestScript,
        envVars,
        locale,
      });

      const rowResult: PostmanRunnerItemResult = {
        endpointId: ep.id,
        method: ep.method,
        title: ep.title[locale],
        url: sim.resolvedUrl ?? `${baseUrl}${ep.path}`,
        statusCode: sim.statusCode,
        statusText: sim.statusText,
        latencyMs: sim.latencyMs,
        passedCount: tested.summary.passed,
        totalCount: tested.summary.total,
        assertions: tested.summary.results,
      };
      setResults((prev) => [...prev, rowResult]);
      await new Promise((r) => setTimeout(r, 90));
    }
    setRunning(false);
  };

  const totalPassed = results.reduce((acc, r) => acc + r.passedCount, 0);
  const totalFailed = results.reduce((acc, r) => acc + Math.max(0, r.totalCount - r.passedCount), 0);
  const totalDuration = results.reduce((acc, r) => acc + r.latencyMs, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.runnerModal.title}
      data-testid="postman-runner-modal"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.1] dark:border-white/[0.1] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-3.5 border-b border-[#0B1B36]/[0.08] dark:border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#0B1B36] dark:text-white truncate">
              {ui.runnerModal.title} · {collection.name[locale]}
            </h2>
            <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] mt-0.5">
              {ui.runnerModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopFlagRef.current = true;
              onClose();
            }}
            aria-label={t.common.close}
            className="p-1.5 rounded-lg text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="px-5 py-3 bg-[#F8FAFF] dark:bg-[#091428] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs shrink-0">
          <div>
            <p className="text-[11px] text-[#5D7599] dark:text-[#8FB0DF]">{ui.runnerModal.summaryRequests}</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#0B1B36] dark:text-white">
              {results.length} / {selectedIds.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5D7599] dark:text-[#8FB0DF]">{ui.runnerModal.summaryPassed}</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#059669] dark:text-[#34D399]">
              {totalPassed}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5D7599] dark:text-[#8FB0DF]">{ui.runnerModal.summaryFailed}</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#DC2626] dark:text-[#F87171]">
              {totalFailed}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#5D7599] dark:text-[#8FB0DF]">{ui.runnerModal.summaryDuration}</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#2563EB] dark:text-[#38BDF8]">
              {totalDuration} ms
            </p>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-5 space-y-2.5">
          <div className="flex items-center justify-between pb-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1B36] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.length === endpoints.length && endpoints.length > 0}
                onChange={handleToggleAll}
                className="accent-[#2563EB]"
              />
              <span>{ui.runnerModal.selectAllLabel}</span>
            </label>

            {running ? (
              <button
                type="button"
                onClick={() => {
                  stopFlagRef.current = true;
                  setRunning(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#DC2626] text-white cursor-pointer"
              >
                <Square className="w-3 h-3" />
                <span>{ui.runnerModal.stopBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="runner-start-btn"
                onClick={handleRun}
                disabled={selectedIds.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{ui.runnerModal.runAllBtn}</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07] rounded-xl border border-[#0B1B36]/[0.08] dark:border-white/[0.08] overflow-hidden">
            {endpoints.map((ep) => {
              const checked = selectedIds.includes(ep.id);
              const res = results.find((r) => r.endpointId === ep.id);
              return (
                <div
                  key={ep.id}
                  className="px-3.5 py-2.5 bg-white dark:bg-[#0B162D] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      aria-label={ep.title[locale]}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(ep.id) ? prev.filter((id) => id !== ep.id) : [...prev, ep.id],
                        )
                      }
                      className="accent-[#2563EB] shrink-0"
                    />
                    <span className="font-mono font-semibold text-[11px] text-[#2563EB] dark:text-[#38BDF8] w-12 shrink-0">
                      {ep.method}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectEndpoint(ep.id);
                        onClose();
                      }}
                      className="text-left font-medium text-[#0B1B36] dark:text-white hover:text-[#2563EB] dark:hover:text-[#7DD3FC] truncate cursor-pointer"
                    >
                      {ep.title[locale]}
                    </button>
                  </div>

                  {res ? (
                    <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums shrink-0">
                      <span className="text-[#059669] dark:text-[#34D399] font-semibold">
                        {res.statusText}
                      </span>
                      <span className="text-[#5D7599] dark:text-[#8FB0DF]">{res.latencyMs}ms</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          res.passedCount === res.totalCount
                            ? 'text-[#059669] dark:text-[#34D399]'
                            : 'text-[#DC2626] dark:text-[#F87171]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        {res.passedCount}/{res.totalCount}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] font-mono text-[#7A91B5] shrink-0">
                      {ui.runnerModal.statusPending}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
