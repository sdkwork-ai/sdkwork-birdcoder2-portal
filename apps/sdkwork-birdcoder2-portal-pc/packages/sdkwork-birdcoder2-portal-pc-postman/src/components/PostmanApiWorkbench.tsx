import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Download,
  Eye,
  FileText,
  FolderKanban,
  GitFork,
  Globe2,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import { POSTMAN_STUDIO_UI } from '../i18n/postmanTranslations';
import type {
  PostmanAssertionsSummary,
  PostmanAuthConfig,
  PostmanAuthPlacement,
  PostmanAuthScheme,
  PostmanBodyMode,
  PostmanCodegenLanguage,
  PostmanCollectionSpec,
  PostmanEndpointSpec,
  PostmanEnvironmentId,
  PostmanExecutionMode,
  PostmanFormFieldRow,
  PostmanHttpMethod,
  PostmanInvocationResult,
  PostmanKeyValueRow,
  PostmanRawBodyFormat,
  PostmanTabEntry,
} from '../types/postmanTypes';
import {
  buildApiEndpointSnippet,
  buildDefaultEndpointBody,
  buildInitialParamRows,
  buildResolvedRequestUrl,
  closeOtherPostmanTabs,
  closePostmanTab,
  executeLiveHttpCall,
  extractPathParamNames,
  extractQueryParamsFromUrl,
  formatPrettyJson,
  importPostmanCollectionJson,
  interpolateTemplateVariables,
  loadPostmanWorkspaceStorage,
  makePostmanTabKey,
  openPostmanTab,
  parseCurlCommand,
  resolveAuthArtifact,
  runPostResponseTests,
  runPreRequestScript,
  savePostmanWorkspaceStorage,
  simulateApiEndpointCall,
  syncUrlWithQueryParams,
  triggerPostmanCollectionExport,
  triggerResponseDownloadJson,
} from '../utils/postmanEngine';
import { PostmanImportModal, PostmanRunnerModal } from './PostmanModals';
import { PostmanStudioShell } from './PostmanStudioShell';

const API_SNIPPET_LANGS: { id: PostmanCodegenLanguage; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'go', label: 'Go' },
];

const HTTP_METHODS: PostmanHttpMethod[] = [
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
];

type RequestTabId = 'params' | 'headers' | 'body' | 'auth' | 'tests' | 'schema';
type ResponseTabId = 'body' | 'headers' | 'cookies' | 'tests' | 'codegen';
type ExplorerTabId = 'collections' | 'environments' | 'history';
type ResponseViewMode = 'pretty' | 'raw' | 'preview';
type ScriptSubTabId = 'preRequest' | 'tests';

interface HeaderRowState {
  key: string;
  value: string;
  enabled: boolean;
}

interface EnvVarRow {
  key: string;
  value: string;
}

interface TabDraftState {
  method: PostmanHttpMethod;
  urlTemplate: string;
  paramRows: PostmanKeyValueRow[];
  headerRows: HeaderRowState[];
  bodyMode: PostmanBodyMode;
  rawFormat: PostmanRawBodyFormat;
  bodyDraft: string;
  formRows: PostmanFormFieldRow[];
  authConfig: PostmanAuthConfig;
  preRequestScript: string;
  testScript: string;
  executionMode: PostmanExecutionMode;
  result: PostmanInvocationResult;
  assertions: PostmanAssertionsSummary;
  dirty: boolean;
}

interface ApiHistoryEntry {
  id: string;
  collectionId: string;
  endpointId: string;
  method: PostmanHttpMethod;
  resolvedUrl: string;
  statusCode: number;
  statusText: string;
  latencyMs: number;
  timestamp: string;
  draft: TabDraftState;
}

const SPLIT_STEP_CLASSES = {
  28: 'lg:h-[28%]',
  34: 'lg:h-[34%]',
  40: 'lg:h-[40%]',
  46: 'lg:h-[46%]',
  52: 'lg:h-[52%]',
  58: 'lg:h-[58%]',
  64: 'lg:h-[64%]',
  70: 'lg:h-[70%]',
} as const;

type SplitStepPct = keyof typeof SPLIT_STEP_CLASSES;
const SPLIT_STEPS: SplitStepPct[] = [28, 34, 40, 46, 52, 58, 64, 70];

function snapSplitPct(rawPct: number): SplitStepPct {
  let best = SPLIT_STEPS[3];
  let bestDiff = Math.abs(rawPct - best);
  for (const step of SPLIT_STEPS) {
    const diff = Math.abs(rawPct - step);
    if (diff < bestDiff) {
      best = step;
      bestDiff = diff;
    }
  }
  return best;
}

const METHOD_TEXT_STYLES: Record<string, string> = {
  GET: 'text-[#059669] dark:text-[#34D399]',
  POST: 'text-[#2563EB] dark:text-[#38BDF8]',
  PUT: 'text-[#D97706] dark:text-[#FBBF24]',
  DELETE: 'text-[#DC2626] dark:text-[#F87171]',
  PATCH: 'text-[#7C3AED] dark:text-[#C084FC]',
  HEAD: 'text-[#0D9488] dark:text-[#2DD4BF]',
  OPTIONS: 'text-[#64748B] dark:text-[#94A3B8]',
};

function toEnabledParamMap(
  rows: PostmanKeyValueRow[],
  envVars: Record<string, string>,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const row of rows) {
    if (row.enabled && row.name.trim()) {
      next[row.name.trim()] = interpolateTemplateVariables(row.value, envVars);
    }
  }
  return next;
}

function formatClockTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

function buildDefaultEnvVars(baseUrl: string): EnvVarRow[] {
  return [
    { key: 'base_url', value: baseUrl },
    { key: 'api_key', value: 'bc_live_9f8e7d6c5b4a' },
    { key: 'tenant_id', value: 'org_acme_prod' },
    { key: 'region', value: 'global-edge-v3' },
  ];
}

function buildDefaultTestScript(col: PostmanCollectionSpec, ep?: PostmanEndpointSpec): string {
  if (ep?.defaultTestScript) return ep.defaultTestScript;
  return col.sampleAssertions.map((a) => a.script).join('\n');
}

function createInitialDraft(
  col: PostmanCollectionSpec,
  ep: PostmanEndpointSpec,
  envVarsMap: Record<string, string>,
  envLabel: string,
  baseUrl: string,
  locale: 'en' | 'zh-CN' | 'ja' | 'es',
): TabDraftState {
  const paramRows = buildInitialParamRows(ep);
  const paramMap = toEnabledParamMap(paramRows, envVarsMap);
  const headerSource = ep.customHeaders ?? col.defaultHeaders;
  const headerRows = Object.entries(headerSource).map(([key, value]) => ({
    key,
    value,
    enabled: true,
  }));

  const bodyMode: PostmanBodyMode =
    ep.method === 'GET' || ep.method === 'HEAD' ? 'none' : 'raw';
  const bodyDraft =
    ep.defaultBodyRaw ?? JSON.stringify(buildDefaultEndpointBody(ep, paramMap), null, 2);

  const authConfig: PostmanAuthConfig = {
    scheme: col.authScheme,
    token: '{{api_key}}',
    username: 'admin',
    password: '{{api_key}}',
    apiKeyName: 'X-API-Key',
    apiKeyPlacement: 'header',
  };

  const basePath = `{{base_url}}${ep.path.startsWith('/') ? ep.path : `/${ep.path}`}`;
  const urlTemplate = syncUrlWithQueryParams(basePath, paramRows);
  const testScript = buildDefaultTestScript(col, ep);
  const preRequestScript = ep.defaultPreRequestScript ?? '';

  const result = simulateApiEndpointCall(ep, paramMap, locale, {
    baseUrl,
    methodOverride: ep.method,
    envName: envLabel,
    headers: headerSource,
    customBodyJson: bodyDraft,
    bodyMode,
    authConfig,
    queryParams: paramRows,
  });

  const { summary } = runPostResponseTests({
    collection: col,
    statusCode: result.statusCode,
    latencyMs: result.latencyMs,
    responsePayloadJson: result.responsePayloadJson,
    responseHeaders: result.responseHeaders,
    customTestScript: testScript,
    envVars: envVarsMap,
    locale,
  });

  return {
    method: ep.method,
    urlTemplate,
    paramRows,
    headerRows,
    bodyMode,
    rawFormat: 'json',
    bodyDraft,
    formRows: [{ key: 'file_name', value: 'patch.diff', fieldType: 'text', enabled: true }],
    authConfig,
    preRequestScript,
    testScript,
    executionMode: 'sandbox',
    result,
    assertions: summary,
    dirty: false,
  };
}

export interface PostmanApiWorkbenchProps {
  collections: PostmanCollectionSpec[];
  endpoints: PostmanEndpointSpec[];
  initialCollectionId?: string;
  initialEndpointId?: string;
  focusEndpointId?: string;
  focusNonce?: number;
  forkedCollectionIds: string[];
  watchedCollectionIds: string[];
  onToggleForkCollection: (collectionId: string) => void;
  onToggleWatchCollection: (collectionId: string) => void;
  onBackToMarket: () => void;
  backHref?: string;
  onSwitchToSdkStudio?: () => void;
  onOpenHome?: () => void;
  onOpenSearch?: () => void;
  onOpenWorkspaceSession?: () => void;
  onSyncSelection?: (collectionId: string, endpointId: string) => void;
}

export function PostmanApiWorkbench({
  collections,
  endpoints,
  initialCollectionId,
  initialEndpointId,
  focusEndpointId,
  focusNonce,
  forkedCollectionIds,
  watchedCollectionIds,
  onToggleForkCollection,
  onToggleWatchCollection,
  onBackToMarket,
  backHref = '#/developers/api-reference',
  onSwitchToSdkStudio,
  onOpenHome,
  onOpenSearch,
  onOpenWorkspaceSession,
  onSyncSelection,
}: PostmanApiWorkbenchProps) {
  const { locale, t, formatBrandText } = usePreferences();
  const ui = POSTMAN_STUDIO_UI[locale];

  const [persistedInit] = useState(() => loadPostmanWorkspaceStorage());
  const [customCollections, setCustomCollections] = useState<PostmanCollectionSpec[]>(
    () => persistedInit.customCollections ?? [],
  );
  const [customEndpoints, setCustomEndpoints] = useState<PostmanEndpointSpec[]>(
    () => persistedInit.customEndpoints ?? [],
  );

  const allCollections = useMemo(() => {
    const map = new Map<string, PostmanCollectionSpec>();
    for (const c of customCollections) map.set(c.id, c);
    for (const c of collections) {
      if (!map.has(c.id)) map.set(c.id, c);
    }
    return Array.from(map.values());
  }, [customCollections, collections]);

  const allEndpoints = useMemo(() => {
    const map = new Map<string, PostmanEndpointSpec>();
    for (const ep of customEndpoints) map.set(ep.id, ep);
    for (const ep of endpoints) {
      if (!map.has(ep.id)) map.set(ep.id, ep);
    }
    return Array.from(map.values());
  }, [customEndpoints, endpoints]);

  const defaultCol =
    allCollections.find((c) => c.id === initialCollectionId) ?? allCollections[0];
  const defaultEpId =
    initialEndpointId && defaultCol.endpointIds.includes(initialEndpointId)
      ? initialEndpointId
      : defaultCol.endpointIds[0] ?? allEndpoints[0].id;
  const defaultEp =
    allEndpoints.find((ep) => ep.id === defaultEpId) ?? allEndpoints[0];

  const [apiQuery, setApiQuery] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState(defaultCol.id);
  const [expandedCollections, setExpandedCollections] = useState<Record<string, boolean>>({
    [defaultCol.id]: true,
  });
  const [selectedEnvId, setSelectedEnvId] = useState<PostmanEnvironmentId>('production');
  const [selectedEndpointId, setSelectedEndpointId] = useState(defaultEp.id);

  const [openTabs, setOpenTabs] = useState<PostmanTabEntry[]>(() => [
    {
      key: makePostmanTabKey(defaultCol.id, defaultEp.id),
      collectionId: defaultCol.id,
      endpointId: defaultEp.id,
    },
  ]);

  const [explorerTab, setExplorerTab] = useState<ExplorerTabId>('collections');
  const [requestTab, setRequestTab] = useState<RequestTabId>('params');
  const [scriptSubTab, setScriptSubTab] = useState<ScriptSubTabId>('tests');
  const [responseTab, setResponseTab] = useState<ResponseTabId>('body');
  const [responseViewMode, setResponseViewMode] = useState<ResponseViewMode>('pretty');
  const [responseFilter, setResponseFilter] = useState('');
  const [showCollectionOverview, setShowCollectionOverview] = useState(false);
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [showEnvQuickLook, setShowEnvQuickLook] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showRunnerModal, setShowRunnerModal] = useState(false);
  const [apiLang, setApiLang] = useState<PostmanCodegenLanguage>('curl');
  const [splitTopPct, setSplitTopPct] = useState<SplitStepPct>(46);
  const [responseMaximized, setResponseMaximized] = useState(false);

  const [envVarRows, setEnvVarRows] = useState<EnvVarRow[]>(() => {
    const saved = persistedInit.envVarsByEnv?.[defaultCol.id];
    if (saved && saved.length > 0) return saved;
    return buildDefaultEnvVars(defaultCol.environments[0]?.baseUrl ?? defaultCol.baseUrl);
  });

  const envVarsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const row of envVarRows) {
      if (row.key.trim()) {
        map[row.key.trim()] = row.value;
      }
    }
    return map;
  }, [envVarRows]);

  const [tabDrafts, setTabDrafts] = useState<Record<string, TabDraftState>>(() => {
    const key = makePostmanTabKey(defaultCol.id, defaultEp.id);
    const initialMap: Record<string, string> = {};
    for (const row of buildDefaultEnvVars(defaultCol.environments[0]?.baseUrl ?? defaultCol.baseUrl)) {
      initialMap[row.key] = row.value;
    }
    return {
      [key]: createInitialDraft(
        defaultCol,
        defaultEp,
        initialMap,
        defaultCol.environments[0]?.label[locale] ?? 'Production',
        defaultCol.environments[0]?.baseUrl ?? defaultCol.baseUrl,
        locale,
      ),
    };
  });

  const [apiHistory, setApiHistory] = useState<ApiHistoryEntry[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [exportConfirmed, setExportConfirmed] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const explorerScrollRef = useRef<HTMLDivElement | null>(null);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const envQuickLookRef = useRef<HTMLDivElement | null>(null);
  const saveDraftRef = useRef<() => void>(() => {});
  const abortControllerRef = useRef<AbortController | null>(null);

  const filteredCollections = useMemo(() => {
    const normalized = apiQuery.trim().toLowerCase();
    if (!normalized) return allCollections;
    return allCollections.filter((col) => {
      const colEndpoints = col.endpointIds
        .map((id) => allEndpoints.find((ep) => ep.id === id))
        .filter((ep): ep is PostmanEndpointSpec => Boolean(ep));
      const haystack = [
        col.slug,
        col.publisher,
        col.authScheme,
        col.name[locale],
        col.name.en,
        col.description[locale],
        ...col.tags,
        ...colEndpoints.map((ep) => `${ep.method} ${ep.path} ${ep.title[locale]} ${ep.title.en}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [allCollections, allEndpoints, apiQuery, locale]);

  const activeCollection = useMemo(
    () =>
      allCollections.find((c) => c.id === selectedCollectionId) ??
      filteredCollections[0] ??
      allCollections[0],
    [allCollections, selectedCollectionId, filteredCollections],
  );

  const collectionEndpoints = useMemo(() => {
    const resolved = activeCollection.endpointIds
      .map((id) => allEndpoints.find((ep) => ep.id === id))
      .filter((ep): ep is PostmanEndpointSpec => Boolean(ep));
    return resolved.length > 0 ? resolved : [allEndpoints[0]];
  }, [activeCollection, allEndpoints]);

  const activeEndpoint = useMemo(
    () =>
      collectionEndpoints.find((ep) => ep.id === selectedEndpointId) ??
      collectionEndpoints[0] ??
      allEndpoints[0],
    [collectionEndpoints, selectedEndpointId, allEndpoints],
  );

  const activeEnv = useMemo(
    () =>
      activeCollection.environments.find((e) => e.id === selectedEnvId) ??
      activeCollection.environments[0],
    [activeCollection, selectedEnvId],
  );

  const activeTabKey = makePostmanTabKey(activeCollection.id, activeEndpoint.id);
  const activeDraft: TabDraftState = useMemo(() => {
    const existing = tabDrafts[activeTabKey];
    if (existing) return existing;
    return createInitialDraft(
      activeCollection,
      activeEndpoint,
      envVarsMap,
      activeEnv?.label[locale] ?? 'Production',
      activeEnv?.baseUrl ?? activeCollection.baseUrl,
      locale,
    );
  }, [tabDrafts, activeTabKey, activeCollection, activeEndpoint, envVarsMap, activeEnv, locale]);

  const updateActiveDraft = (updater: (prev: TabDraftState) => TabDraftState) => {
    setTabDrafts((prev) => {
      const base =
        prev[activeTabKey] ??
        createInitialDraft(
          activeCollection,
          activeEndpoint,
          envVarsMap,
          activeEnv?.label[locale] ?? 'Production',
          activeEnv?.baseUrl ?? activeCollection.baseUrl,
          locale,
        );
      return {
        ...prev,
        [activeTabKey]: updater(base),
      };
    });
  };

  // Persist workspace env vars + custom collections/requests
  useEffect(() => {
    const existing = loadPostmanWorkspaceStorage();
    savePostmanWorkspaceStorage({
      envVarsByEnv: {
        ...(existing.envVarsByEnv ?? {}),
        [activeCollection.id]: envVarRows,
      },
      customCollections,
      customEndpoints,
    });
  }, [envVarRows, customCollections, customEndpoints, activeCollection.id]);

  const handleSelectCollection = (
    collectionId: string,
    targetEndpointId?: string,
    syncUrl = true,
    collapseOthers = false,
  ) => {
    const col = allCollections.find((c) => c.id === collectionId) ?? allCollections[0];
    setSelectedCollectionId(col.id);
    setExpandedCollections((prev) =>
      collapseOthers ? { [col.id]: true } : { ...prev, [col.id]: true },
    );
    setSelectedEnvId('production');
    const colBaseUrl = col.environments[0]?.baseUrl ?? col.baseUrl;
    setEnvVarRows((prev) =>
      prev.map((row) => (row.key === 'base_url' ? { ...row, value: colBaseUrl } : row)),
    );
    const epId =
      targetEndpointId && col.endpointIds.includes(targetEndpointId)
        ? targetEndpointId
        : col.endpointIds[0] ?? allEndpoints[0].id;
    const ep = allEndpoints.find((item) => item.id === epId) ?? allEndpoints[0];
    const nextKey = makePostmanTabKey(col.id, ep.id);

    setTabDrafts((prev) => {
      if (prev[nextKey]) return prev;
      return {
        ...prev,
        [nextKey]: createInitialDraft(
          col,
          ep,
          { ...envVarsMap, base_url: colBaseUrl },
          col.environments[0]?.label[locale] ?? 'Production',
          colBaseUrl,
          locale,
        ),
      };
    });
    setSelectedEndpointId(ep.id);
    setOpenTabs((prev) => openPostmanTab(prev, col.id, ep.id));
    if (syncUrl) {
      onSyncSelection?.(col.id, ep.id);
    }
  };

  useEffect(() => {
    if (!initialCollectionId && !initialEndpointId) return;
    if (initialEndpointId) {
      const ep = allEndpoints.find((item) => item.id === initialEndpointId);
      if (ep) {
        const explicitCol = initialCollectionId
          ? allCollections.find((c) => c.id === initialCollectionId && c.endpointIds.includes(ep.id))
          : undefined;
        const owningCol =
          explicitCol ??
          allCollections.find((c) => c.endpointIds.includes(ep.id)) ??
          allCollections[0];
        handleSelectCollection(owningCol.id, ep.id, false, true);
        return;
      }
    }
    if (initialCollectionId) {
      const col = allCollections.find((c) => c.id === initialCollectionId);
      if (col) {
        handleSelectCollection(col.id, undefined, false, true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCollectionId, initialEndpointId]);

  useEffect(() => {
    if (!focusEndpointId) return;
    const ep = allEndpoints.find((item) => item.id === focusEndpointId);
    if (!ep) return;
    setApiQuery('');
    const owningCol =
      allCollections.find((c) => c.endpointIds.includes(ep.id)) ?? allCollections[0];
    handleSelectCollection(owningCol.id, ep.id, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusEndpointId, focusNonce]);

  useEffect(() => {
    if (explorerTab !== 'collections') return;
    const container = explorerScrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      `[data-testid="api-collection-card-${selectedCollectionId}"]`,
    );
    if (!activeEl) return;
    const targetTop = Math.max(0, activeEl.offsetTop - container.offsetTop - 48);
    container.scrollTo({ top: targetTop, behavior: 'auto' });
  }, [explorerTab, selectedCollectionId]);

  // Update base_url when switching environment dropdown
  useEffect(() => {
    const baseUrlForEnv = activeEnv?.baseUrl ?? activeCollection.baseUrl;
    setEnvVarRows((prev) =>
      prev.map((row) => (row.key === 'base_url' ? { ...row, value: baseUrlForEnv } : row)),
    );
  }, [selectedEnvId, activeEnv, activeCollection.baseUrl]);

  const effectiveBaseUrl = envVarsMap.base_url || activeEnv?.baseUrl || activeCollection.baseUrl;
  const activeHeadersMap = useMemo(() => {
    const out: Record<string, string> = {};
    for (const row of activeDraft.headerRows) {
      if (row.enabled && row.key.trim()) {
        out[row.key.trim()] = interpolateTemplateVariables(row.value, envVarsMap);
      }
    }
    return out;
  }, [activeDraft.headerRows, envVarsMap]);

  const activeParamsMap = useMemo(
    () => toEnabledParamMap(activeDraft.paramRows, envVarsMap),
    [activeDraft.paramRows, envVarsMap],
  );

  const resolvedRequestUrl = useMemo(
    () =>
      buildResolvedRequestUrl(
        activeEndpoint,
        effectiveBaseUrl,
        activeDraft.paramRows,
        envVarsMap,
        {
          urlTemplateOverride: activeDraft.urlTemplate,
          methodOverride: activeDraft.method,
          authConfig: activeDraft.authConfig,
        },
      ),
    [
      activeEndpoint,
      effectiveBaseUrl,
      activeDraft.paramRows,
      activeDraft.urlTemplate,
      activeDraft.method,
      activeDraft.authConfig,
      envVarsMap,
    ],
  );

  const authPreview = useMemo(
    () => resolveAuthArtifact(activeDraft.authConfig, envVarsMap),
    [activeDraft.authConfig, envVarsMap],
  );

  const pathParamNames = useMemo(
    () => extractPathParamNames(activeDraft.urlTemplate),
    [activeDraft.urlTemplate],
  );

  const bodyJsonCheck = useMemo(
    () => formatPrettyJson(activeDraft.bodyDraft),
    [activeDraft.bodyDraft],
  );

  // Bidirectional URL input handler -> updates query params while preserving disabled/path params
  const handleUrlInputChange = (nextUrl: string) => {
    const { queryRows: parsedQuery } = extractQueryParamsFromUrl(nextUrl);
    updateActiveDraft((prev) => {
      const keptNonQuery = prev.paramRows.filter(
        (r) => !r.enabled || r.paramIn === 'path' || r.paramIn === 'body',
      );
      const syncedQueryRows: PostmanKeyValueRow[] = parsedQuery.map((q) => {
        const existing = prev.paramRows.find(
          (old) => old.name === q.name && old.paramIn !== 'path' && old.paramIn !== 'body',
        );
        return (
          existing ? { ...existing, value: q.value, enabled: true, paramIn: 'query' } : {
            name: q.name,
            value: q.value,
            type: 'string',
            required: false,
            enabled: true,
            custom: true,
            paramIn: 'query',
            description: {
              en: 'URL query parameter',
              'zh-CN': 'URL 查询参数',
              ja: 'URL クエリパラメータ',
              es: 'Parámetro query de URL',
            },
          }
        );
      });
      return {
        ...prev,
        urlTemplate: nextUrl,
        paramRows: [...keptNonQuery, ...syncedQueryRows],
        dirty: true,
      };
    });
  };

  // Query param change -> keeps URL synced AND only resets JSON body if body wasn't manually diverged
  const updateParamRow = (index: number, patch: Partial<PostmanKeyValueRow>) => {
    updateActiveDraft((prev) => {
      const nextRows = prev.paramRows.map((row, idx) =>
        idx === index ? { ...row, ...patch } : row,
      );
      const nextUrl = syncUrlWithQueryParams(prev.urlTemplate, nextRows);
      const editedRow = nextRows[index];
      let nextBodyDraft = prev.bodyDraft;
      if (editedRow?.paramIn === 'body' && ('value' in patch || 'enabled' in patch)) {
        try {
          const parsedBody = JSON.parse(prev.bodyDraft || '{}') as Record<string, unknown>;
          if (parsedBody && typeof parsedBody === 'object' && !Array.isArray(parsedBody)) {
            if (editedRow.enabled) {
              parsedBody[editedRow.name] = interpolateTemplateVariables(
                editedRow.value,
                envVarsMap,
              );
            } else {
              delete parsedBody[editedRow.name];
            }
            nextBodyDraft = JSON.stringify(parsedBody, null, 2);
          }
        } catch {
          // keep user's manual raw draft intact
        }
      }
      return {
        ...prev,
        paramRows: nextRows,
        urlTemplate: nextUrl,
        bodyDraft: nextBodyDraft,
        dirty: true,
      };
    });
  };

  const handleSelectEndpointInCollection = (colId: string, epId: string) => {
    if (colId !== activeCollection.id) {
      handleSelectCollection(colId, epId);
      return;
    }
    const ep = allEndpoints.find((item) => item.id === epId) ?? allEndpoints[0];
    const nextKey = makePostmanTabKey(colId, ep.id);
    setTabDrafts((prev) => {
      if (prev[nextKey]) return prev;
      return {
        ...prev,
        [nextKey]: createInitialDraft(
          activeCollection,
          ep,
          envVarsMap,
          activeEnv?.label[locale] ?? 'Production',
          effectiveBaseUrl,
          locale,
        ),
      };
    });
    setSelectedEndpointId(ep.id);
    setOpenTabs((prev) => openPostmanTab(prev, colId, ep.id));
    onSyncSelection?.(colId, ep.id);
  };

  const handleCloseTab = (e: React.MouseEvent, tabKey: string) => {
    e.stopPropagation();
    const { tabs, nextActive } = closePostmanTab(openTabs, tabKey, activeTabKey);
    setOpenTabs(tabs);
    if (nextActive && nextActive.key !== activeTabKey) {
      if (nextActive.collectionId !== activeCollection.id) {
        handleSelectCollection(nextActive.collectionId, nextActive.endpointId);
      } else {
        setSelectedEndpointId(nextActive.endpointId);
        onSyncSelection?.(nextActive.collectionId, nextActive.endpointId);
      }
    }
  };

  const handleCreateNewRequest = () => {
    const newId = `custom-req-${Date.now().toString(36)}`;
    const newEp: PostmanEndpointSpec = {
      id: newId,
      collectionId: activeCollection.id,
      method: 'GET',
      path: '/v1/health',
      scope: 'custom:request',
      rateLimit: 'Custom',
      title: {
        en: ui.newRequestTitle,
        'zh-CN': ui.newRequestTitle,
        ja: ui.newRequestTitle,
        es: ui.newRequestTitle,
      },
      summary: {
        en: 'Custom scratchpad request',
        'zh-CN': '自定义接口调试请求',
        ja: 'カスタムリクエスト',
        es: 'Petición personalizada',
      },
      params: [],
      responseFields: [],
      isCustom: true,
    };

    setCustomEndpoints((prev) => [newEp, ...prev]);
    if (activeCollection.isCustom) {
      setCustomCollections((prev) =>
        prev.map((c) =>
          c.id === activeCollection.id
            ? { ...c, endpointIds: [newId, ...c.endpointIds] }
            : c,
        ),
      );
    } else {
      // Attach to a dedicated Custom Scratchpad collection or append clone reference
      const scratchColId = 'col-custom-scratchpad';
      setCustomCollections((prev) => {
        const existingScratch = prev.find((c) => c.id === scratchColId);
        if (existingScratch) {
          return prev.map((c) =>
            c.id === scratchColId
              ? { ...c, endpointIds: [newId, ...c.endpointIds] }
              : c,
          );
        }
        const scratchCol: PostmanCollectionSpec = {
          id: scratchColId,
          slug: scratchColId,
          publisher: 'Workspace',
          verified: true,
          authScheme: 'Bearer',
          openApiVersion: '3.1.0',
          baseUrl: effectiveBaseUrl,
          forksCount: 0,
          watchersCount: 1,
          latencyMs: 50,
          uptimePct: 99.9,
          updatedAgo: { en: 'Just now', 'zh-CN': '刚刚', ja: 'たった今', es: 'Ahora' },
          tags: ['Custom'],
          name: {
            en: 'My Scratchpad Collection',
            'zh-CN': '我的调试集合',
            ja: 'マイコレクション',
            es: 'Mi Colección',
          },
          description: {
            en: 'Saved custom requests and imported endpoints.',
            'zh-CN': '保存的自定义调试接口与导入请求集合。',
            ja: '保存したカスタムリクエスト。',
            es: 'Peticiones personalizadas guardadas.',
          },
          environments: activeCollection.environments,
          defaultHeaders: { 'Content-Type': 'application/json' },
          sampleAssertions: activeCollection.sampleAssertions,
          endpointIds: [newId],
          isCustom: true,
        };
        return [scratchCol, ...prev];
      });
      setSelectedCollectionId(scratchColId);
      setExpandedCollections((prev) => ({ ...prev, [scratchColId]: true }));
      const nextKey = makePostmanTabKey(scratchColId, newId);
      setTabDrafts((prev) => ({
        ...prev,
        [nextKey]: createInitialDraft(
          activeCollection,
          newEp,
          envVarsMap,
          activeEnv?.label[locale] ?? 'Production',
          effectiveBaseUrl,
          locale,
        ),
      }));
      setSelectedEndpointId(newId);
      setOpenTabs((prev) => openPostmanTab(prev, scratchColId, newId));
      return;
    }

    const nextKey = makePostmanTabKey(activeCollection.id, newId);
    setTabDrafts((prev) => ({
      ...prev,
      [nextKey]: createInitialDraft(
        activeCollection,
        newEp,
        envVarsMap,
        activeEnv?.label[locale] ?? 'Production',
        effectiveBaseUrl,
        locale,
      ),
    }));
    setSelectedEndpointId(newId);
    setOpenTabs((prev) => openPostmanTab(prev, activeCollection.id, newId));
  };

  const handleSaveCurrentTab = () => {
    const updatedEp: PostmanEndpointSpec = {
      ...activeEndpoint,
      method: activeDraft.method,
      defaultBodyRaw: activeDraft.bodyDraft,
      defaultPreRequestScript: activeDraft.preRequestScript,
      defaultTestScript: activeDraft.testScript,
      customHeaders: activeHeadersMap,
    };
    setCustomEndpoints((prev) => {
      const idx = prev.findIndex((e) => e.id === updatedEp.id);
      if (idx >= 0) return prev.map((e, i) => (i === idx ? updatedEp : e));
      return [updatedEp, ...prev];
    });
    updateActiveDraft((prev) => ({ ...prev, dirty: false }));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  saveDraftRef.current = handleSaveCurrentTab;

  // Keyboard Ctrl/Cmd+S inside workbench saves draft cleanly without listener thrashing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveDraftRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dismiss Env Quick-Look popover on outside click or Escape
  useEffect(() => {
    if (!showEnvQuickLook) return;
    const onMouseDown = (ev: MouseEvent) => {
      if (envQuickLookRef.current && !envQuickLookRef.current.contains(ev.target as Node)) {
        setShowEnvQuickLook(false);
      }
    };
    const onEscape = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setShowEnvQuickLook(false);
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onEscape);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onEscape);
    };
  }, [showEnvQuickLook]);

  const handleSendApiRequest = async () => {
    if (isSending) {
      abortControllerRef.current?.abort();
      setIsSending(false);
      return;
    }

    setIsSending(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // 1. Run Pre-request script against envVarsMap
    const preRun = runPreRequestScript(activeDraft.preRequestScript, envVarsMap);
    const effectiveEnv = preRun.nextEnvVars;
    if (preRun.logs.length > 0) {
      setEnvVarRows(Object.entries(effectiveEnv).map(([key, value]) => ({ key, value })));
    }

    const requestUrl = buildResolvedRequestUrl(
      activeEndpoint,
      effectiveBaseUrl,
      activeDraft.paramRows,
      effectiveEnv,
      {
        urlTemplateOverride: activeDraft.urlTemplate,
        methodOverride: activeDraft.method,
        authConfig: activeDraft.authConfig,
      },
    );

    const resolvedHeaders: Record<string, string> = {};
    for (const row of activeDraft.headerRows) {
      if (row.enabled && row.key.trim()) {
        resolvedHeaders[row.key.trim()] = interpolateTemplateVariables(row.value, effectiveEnv);
      }
    }

    let result: PostmanInvocationResult;
    if (activeDraft.executionMode === 'live') {
      result = await executeLiveHttpCall({
        method: activeDraft.method,
        url: requestUrl,
        headers: resolvedHeaders,
        body: activeDraft.bodyDraft,
        bodyMode: activeDraft.bodyMode,
        rawFormat: activeDraft.rawFormat,
        formRows: activeDraft.formRows,
        authConfig: {
          ...activeDraft.authConfig,
          token: interpolateTemplateVariables(activeDraft.authConfig.token, effectiveEnv),
        },
        locale,
        signal: controller.signal,
      });
    } else {
      result = simulateApiEndpointCall(
        activeEndpoint,
        toEnabledParamMap(activeDraft.paramRows, effectiveEnv),
        locale,
        {
          baseUrl: effectiveBaseUrl,
          urlOverride: requestUrl,
          methodOverride: activeDraft.method,
          envName: activeEnv?.label[locale],
          headers: resolvedHeaders,
          customBodyJson: activeDraft.bodyDraft,
          bodyMode: activeDraft.bodyMode,
          rawFormat: activeDraft.rawFormat,
          formRows: activeDraft.formRows,
          authConfig: {
            ...activeDraft.authConfig,
            token: interpolateTemplateVariables(activeDraft.authConfig.token, effectiveEnv),
          },
          queryParams: activeDraft.paramRows,
        },
      );
    }

    // 2. Run Post-response Test Scripts
    const tested = runPostResponseTests({
      collection: activeCollection,
      statusCode: result.statusCode,
      latencyMs: result.latencyMs,
      responsePayloadJson: result.responsePayloadJson,
      responseHeaders: result.responseHeaders,
      customTestScript: activeDraft.testScript,
      envVars: effectiveEnv,
      locale,
    });

    if (Object.keys(tested.nextEnvVars).length !== Object.keys(effectiveEnv).length ||
        Object.entries(tested.nextEnvVars).some(([k, v]) => effectiveEnv[k] !== v)) {
      setEnvVarRows(Object.entries(tested.nextEnvVars).map(([key, value]) => ({ key, value })));
    }

    const updatedDraft: TabDraftState = {
      ...activeDraft,
      result,
      assertions: tested.summary,
    };

    updateActiveDraft(() => updatedDraft);

    const historyEntry: ApiHistoryEntry = {
      id: `${activeEndpoint.id}-${Date.now()}`,
      collectionId: activeCollection.id,
      endpointId: activeEndpoint.id,
      method: activeDraft.method,
      resolvedUrl: requestUrl,
      statusCode: result.statusCode,
      statusText: result.statusText,
      latencyMs: result.latencyMs,
      timestamp: formatClockTime(),
      draft: updatedDraft,
    };
    setApiHistory((prev) => [historyEntry, ...prev].slice(0, 30));
    setIsSending(false);
  };

  const handleReplayApiHistory = (entry: ApiHistoryEntry) => {
    const key = makePostmanTabKey(entry.collectionId, entry.endpointId);
    setSelectedCollectionId(entry.collectionId);
    setExpandedCollections((prev) => ({ ...prev, [entry.collectionId]: true }));
    setSelectedEndpointId(entry.endpointId);
    setOpenTabs((prev) => openPostmanTab(prev, entry.collectionId, entry.endpointId));
    setTabDrafts((prev) => ({ ...prev, [key]: entry.draft }));
    onSyncSelection?.(entry.collectionId, entry.endpointId);
  };

  const handleImportText = (rawText: string): boolean => {
    const asCollection = importPostmanCollectionJson(rawText);
    if (asCollection) {
      setCustomCollections((prev) => [asCollection.collection, ...prev]);
      setCustomEndpoints((prev) => [...asCollection.endpoints, ...prev]);
      if (asCollection.envVars && Object.keys(asCollection.envVars).length > 0) {
        setEnvVarRows((prev) => {
          const map = new Map(prev.map((r) => [r.key, r.value]));
          for (const [k, v] of Object.entries(asCollection.envVars ?? {})) {
            if (k === 'baseUrl') map.set('base_url', v);
            else map.set(k, v);
          }
          return Array.from(map.entries()).map(([key, value]) => ({ key, value }));
        });
      }
      const firstEp = asCollection.endpoints[0];
      const nextKey = makePostmanTabKey(asCollection.collection.id, firstEp.id);
      setTabDrafts((prev) => ({
        ...prev,
        [nextKey]: createInitialDraft(
          asCollection.collection,
          firstEp,
          envVarsMap,
          'Production',
          asCollection.collection.baseUrl,
          locale,
        ),
      }));
      setSelectedCollectionId(asCollection.collection.id);
      setExpandedCollections((prev) => ({ ...prev, [asCollection.collection.id]: true }));
      setSelectedEndpointId(firstEp.id);
      setOpenTabs((prev) => openPostmanTab(prev, asCollection.collection.id, firstEp.id));
      return true;
    }

    const parsedCurl = parseCurlCommand(rawText);
    if (parsedCurl) {
      const curlId = `curl-${Date.now().toString(36)}`;
      let pathPart = '/v1/imported';
      try {
        if (/^https?:\/\//i.test(parsedCurl.url)) {
          pathPart = new URL(parsedCurl.url).pathname || '/';
        } else {
          pathPart = parsedCurl.url;
        }
      } catch {
        pathPart = parsedCurl.url;
      }

      const curlEp: PostmanEndpointSpec = {
        id: curlId,
        collectionId: activeCollection.id,
        method: parsedCurl.method,
        path: pathPart,
        scope: 'imported:curl',
        rateLimit: 'Custom',
        title: {
          en: `cURL ${parsedCurl.method} ${pathPart}`,
          'zh-CN': `cURL ${parsedCurl.method} ${pathPart}`,
          ja: `cURL ${parsedCurl.method} ${pathPart}`,
          es: `cURL ${parsedCurl.method} ${pathPart}`,
        },
        summary: {
          en: parsedCurl.url,
          'zh-CN': parsedCurl.url,
          ja: parsedCurl.url,
          es: parsedCurl.url,
        },
        params: parsedCurl.queryParams.map((q) => ({
          name: q.name,
          type: 'string',
          required: false,
          defaultValue: q.value,
          description: {
            en: 'Imported from cURL',
            'zh-CN': '从 cURL 导入的参数',
            ja: 'cURL からインポート',
            es: 'Importado desde cURL',
          },
        })),
        responseFields: [],
        isCustom: true,
      };

      const paramRows: PostmanKeyValueRow[] = parsedCurl.queryParams.map((q) => ({
        name: q.name,
        value: q.value,
        type: 'string',
        required: false,
        enabled: true,
        custom: true,
        paramIn: 'query',
        description: {
          en: 'Imported query parameter',
          'zh-CN': '导入的查询参数',
          ja: 'インポートクエリ',
          es: 'Parámetro importado',
        },
      }));

      const fullUrlTemplate = syncUrlWithQueryParams(parsedCurl.url, paramRows);
      const colId = activeCollection.id;
      const nextKey = makePostmanTabKey(colId, curlId);
      const sim = simulateApiEndpointCall(curlEp, {}, locale, {
        urlOverride: fullUrlTemplate,
        methodOverride: parsedCurl.method,
        headers: Object.fromEntries(parsedCurl.headers.map((h) => [h.key, h.value])),
        customBodyJson: parsedCurl.bodyRaw,
        bodyMode: parsedCurl.bodyMode,
        rawFormat: parsedCurl.rawFormat,
        formRows: parsedCurl.formRows,
        authConfig: parsedCurl.auth,
        queryParams: paramRows,
      });

      const tested = runPostResponseTests({
        collection: activeCollection,
        statusCode: sim.statusCode,
        latencyMs: sim.latencyMs,
        responsePayloadJson: sim.responsePayloadJson,
        responseHeaders: sim.responseHeaders,
        envVars: envVarsMap,
        locale,
      });

      setCustomEndpoints((prev) => [curlEp, ...prev]);
      if (activeCollection.isCustom) {
        setCustomCollections((prev) =>
          prev.map((c) =>
            c.id === colId ? { ...c, endpointIds: [curlId, ...c.endpointIds] } : c,
          ),
        );
      } else {
        setCustomCollections((prev) => {
          const scratchId = 'col-custom-scratchpad';
          const exists = prev.find((c) => c.id === scratchId);
          if (exists) {
            return prev.map((c) =>
              c.id === scratchId ? { ...c, endpointIds: [curlId, ...c.endpointIds] } : c,
            );
          }
          return [
            {
              ...activeCollection,
              id: scratchId,
              slug: scratchId,
              publisher: 'Imported',
              name: {
                en: 'Imported & Scratchpad',
                'zh-CN': '导入与自定义集合',
                ja: 'インポートコレクション',
                es: 'Importado y Borradores',
              },
              endpointIds: [curlId],
              isCustom: true,
            },
            ...prev,
          ];
        });
      }

      const targetColId = activeCollection.isCustom ? colId : 'col-custom-scratchpad';
      const targetTabKey = makePostmanTabKey(targetColId, curlId);
      setTabDrafts((prev) => ({
        ...prev,
        [targetTabKey]: {
          method: parsedCurl.method,
          urlTemplate: fullUrlTemplate,
          paramRows,
          headerRows: parsedCurl.headers.length
            ? parsedCurl.headers
            : [{ key: 'Content-Type', value: 'application/json', enabled: true }],
          bodyMode: parsedCurl.bodyMode,
          rawFormat: parsedCurl.rawFormat,
          bodyDraft: parsedCurl.bodyRaw || '{}',
          formRows: parsedCurl.formRows.length
            ? parsedCurl.formRows
            : [{ key: 'key', value: 'value', fieldType: 'text', enabled: true }],
          authConfig: parsedCurl.auth,
          preRequestScript: '',
          testScript: buildDefaultTestScript(activeCollection),
          executionMode: 'sandbox',
          result: sim,
          assertions: tested.summary,
          dirty: false,
        },
      }));
      void nextKey;
      setSelectedCollectionId(targetColId);
      setExpandedCollections((prev) => ({ ...prev, [targetColId]: true }));
      setSelectedEndpointId(curlId);
      setOpenTabs((prev) => openPostmanTab(prev, targetColId, curlId));
      return true;
    }

    return false;
  };

  // Drag splitter between Request & Response panes
  const startSplitDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = splitContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const onMove = (ev: MouseEvent) => {
      const relativeY = ev.clientY - rect.top;
      const pct = Math.min(70, Math.max(28, Math.round((relativeY / rect.height) * 100)));
      setSplitTopPct(snapSplitPct(pct));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleBeautifyBody = () => {
    const checked = formatPrettyJson(activeDraft.bodyDraft);
    if (checked.valid) {
      updateActiveDraft((prev) => ({ ...prev, bodyDraft: checked.formatted, dirty: true }));
    }
  };

  const handleExportPostman = () => {
    triggerPostmanCollectionExport(activeCollection, allEndpoints, effectiveBaseUrl);
    setExportConfirmed(true);
    window.setTimeout(() => setExportConfirmed(false), 2500);
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const codeSnippet = formatBrandText(
    buildApiEndpointSnippet(activeEndpoint, apiLang, activeParamsMap, {
      baseUrl: effectiveBaseUrl,
      urlOverride: resolvedRequestUrl,
      methodOverride: activeDraft.method,
      headers: activeHeadersMap,
      customBodyJson: activeDraft.bodyDraft,
      bodyMode: activeDraft.bodyMode,
      rawFormat: activeDraft.rawFormat,
      formRows: activeDraft.formRows,
      authConfig: {
        ...activeDraft.authConfig,
        token: interpolateTemplateVariables(activeDraft.authConfig.token, envVarsMap),
      },
      queryParams: activeDraft.paramRows,
    }),
  );

  const isForked = forkedCollectionIds.includes(activeCollection.id);
  const isWatched = watchedCollectionIds.includes(activeCollection.id);

  const rawResponseBody = (() => {
    const formatted = formatBrandText(activeDraft.result.responsePayloadJson);
    try {
      return JSON.stringify(JSON.parse(formatted));
    } catch {
      return formatted;
    }
  })();

  const displayedPrettyBody = useMemo(() => {
    const full = formatBrandText(activeDraft.result.responsePayloadJson);
    const q = responseFilter.trim().toLowerCase();
    if (!q) return full;
    return full
      .split('\n')
      .filter((line) => line.toLowerCase().includes(q))
      .join('\n');
  }, [activeDraft.result.responsePayloadJson, responseFilter, formatBrandText]);

  const previewResponseEntries = (() => {
    try {
      const parsed = JSON.parse(formatBrandText(activeDraft.result.responsePayloadJson)) as Record<
        string,
        unknown
      >;
      return Object.entries(parsed);
    } catch {
      return [] as [string, unknown][];
    }
  })();

  const statusColorClass =
    activeDraft.result.statusCode >= 200 && activeDraft.result.statusCode < 300
      ? 'text-[#34D399]'
      : activeDraft.result.statusCode >= 400 || activeDraft.result.statusCode === 0
      ? 'text-[#F87171]'
      : 'text-[#FBBF24]';

  const explorerContent = (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* Compact Explorer Tabs inside Sidebar */}
      <div
        role="tablist"
        aria-label={ui.explorerTabs.collections}
        className="grid grid-cols-3 border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] bg-[#F8FAFF] dark:bg-[#0B162D] shrink-0"
      >
        {(['collections', 'environments', 'history'] as ExplorerTabId[]).map((tabId) => {
          const active = explorerTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              data-testid={`api-explorer-tab-${tabId}`}
              aria-selected={active}
              onClick={() => setExplorerTab(tabId)}
              className={`py-2 px-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums border-b-2 ${
                active
                  ? 'border-[#2563EB] text-[#1D4ED8] dark:text-[#7DD3FC] bg-white dark:bg-[#0E1C36]'
                  : 'border-transparent text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
              }`}
            >
              {ui.explorerTabs[tabId]}
              {tabId === 'history' && apiHistory.length > 0 ? ` (${apiHistory.length})` : ''}
            </button>
          );
        })}
      </div>

      {explorerTab === 'collections' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="p-2 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] space-y-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="api-new-request-btn"
                onClick={handleCreateNewRequest}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#1D4ED8] dark:text-[#7DD3FC] border border-[#2563EB]/20 dark:border-[#38BDF8]/25 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>{ui.newRequestBtn}</span>
              </button>
              <button
                type="button"
                data-testid="api-explorer-import-btn"
                onClick={() => setShowImportModal(true)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white border border-[#0B1B36]/[0.08] dark:border-white/[0.09] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>{ui.importBtn}</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#4B6488] dark:text-[#93ACD3] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                data-testid="api-workbench-explorer-search"
                value={apiQuery}
                onChange={(e) => setApiQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                aria-label={ui.searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white placeholder:text-[#7A91B5] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
              />
              {apiQuery && (
                <button
                  type="button"
                  onClick={() => setApiQuery('')}
                  aria-label={t.common.close}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {filteredCollections.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{ui.emptyCollections}</p>
            </div>
          ) : (
            <div
              ref={explorerScrollRef}
              className="flex-1 min-h-0 overflow-y-auto codex-scroll divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]"
            >
              {filteredCollections.map((col) => {
                const isColSelected = col.id === activeCollection.id;
                const isExpanded = Boolean(expandedCollections[col.id]);
                const endpointsForCol = col.endpointIds
                  .map((id) => allEndpoints.find((ep) => ep.id === id))
                  .filter((ep): ep is PostmanEndpointSpec => Boolean(ep));

                return (
                  <div key={col.id} className="transition-colors">
                    <button
                      type="button"
                      data-testid={`api-collection-card-${col.id}`}
                      aria-expanded={isExpanded}
                      onClick={() => {
                        if (isColSelected) {
                          setExpandedCollections((prev) => ({
                            ...prev,
                            [col.id]: !isExpanded,
                          }));
                        } else {
                          handleSelectCollection(col.id);
                        }
                      }}
                      className={`w-full text-left px-3 py-2 flex items-start gap-2 transition-colors cursor-pointer ${
                        isColSelected
                          ? 'bg-[#EAF1FE] dark:bg-[#14294F]'
                          : 'hover:bg-[#F5F9FF] dark:hover:bg-[#132445]'
                      }`}
                    >
                      <span className="mt-0.5 text-[#4B6488] dark:text-[#93ACD3] shrink-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B6488] dark:text-[#93ACD3]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#0B1B36] dark:text-[#E2ECFF] truncate">
                            {col.verified && (
                              <BadgeCheck className="w-3 h-3 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
                            )}
                            <span className="truncate">{col.publisher}</span>
                          </span>
                          <span className="font-mono shrink-0 tabular-nums">
                            {endpointsForCol.length}
                          </span>
                        </div>
                        <p
                          className={`text-xs font-semibold line-clamp-1 ${
                            isColSelected
                              ? 'text-[#1D4ED8] dark:text-[#7DD3FC]'
                              : 'text-[#0B1B36] dark:text-white'
                          }`}
                        >
                          {formatBrandText(col.name[locale])}
                        </p>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="bg-[#FAFBFD] dark:bg-[#091326] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.06] divide-y divide-[#0B1B36]/[0.04] dark:divide-white/[0.05]">
                        {endpointsForCol.map((endpoint) => {
                          const epSelected = isColSelected && endpoint.id === activeEndpoint.id;
                          return (
                            <button
                              key={endpoint.id}
                              type="button"
                              data-testid={`api-endpoint-item-${endpoint.id}`}
                              onClick={() => handleSelectEndpointInCollection(col.id, endpoint.id)}
                              className={`w-full text-left pl-7 pr-3 py-1.5 transition-colors cursor-pointer space-y-0.5 ${
                                epSelected
                                  ? 'bg-[#2563EB] text-white'
                                  : 'hover:bg-[#EEF4FF] dark:hover:bg-[#132445]'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`font-mono text-[10px] font-semibold w-10 shrink-0 ${
                                    epSelected
                                      ? 'text-white'
                                      : METHOD_TEXT_STYLES[endpoint.method] ??
                                        'text-[#2563EB] dark:text-[#38BDF8]'
                                  }`}
                                >
                                  {endpoint.method}
                                </span>
                                <span
                                  className={`text-xs font-medium truncate ${
                                    epSelected ? 'text-white' : 'text-[#0B1B36] dark:text-[#E2ECFF]'
                                  }`}
                                >
                                  {endpoint.title[locale]}
                                </span>
                              </div>
                              <p
                                className={`pl-11.5 font-mono text-[10px] truncate ${
                                  epSelected
                                    ? 'text-white/85'
                                    : 'text-[#5D7599] dark:text-[#8FB0DF]'
                                }`}
                              >
                                {endpoint.path}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {explorerTab === 'environments' && (
        <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {ui.envVarHeading}
            </span>
            <button
              type="button"
              onClick={() =>
                setEnvVarRows(
                  buildDefaultEnvVars(activeEnv?.baseUrl ?? activeCollection.baseUrl),
                )
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{ui.resetEnvBtn}</span>
            </button>
          </div>

          <div className="space-y-2">
            {envVarRows.map((row, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-2 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={row.key}
                    aria-label={ui.keyCol}
                    onChange={(e) =>
                      setEnvVarRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, key: e.target.value } : r)),
                      )
                    }
                    className="w-full bg-transparent text-[11px] font-mono font-semibold text-[#2563EB] dark:text-[#7DD3FC] focus:outline-none"
                  />
                  <span className="text-[10px] font-mono text-[#5D7599] shrink-0">
                    {`{{${row.key}}}`}
                  </span>
                  {envVarRows.length > 1 && (
                    <button
                      type="button"
                      aria-label={`${ui.removeItemAria} ${row.key}`}
                      onClick={() => setEnvVarRows((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-0.5 text-[#5D7599] hover:text-[#DC2626] dark:text-[#8FB0DF] dark:hover:text-[#F87171] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={row.value}
                  aria-label={row.key || ui.valueCol}
                  onChange={(e) =>
                    setEnvVarRows((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r)),
                    )
                  }
                  className="w-full px-2 py-1 rounded bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.08] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setEnvVarRows((prev) => [...prev, { key: 'custom_var', value: 'value' }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{ui.addVariableBtn}</span>
          </button>
        </div>
      )}

      {explorerTab === 'history' && (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="px-3.5 py-2 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {ui.explorerTabs.history}
            </span>
            {apiHistory.length > 0 && (
              <button
                type="button"
                data-testid="api-clear-history-btn"
                onClick={() => setApiHistory([])}
                className="text-[11px] font-medium text-[#4B6488] hover:text-[#DC2626] dark:text-[#93ACD3] dark:hover:text-[#F87171] cursor-pointer"
              >
                {ui.clearHistoryBtn}
              </button>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto codex-scroll">
            {apiHistory.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <Clock className="w-5 h-5 text-[#7A91B5] mx-auto" />
                <p className="text-xs text-[#4B6488] dark:text-[#93ACD3]">{ui.emptyHistory}</p>
              </div>
            ) : (
              <div className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.07]">
                {apiHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`api-history-item-${item.id}`}
                    onClick={() => handleReplayApiHistory(item)}
                    className="w-full text-left px-3 py-2 hover:bg-[#F5F9FF] dark:hover:bg-[#132445] transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                      <span
                        className={`font-semibold ${
                          METHOD_TEXT_STYLES[item.method] ?? 'text-[#2563EB]'
                        }`}
                      >
                        {item.method} · {item.statusCode}
                      </span>
                      <span className="text-[#5D7599] dark:text-[#8FB0DF]">
                        {item.latencyMs}ms · {item.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#0B1B36] dark:text-[#E2ECFF] truncate">
                      {formatBrandText(item.resolvedUrl)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const rightCodeDrawerContent = (
    <div data-testid="api-code-drawer" className="space-y-3 text-xs font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0E1C36]">
          {API_SNIPPET_LANGS.map((langOpt) => (
            <button
              key={langOpt.id}
              type="button"
              onClick={() => setApiLang(langOpt.id)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                apiLang === langOpt.id
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#93ACD3] hover:text-white'
              }`}
            >
              {langOpt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleCopy('api-drawer-code', codeSnippet)}
          className="inline-flex items-center gap-1 text-[11px] text-[#7DD3FC] hover:text-white cursor-pointer"
        >
          {copiedKey === 'api-drawer-code' ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{copiedKey === 'api-drawer-code' ? ui.copiedBtn : ui.copySnippetBtn}</span>
        </button>
      </div>

      <pre className="rounded-xl bg-[#0B162D] border border-white/[0.07] p-3 whitespace-pre-wrap break-words overflow-x-auto leading-relaxed text-[#E2ECFF]">
        <code>{codeSnippet}</code>
      </pre>
    </div>
  );

  const badgeIconClass = 'w-4 h-4';

  return (
    <PostmanStudioShell
      mode="api"
      rootId="api-reference-console"
      rootTestId="api-reference-console"
      backHref={backHref}
      backLabel={ui.backToApiMarket}
      backTestId="api-back-to-cards"
      publisher={activeCollection.publisher}
      verified={activeCollection.verified}
      collectionOrPkgName={formatBrandText(activeCollection.name[locale])}
      onBackToMarket={onBackToMarket}
      onSwitchMode={(next) => {
        if (next === 'sdk') onSwitchToSdkStudio?.();
      }}
      onOpenHome={onOpenHome}
      onOpenSearch={onOpenSearch}
      onOpenWorkspaceSession={onOpenWorkspaceSession}
      headerRightControls={
        <>
          {/* Env Switcher + Quick-Look Eye */}
          <div ref={envQuickLookRef} className="relative inline-flex items-center gap-1">
            <label className="inline-flex items-center gap-1 text-xs text-[#4B6488] dark:text-[#93ACD3]">
              <Globe2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0 hidden sm:inline" />
              <select
                data-testid="api-env-select"
                aria-label={ui.environmentLabel}
                value={selectedEnvId}
                onChange={(e) => setSelectedEnvId(e.target.value as PostmanEnvironmentId)}
                className="px-2 py-1 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-medium text-[#0B1B36] dark:text-white cursor-pointer"
              >
                {activeCollection.environments.map((env) => (
                  <option key={env.id} value={env.id}>
                    {env.label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              data-testid="api-env-quicklook-btn"
              onClick={() => setShowEnvQuickLook((prev) => !prev)}
              aria-label={ui.envQuickLookLabel}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                showEnvQuickLook
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            {showEnvQuickLook && (
              <div
                data-testid="api-env-quicklook-popover"
                className="absolute right-0 top-full mt-1.5 w-72 rounded-xl bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.12] dark:border-white/[0.12] shadow-xl p-3 z-50 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#0B1B36] dark:text-white">
                  <span>
                    {ui.envVarHeading} · {activeEnv?.label[locale]}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowEnvQuickLook(false)}
                    aria-label={t.common.close}
                    className="text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1 max-h-52 overflow-y-auto codex-scroll">
                  {envVarRows.map((row, idx) => (
                    <div
                      key={`${row.key}-${idx}`}
                      className="grid grid-cols-[100px_1fr] gap-2 items-center text-[11px] font-mono border-b border-[#0B1B36]/[0.05] dark:border-white/[0.06] py-1"
                    >
                      <span className="text-[#2563EB] dark:text-[#7DD3FC] truncate">{row.key}</span>
                      <span className="text-[#0B1B36] dark:text-[#E2ECFF] truncate">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            data-testid="api-runner-open-btn"
            onClick={() => setShowRunnerModal(true)}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white border border-[#0B1B36]/[0.08] dark:border-white/[0.09] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3 h-3 text-[#059669] dark:text-[#34D399]" />
            <span>{ui.runCollectionBtn}</span>
          </button>

          <button
            type="button"
            data-testid="api-fork-btn"
            onClick={() => onToggleForkCollection(activeCollection.id)}
            className={`hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              isForked
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-white border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
            }`}
          >
            <GitFork className="w-3.5 h-3.5 shrink-0" />
            <span>{isForked ? ui.forkedAction : ui.forkAction}</span>
            <span>({(activeCollection.forksCount + (isForked ? 1 : 0)).toLocaleString()})</span>
          </button>

          <button
            type="button"
            data-testid="api-watch-btn"
            onClick={() => onToggleWatchCollection(activeCollection.id)}
            className={`hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              isWatched
                ? 'bg-[#1E3A8A] text-white border-[#38BDF8]/40'
                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#0B1B36] dark:text-white border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>{isWatched ? ui.watchingAction : ui.watchAction}</span>
          </button>

          <button
            type="button"
            data-testid="api-export-postman-btn"
            onClick={handleExportPostman}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#2563EB] dark:text-[#7DD3FC] border border-[#2563EB]/20 dark:border-[#38BDF8]/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            {exportConfirmed ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {exportConfirmed ? ui.exportedPostmanMsg : ui.exportPostmanBtn}
            </span>
          </button>
        </>
      }
      railItems={[
        {
          id: 'collections',
          label: ui.explorerTabs.collections,
          icon: <FolderKanban className={badgeIconClass} />,
        },
        {
          id: 'environments',
          label: ui.explorerTabs.environments,
          icon: <SlidersHorizontal className={badgeIconClass} />,
        },
        {
          id: 'history',
          label: ui.explorerTabs.history,
          icon: <Clock className={badgeIconClass} />,
          badge: apiHistory.length,
        },
      ]}
      activeRailId={explorerTab}
      onSelectRail={(id) => setExplorerTab(id as ExplorerTabId)}
      explorerContent={explorerContent}
      rightDrawerOpen={showCodeDrawer}
      rightDrawerTitle={ui.codeSnippetsTitle}
      onCloseRightDrawer={() => setShowCodeDrawer(false)}
      rightDrawerContent={rightCodeDrawerContent}
    >
      {/* Postman Open Request Tabs Strip */}
      <div
        role="tablist"
        aria-label={ui.openTabsAria}
        data-testid="api-open-tabs"
        className="h-9 shrink-0 bg-[#F8FAFF] dark:bg-[#091428] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex items-center justify-between px-2 gap-1"
      >
        <div className="flex-1 min-w-0 flex items-center overflow-x-auto codex-scroll gap-1">
          {openTabs.map((tab) => {
            const ep = allEndpoints.find((e) => e.id === tab.endpointId);
            if (!ep) return null;
            const active = tab.key === activeTabKey;
            const draftForTab = tabDrafts[tab.key];
            const displayMethod = draftForTab?.method ?? ep.method;
            const isDirty = Boolean(draftForTab?.dirty);
            return (
              <div
                key={tab.key}
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectEndpointInCollection(tab.collectionId, tab.endpointId)}
                className={`group h-7 px-2.5 rounded-md flex items-center gap-1.5 text-[11px] transition-colors cursor-pointer shrink-0 max-w-[220px] border ${
                  active
                    ? 'bg-white dark:bg-[#0E1C36] border-[#2563EB]/35 dark:border-[#38BDF8]/35 text-[#0B1B36] dark:text-white shadow-xs'
                    : 'border-transparent text-[#4B6488] dark:text-[#93ACD3] hover:bg-white/70 dark:hover:bg-[#0E1C36]/70'
                }`}
              >
                <span
                  className={`font-mono font-semibold text-[10px] shrink-0 ${
                    METHOD_TEXT_STYLES[displayMethod] ?? 'text-[#2563EB]'
                  }`}
                >
                  {displayMethod}
                </span>
                <span className="truncate font-medium">{ep.title[locale]}</span>
                {isDirty && (
                  <span
                    title={ui.unsavedLabel}
                    className="w-1.5 h-1.5 rounded-full bg-[#D97706] dark:bg-[#FBBF24] shrink-0"
                  />
                )}
                {openTabs.length > 1 && (
                  <button
                    type="button"
                    aria-label={`${ui.closeTabAria} ${ep.title[locale]}`}
                    onClick={(e) => handleCloseTab(e, tab.key)}
                    className="p-0.5 rounded opacity-60 group-hover:opacity-100 hover:bg-[#E5EEFE] dark:hover:bg-[#142647] cursor-pointer shrink-0"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            data-testid="api-new-tab-btn"
            onClick={handleCreateNewRequest}
            aria-label={ui.newRequestBtn}
            className="h-6 w-6 rounded-md inline-flex items-center justify-center text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white hover:bg-[#E5EEFE] dark:hover:bg-[#142647] cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {openTabs.length > 1 && (
          <button
            type="button"
            onClick={() => setOpenTabs((prev) => closeOtherPostmanTabs(prev, activeTabKey))}
            className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10.5px] font-medium text-[#5D7599] hover:text-[#0B1B36] dark:text-[#8FB0DF] dark:hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            {ui.closeOtherTabsBtn}
          </button>
        )}
      </div>

      {/* Collapsible Collection Documentation Overview Strip */}
      {showCollectionOverview && (
        <div className="shrink-0 bg-[#F5F9FF] dark:bg-[#0D1A33] border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] px-4 py-2.5 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#0B1B36] dark:text-white">
              {formatBrandText(activeCollection.name[locale])}
            </h3>
            <span className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
              {activeCollection.authScheme} · OpenAPI {activeCollection.openApiVersion} ·{' '}
              {activeCollection.updatedAgo[locale]}
            </span>
          </div>
          <p className="text-xs text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
            {formatBrandText(activeCollection.description[locale])}
          </p>
        </div>
      )}

      {/* Compact Postman Request Summary + Interactive Method/URL Bar */}
      <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-[#0B1B36]/[0.07] dark:border-white/[0.08] space-y-2 bg-white dark:bg-[#0D192E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm font-semibold tracking-tight text-[#0B1B36] dark:text-white truncate">
              {activeEndpoint.title[locale]}
            </h1>
            <span className="hidden md:inline text-[11px] font-mono text-[#5D7599] dark:text-[#8FB0DF] truncate">
              {activeEndpoint.scope} · {activeEndpoint.rateLimit}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Execution Mode Switch: Sandbox vs Live HTTP */}
            <div
              role="group"
              aria-label={ui.executionModeLabel}
              className="inline-flex items-center p-0.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09]"
            >
              {(['sandbox', 'live'] as PostmanExecutionMode[]).map((modeOpt) => (
                <button
                  key={modeOpt}
                  type="button"
                  data-testid={`api-exec-mode-${modeOpt}`}
                  onClick={() => updateActiveDraft((prev) => ({ ...prev, executionMode: modeOpt }))}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeDraft.executionMode === modeOpt
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                  }`}
                >
                  {modeOpt === 'sandbox' ? ui.modeSandbox : ui.modeLive}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="api-save-request-btn"
              onClick={handleSaveCurrentTab}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#0B1B36] dark:text-white border border-[#0B1B36]/[0.08] dark:border-white/[0.09] cursor-pointer whitespace-nowrap shrink-0"
            >
              {savedNotice ? <Check className="w-3 h-3 text-[#059669] dark:text-[#34D399]" /> : <Save className="w-3 h-3" />}
              <span>{savedNotice ? ui.savedBtn : ui.saveBtn}</span>
            </button>

            <button
              type="button"
              data-testid="api-overview-toggle"
              onClick={() => setShowCollectionOverview((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap border shrink-0 ${
                showCollectionOverview
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] border-[#0B1B36]/[0.08] dark:border-white/[0.09]'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>{ui.overviewBtn}</span>
            </button>
          </div>
        </div>

        {/* Editable Method + URL Input + Send / Cancel / Code */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 p-1 rounded-xl bg-[#F5F9FF] dark:bg-[#081224] border border-[#0B1B36]/[0.08] dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <select
              data-testid="api-method-select"
              aria-label="HTTP Method"
              value={activeDraft.method}
              onChange={(e) => {
                const nextMethod = e.target.value as PostmanHttpMethod;
                updateActiveDraft((prev) => ({
                  ...prev,
                  method: nextMethod,
                  bodyMode:
                    nextMethod === 'GET' || nextMethod === 'HEAD'
                      ? 'none'
                      : prev.bodyMode === 'none'
                      ? 'raw'
                      : prev.bodyMode,
                  dirty: true,
                }));
              }}
              className={`px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] font-mono text-xs font-bold cursor-pointer shrink-0 focus:outline-none ${
                METHOD_TEXT_STYLES[activeDraft.method] ?? 'text-[#2563EB]'
              }`}
            >
              {HTTP_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <input
              type="text"
              data-testid="api-url-input"
              aria-label={ui.urlPlaceholder}
              placeholder={ui.urlPlaceholder}
              value={activeDraft.urlTemplate}
              onChange={(e) => handleUrlInputChange(e.target.value)}
              className="w-full min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0E1C36] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] text-xs font-mono text-[#0B1B36] dark:text-[#E2ECFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="api-reference-invoke-btn"
              onClick={handleSendApiRequest}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap ${
                isSending
                  ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
              }`}
            >
              {isSending ? <Square className="w-3 h-3" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isSending ? ui.cancelRequestBtn : ui.sendRequestBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('api-code', codeSnippet)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-[#0B1B36] dark:text-white hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedKey === 'api-code' ? (
                <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'api-code' ? ui.copiedBtn : ui.copySnippetBtn}</span>
            </button>

            <button
              type="button"
              data-testid="api-code-drawer-btn"
              onClick={() => setShowCodeDrawer((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                showCodeDrawer
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white dark:bg-[#142647] border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-[#0B1B36] dark:text-white hover:bg-[#E4EEFE] dark:hover:bg-[#1A315B]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{ui.codeDrawerBtn}</span>
            </button>
          </div>
        </div>

        {/* Live Resolved URL Preview */}
        <p
          data-testid="api-resolved-url"
          className="text-[11px] font-mono text-[#5D7599] dark:text-[#8FB0DF] truncate px-1"
        >
          {formatBrandText(resolvedRequestUrl)}
        </p>
      </div>

      {/* Main Split Request Builder + Resizable Divider + Bottom Response Dock */}
      <div
        ref={splitContainerRef}
        className="flex-1 min-h-0 min-w-0 flex flex-col overflow-y-auto lg:overflow-hidden"
      >
        {/* TOP PANE: Request Editor */}
        {!responseMaximized && (
          <div
            className={`min-h-[220px] lg:min-h-[160px] ${SPLIT_STEP_CLASSES[splitTopPct]} shrink-0 min-w-0 flex flex-col border-b border-[#0B1B36]/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#0D192E]`}
          >
            <div className="px-3 sm:px-4 py-1.5 border-b border-[#0B1B36]/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-1">
                {(['params', 'headers', 'body', 'auth', 'tests', 'schema'] as RequestTabId[]).map(
                  (tab) => {
                    const countSuffix =
                      tab === 'params'
                        ? ` (${activeDraft.paramRows.filter((r) => r.enabled).length})`
                        : tab === 'headers'
                        ? ` (${activeDraft.headerRows.filter((r) => r.enabled).length})`
                        : tab === 'tests'
                        ? ` (${activeDraft.assertions.total})`
                        : '';
                    return (
                      <button
                        key={tab}
                        type="button"
                        data-testid={`api-req-tab-${tab}`}
                        onClick={() => setRequestTab(tab)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                          requestTab === tab
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:bg-[#F3F7FF] dark:hover:bg-[#142647] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {ui.requestTabs[tab]}
                        {countSuffix}
                      </button>
                    );
                  },
                )}
              </div>

              <p className="text-[11px] font-mono text-[#2563EB] dark:text-[#38BDF8] tabular-nums">
                {ui.assertionsSummary
                  .replace('{passed}', String(activeDraft.assertions.passed))
                  .replace('{total}', String(activeDraft.assertions.total))}
              </p>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3 sm:px-4">
              {requestTab === 'params' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                      {ui.queryParamsHeading}
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] font-semibold">
                          <th className="py-1.5 px-3 w-8"></th>
                          <th className="py-1.5 px-3">{ui.keyCol}</th>
                          <th className="py-1.5 px-3">{ui.valueCol}</th>
                          <th className="py-1.5 px-3">{ui.typeCol}</th>
                          <th className="py-1.5 px-3 hidden xl:table-cell">{ui.descCol}</th>
                          <th className="py-1.5 px-3 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06]">
                        {activeDraft.paramRows.map((row, idx) => (
                          <tr key={idx} className={row.enabled ? '' : 'opacity-50'}>
                            <td className="py-1.5 px-3">
                              <input
                                type="checkbox"
                                checked={row.enabled}
                                aria-label={`${ui.toggleItemAria} ${row.name}`}
                                onChange={(e) => updateParamRow(idx, { enabled: e.target.checked })}
                                className="accent-[#2563EB] cursor-pointer"
                              />
                            </td>
                            <td className="py-1.5 px-3 font-mono font-medium text-[#0B1B36] dark:text-[#E2ECFF] whitespace-nowrap">
                              {row.custom ? (
                                <input
                                  type="text"
                                  value={row.name}
                                  placeholder={ui.paramKeyPlaceholder}
                                  onChange={(e) => updateParamRow(idx, { name: e.target.value })}
                                  className="w-32 px-2 py-1 rounded-md bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white"
                                />
                              ) : (
                                <>
                                  {row.name}
                                  {row.required && (
                                    <span className="text-[#DC2626] dark:text-[#F87171] ml-0.5">*</span>
                                  )}
                                </>
                              )}
                            </td>
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={row.value}
                                aria-label={row.name || ui.paramValPlaceholder}
                                placeholder={ui.paramValPlaceholder}
                                onChange={(e) => updateParamRow(idx, { value: e.target.value })}
                                className="w-full min-w-[110px] px-2.5 py-1 rounded-md bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                              />
                            </td>
                            <td className="py-1.5 px-3 font-mono text-[#4B6488] dark:text-[#93ACD3] whitespace-nowrap">
                              {row.paramIn === 'path' ? 'path' : row.paramIn === 'body' ? 'body' : row.type}
                            </td>
                            <td className="py-1.5 px-3 text-[#4B6488] dark:text-[#93ACD3] hidden xl:table-cell">
                              {row.description[locale]}
                            </td>
                            <td className="py-1.5 px-3 text-right">
                              <button
                                type="button"
                                aria-label={`${ui.removeItemAria} ${row.name}`}
                                onClick={() =>
                                  updateActiveDraft((prev) => {
                                    const filtered = prev.paramRows.filter((_, i) => i !== idx);
                                    return {
                                      ...prev,
                                      paramRows: filtered,
                                      urlTemplate: syncUrlWithQueryParams(prev.urlTemplate, filtered),
                                      dirty: true,
                                    };
                                  })
                                }
                                className="p-1 text-[#4B6488] hover:text-[#DC2626] dark:text-[#93ACD3] dark:hover:text-[#F87171] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    data-testid="api-add-param-btn"
                    onClick={() =>
                      updateActiveDraft((prev) => ({
                        ...prev,
                        paramRows: [
                          ...prev.paramRows,
                          {
                            name: '',
                            value: '',
                            type: 'string',
                            required: false,
                            enabled: true,
                            custom: true,
                            paramIn: 'query',
                            description: {
                              en: 'Custom query parameter',
                              'zh-CN': '自定义查询参数',
                              ja: 'カスタムクエリ',
                              es: 'Parámetro personalizado',
                            },
                          },
                        ],
                        dirty: true,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{ui.addParamBtn}</span>
                  </button>

                  {pathParamNames.length > 0 && (
                    <div className="pt-2 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.07] space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#4B6488] dark:text-[#93ACD3]">
                        {ui.pathVariablesHeading}: {pathParamNames.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {requestTab === 'headers' && (
                <div className="space-y-2.5">
                  {authPreview.headerName && (
                    <div className="rounded-lg bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-[#4B6488] dark:text-[#93ACD3]">
                        {ui.autoHeadersHeading}:
                      </span>
                      <span className="text-[#2563EB] dark:text-[#7DD3FC] truncate">
                        {authPreview.preview}
                      </span>
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-xl border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] font-semibold">
                          <th className="py-1.5 px-3 w-8"></th>
                          <th className="py-1.5 px-3">{ui.keyCol}</th>
                          <th className="py-1.5 px-3">{ui.valueCol}</th>
                          <th className="py-1.5 px-3 w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06]">
                        {activeDraft.headerRows.map((row, idx) => (
                          <tr key={idx} className={row.enabled ? '' : 'opacity-50'}>
                            <td className="py-1.5 px-3">
                              <input
                                type="checkbox"
                                checked={row.enabled}
                                aria-label={`${ui.toggleItemAria} ${row.key}`}
                                onChange={(e) =>
                                  updateActiveDraft((prev) => ({
                                    ...prev,
                                    headerRows: prev.headerRows.map((r, i) =>
                                      i === idx ? { ...r, enabled: e.target.checked } : r,
                                    ),
                                    dirty: true,
                                  }))
                                }
                                className="accent-[#2563EB] cursor-pointer"
                              />
                            </td>
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={row.key}
                                placeholder={ui.headerKeyPlaceholder}
                                onChange={(e) =>
                                  updateActiveDraft((prev) => ({
                                    ...prev,
                                    headerRows: prev.headerRows.map((r, i) =>
                                      i === idx ? { ...r, key: e.target.value } : r,
                                    ),
                                    dirty: true,
                                  }))
                                }
                                className="w-full px-2.5 py-1 rounded-md bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                              />
                            </td>
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={row.value}
                                placeholder={ui.headerValPlaceholder}
                                onChange={(e) =>
                                  updateActiveDraft((prev) => ({
                                    ...prev,
                                    headerRows: prev.headerRows.map((r, i) =>
                                      i === idx ? { ...r, value: e.target.value } : r,
                                    ),
                                    dirty: true,
                                  }))
                                }
                                className="w-full px-2.5 py-1 rounded-md bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                              />
                            </td>
                            <td className="py-1.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  updateActiveDraft((prev) => ({
                                    ...prev,
                                    headerRows: prev.headerRows.filter((_, i) => i !== idx),
                                    dirty: true,
                                  }))
                                }
                                aria-label={`${ui.removeItemAria} ${row.key}`}
                                className="p-1 text-[#4B6488] hover:text-[#DC2626] dark:text-[#93ACD3] dark:hover:text-[#F87171] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveDraft((prev) => ({
                          ...prev,
                          headerRows: [...prev.headerRows, { key: '', value: '', enabled: true }],
                          dirty: true,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{ui.addHeaderBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateActiveDraft((prev) => ({
                          ...prev,
                          headerRows: [
                            ...prev.headerRows,
                            { key: 'X-Request-ID', value: 'req_{{region}}', enabled: true },
                          ],
                          dirty: true,
                        }))
                      }
                      className="text-xs font-mono text-[#5D7599] dark:text-[#8FB0DF] hover:text-[#2563EB] dark:hover:text-[#7DD3FC] cursor-pointer"
                    >
                      + {ui.addPresetHeaderLabel} (X-Request-ID)
                    </button>
                  </div>
                </div>
              )}

              {requestTab === 'body' && (
                <div className="space-y-2 h-full flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['none', 'form-data', 'urlencoded', 'raw', 'binary'] as PostmanBodyMode[]).map(
                        (modeOpt) => (
                          <button
                            key={modeOpt}
                            type="button"
                            data-testid={`api-body-mode-${modeOpt}`}
                            onClick={() =>
                              updateActiveDraft((prev) => ({ ...prev, bodyMode: modeOpt, dirty: true }))
                            }
                            className={`px-2 py-0.5 rounded-md font-mono font-medium transition-colors cursor-pointer ${
                              activeDraft.bodyMode === modeOpt
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3]'
                            }`}
                          >
                            {ui.bodyModes[modeOpt]}
                          </button>
                        ),
                      )}

                      {activeDraft.bodyMode === 'raw' && (
                        <>
                          <select
                            aria-label="Raw body format"
                            value={activeDraft.rawFormat}
                            onChange={(e) =>
                              updateActiveDraft((prev) => ({
                                ...prev,
                                rawFormat: e.target.value as PostmanRawBodyFormat,
                                dirty: true,
                              }))
                            }
                            className="px-2 py-0.5 rounded-md bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] font-mono text-[11px] text-[#0B1B36] dark:text-white cursor-pointer"
                          >
                            <option value="json">JSON</option>
                            <option value="text">Text</option>
                            <option value="xml">XML</option>
                            <option value="html">HTML</option>
                          </select>

                          {activeDraft.rawFormat === 'json' && (
                            <span
                              className={`font-mono ${
                                bodyJsonCheck.valid
                                  ? 'text-[#059669] dark:text-[#34D399]'
                                  : 'text-[#DC2626] dark:text-[#F87171]'
                              }`}
                            >
                              {bodyJsonCheck.valid ? ui.validJsonLabel : ui.invalidJsonLabel}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {activeDraft.bodyMode === 'raw' && activeDraft.rawFormat === 'json' && (
                      <button
                        type="button"
                        data-testid="api-beautify-json-btn"
                        onClick={handleBeautifyBody}
                        className="px-2.5 py-0.5 rounded-md font-medium bg-[#F5F9FF] hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1A315B] text-[#2563EB] dark:text-[#7DD3FC] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] transition-colors cursor-pointer"
                      >
                        {ui.beautifyJsonBtn}
                      </button>
                    )}
                  </div>

                  {activeDraft.bodyMode === 'none' && (
                    <div className="p-6 text-center rounded-xl border border-dashed border-[#0B1B36]/[0.12] dark:border-white/[0.12] text-xs text-[#5D7599] dark:text-[#8FB0DF]">
                      {ui.rawBodyNoneHint}
                    </div>
                  )}

                  {(activeDraft.bodyMode === 'form-data' || activeDraft.bodyMode === 'urlencoded') && (
                    <div className="space-y-2">
                      <div className="overflow-x-auto rounded-xl border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-[#F5F9FF] dark:bg-[#142647] text-[#4B6488] dark:text-[#93ACD3] font-semibold">
                              <th className="py-1.5 px-3 w-8"></th>
                              <th className="py-1.5 px-3">{ui.keyCol}</th>
                              <th className="py-1.5 px-3">{ui.valueCol}</th>
                              {activeDraft.bodyMode === 'form-data' && (
                                <th className="py-1.5 px-3">{ui.typeCol}</th>
                              )}
                              <th className="py-1.5 px-3 w-8"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06]">
                            {activeDraft.formRows.map((row, idx) => (
                              <tr key={idx} className={row.enabled ? '' : 'opacity-50'}>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="checkbox"
                                    checked={row.enabled}
                                    aria-label={`${ui.toggleItemAria} ${row.key}`}
                                    onChange={(e) =>
                                      updateActiveDraft((prev) => ({
                                        ...prev,
                                        formRows: prev.formRows.map((r, i) =>
                                          i === idx ? { ...r, enabled: e.target.checked } : r,
                                        ),
                                        dirty: true,
                                      }))
                                    }
                                    className="accent-[#2563EB]"
                                  />
                                </td>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="text"
                                    value={row.key}
                                    placeholder={ui.paramKeyPlaceholder}
                                    onChange={(e) =>
                                      updateActiveDraft((prev) => ({
                                        ...prev,
                                        formRows: prev.formRows.map((r, i) =>
                                          i === idx ? { ...r, key: e.target.value } : r,
                                        ),
                                        dirty: true,
                                      }))
                                    }
                                    className="w-full px-2 py-1 rounded bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono"
                                  />
                                </td>
                                <td className="py-1.5 px-3">
                                  <input
                                    type="text"
                                    value={row.value}
                                    placeholder={ui.paramValPlaceholder}
                                    onChange={(e) =>
                                      updateActiveDraft((prev) => ({
                                        ...prev,
                                        formRows: prev.formRows.map((r, i) =>
                                          i === idx ? { ...r, value: e.target.value } : r,
                                        ),
                                        dirty: true,
                                      }))
                                    }
                                    className="w-full px-2 py-1 rounded bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono"
                                  />
                                </td>
                                {activeDraft.bodyMode === 'form-data' && (
                                  <td className="py-1.5 px-3">
                                    <select
                                      value={row.fieldType ?? 'text'}
                                      aria-label={ui.typeCol}
                                      onChange={(e) =>
                                        updateActiveDraft((prev) => ({
                                          ...prev,
                                          formRows: prev.formRows.map((r, i) =>
                                            i === idx
                                              ? { ...r, fieldType: e.target.value as 'text' | 'file' }
                                              : r,
                                          ),
                                          dirty: true,
                                        }))
                                      }
                                      className="px-2 py-1 rounded bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs"
                                    >
                                      <option value="text">{ui.formFieldTypeText}</option>
                                      <option value="file">{ui.formFieldTypeFile}</option>
                                    </select>
                                  </td>
                                )}
                                <td className="py-1.5 px-3 text-right">
                                  <button
                                    type="button"
                                    aria-label={`${ui.removeItemAria} ${row.key}`}
                                    onClick={() =>
                                      updateActiveDraft((prev) => ({
                                        ...prev,
                                        formRows: prev.formRows.filter((_, i) => i !== idx),
                                        dirty: true,
                                      }))
                                    }
                                    className="p-1 text-[#4B6488] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveDraft((prev) => ({
                            ...prev,
                            formRows: [
                              ...prev.formRows,
                              { key: '', value: '', fieldType: 'text', enabled: true },
                            ],
                            dirty: true,
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-[#38BDF8] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{ui.addFormFieldBtn}</span>
                      </button>
                    </div>
                  )}

                  {(activeDraft.bodyMode === 'raw' || activeDraft.bodyMode === 'binary') && (
                    <textarea
                      rows={6}
                      data-testid="api-body-textarea"
                      value={activeDraft.bodyDraft}
                      onChange={(e) =>
                        updateActiveDraft((prev) => ({
                          ...prev,
                          bodyDraft: e.target.value,
                          dirty: true,
                        }))
                      }
                      className="w-full flex-1 min-h-[115px] p-3 rounded-xl bg-[#071226] border border-white/[0.08] text-xs font-mono text-[#E2ECFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                    />
                  )}
                </div>
              )}

              {requestTab === 'auth' && (
                <div className="rounded-xl bg-[#F5F9FF] dark:bg-[#142647] border border-[#0B1B36]/[0.07] dark:border-white/[0.08] p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold text-[#0B1B36] dark:text-white block">
                      {ui.authSchemeLabel}
                    </span>
                    <select
                      data-testid="api-auth-scheme-select"
                      value={activeDraft.authConfig.scheme}
                      onChange={(e) =>
                        updateActiveDraft((prev) => ({
                          ...prev,
                          authConfig: {
                            ...prev.authConfig,
                            scheme: e.target.value as PostmanAuthScheme,
                          },
                          dirty: true,
                        }))
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs text-[#0B1B36] dark:text-white cursor-pointer"
                    >
                      <option value="No Auth">No Auth</option>
                      <option value="Bearer">Bearer Token</option>
                      <option value="Basic">Basic Auth</option>
                      <option value="OAuth 2.0">OAuth 2.0</option>
                      <option value="API Key">API Key</option>
                      <option value="HMAC-SHA256">HMAC-SHA256</option>
                    </select>
                  </label>

                  {activeDraft.authConfig.scheme === 'Basic' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="font-semibold text-[#0B1B36] dark:text-white block">
                          {ui.authUsernameLabel}
                        </span>
                        <input
                          type="text"
                          value={activeDraft.authConfig.username ?? ''}
                          onChange={(e) =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              authConfig: { ...prev.authConfig, username: e.target.value },
                              dirty: true,
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-[#0B1B36] dark:text-white block">
                          {ui.authPasswordLabel}
                        </span>
                        <input
                          type="text"
                          value={activeDraft.authConfig.password ?? ''}
                          onChange={(e) =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              authConfig: { ...prev.authConfig, password: e.target.value },
                              dirty: true,
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono"
                        />
                      </label>
                    </div>
                  ) : activeDraft.authConfig.scheme !== 'No Auth' ? (
                    <label className="space-y-1">
                      <span className="font-semibold text-[#0B1B36] dark:text-white block">
                        {ui.authTokenLabel}
                      </span>
                      <input
                        type="text"
                        data-testid="api-auth-token-input"
                        value={activeDraft.authConfig.token}
                        onChange={(e) =>
                          updateActiveDraft((prev) => ({
                            ...prev,
                            authConfig: { ...prev.authConfig, token: e.target.value },
                            dirty: true,
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono text-[#0B1B36] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/45"
                      />
                    </label>
                  ) : null}

                  {activeDraft.authConfig.scheme === 'API Key' && (
                    <>
                      <label className="space-y-1">
                        <span className="font-semibold text-[#0B1B36] dark:text-white block">
                          {ui.authApiKeyNameLabel}
                        </span>
                        <input
                          type="text"
                          value={activeDraft.authConfig.apiKeyName ?? 'X-API-Key'}
                          onChange={(e) =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              authConfig: { ...prev.authConfig, apiKeyName: e.target.value },
                              dirty: true,
                            }))
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs font-mono"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold text-[#0B1B36] dark:text-white block">
                          {ui.authApiKeyPlacementLabel}
                        </span>
                        <select
                          value={activeDraft.authConfig.apiKeyPlacement ?? 'header'}
                          onChange={(e) =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              authConfig: {
                                ...prev.authConfig,
                                apiKeyPlacement: e.target.value as PostmanAuthPlacement,
                              },
                              dirty: true,
                            }))
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#0B162D] border border-[#0B1B36]/[0.08] dark:border-white/[0.09] text-xs cursor-pointer"
                        >
                          <option value="header">{ui.authPlacementHeader}</option>
                          <option value="query">{ui.authPlacementQuery}</option>
                        </select>
                      </label>
                    </>
                  )}

                  <div className="md:col-span-2 pt-2 border-t border-[#0B1B36]/[0.07] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#4B6488] dark:text-[#93ACD3]">
                      {ui.authHeaderPreviewLabel}:
                    </span>
                    <span className="text-[#2563EB] dark:text-[#7DD3FC] break-all">
                      {authPreview.preview}
                    </span>
                  </div>
                </div>
              )}

              {requestTab === 'tests' && (
                <div className="space-y-2.5 h-full flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F5F9FF] dark:bg-[#142647]">
                      {(['preRequest', 'tests'] as ScriptSubTabId[]).map((sTab) => (
                        <button
                          key={sTab}
                          type="button"
                          onClick={() => setScriptSubTab(sTab)}
                          className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                            scriptSubTab === sTab
                              ? 'bg-white dark:bg-[#0E1C36] text-[#1D4ED8] dark:text-[#7DD3FC] shadow-xs'
                              : 'text-[#4B6488] dark:text-[#93ACD3]'
                          }`}
                        >
                          {ui.scriptSubtabs[sTab]}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[#5D7599] dark:text-[#8FB0DF]">
                        {ui.scriptSnippetsLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveDraft((prev) => ({
                            ...prev,
                            [scriptSubTab === 'preRequest' ? 'preRequestScript' : 'testScript']:
                              scriptSubTab === 'preRequest'
                                ? `${prev.preRequestScript}\npm.environment.set("trace_nonce", "bc_live_01");`.trim()
                                : `${prev.testScript}\npm.test("Status code is 2xx", () => { pm.expect(pm.response.code).to.be.oneOf([200, 201]); });`.trim(),
                            dirty: true,
                          }))
                        }
                        className="px-2 py-0.5 rounded bg-[#EFF5FF] dark:bg-[#142647] text-[#2563EB] dark:text-[#7DD3FC] cursor-pointer"
                      >
                        + {scriptSubTab === 'preRequest' ? 'env.set' : 'Status 2xx'}
                      </button>
                      {scriptSubTab === 'tests' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              testScript: `${prev.testScript}\npm.test("Has trace_id", () => { pm.expect(pm.response.json()).to.have.property("trace_id"); });`.trim(),
                              dirty: true,
                            }))
                          }
                          className="px-2 py-0.5 rounded bg-[#EFF5FF] dark:bg-[#142647] text-[#2563EB] dark:text-[#7DD3FC] cursor-pointer"
                        >
                          + trace_id
                        </button>
                      )}
                    </div>
                  </div>

                  <textarea
                    rows={6}
                    data-testid="api-script-textarea"
                    value={
                      scriptSubTab === 'preRequest'
                        ? activeDraft.preRequestScript
                        : activeDraft.testScript
                    }
                    placeholder={
                      scriptSubTab === 'preRequest'
                        ? ui.preRequestPlaceholder
                        : ui.postTestsPlaceholder
                    }
                    onChange={(e) =>
                      updateActiveDraft((prev) => ({
                        ...prev,
                        [scriptSubTab === 'preRequest' ? 'preRequestScript' : 'testScript']:
                          e.target.value,
                        dirty: true,
                      }))
                    }
                    className="w-full flex-1 min-h-[115px] p-3 rounded-xl bg-[#071226] border border-white/[0.08] text-xs font-mono text-[#E2ECFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50"
                  />
                </div>
              )}

              {requestTab === 'schema' && (
                <div className="overflow-x-auto rounded-xl border border-[#0B1B36]/[0.07] dark:border-white/[0.08]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#F5F9FF] dark:bg-[#142647] text-[#2563EB] dark:text-[#38BDF8] font-semibold">
                        <th className="py-2 px-3">{ui.keyCol}</th>
                        <th className="py-2 px-3">{ui.typeCol}</th>
                        <th className="py-2 px-3">{ui.requiredCol}</th>
                        <th className="py-2 px-3">{ui.descCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B1B36]/[0.06] dark:divide-white/[0.06]">
                      {activeEndpoint.params.map((param) => (
                        <tr key={param.name} className="text-[#0B1B36] dark:text-[#E2ECFF]">
                          <td className="py-2 px-3 font-mono font-medium">{param.name}</td>
                          <td className="py-2 px-3 font-mono text-[#4B6488] dark:text-[#93ACD3]">
                            {param.type}
                          </td>
                          <td className="py-2 px-3">
                            {param.required ? ui.requiredYes : ui.requiredNo}
                          </td>
                          <td className="py-2 px-3 text-[#4B6488] dark:text-[#93ACD3]">
                            {param.description[locale]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Resizable Horizontal Splitter */}
        {!responseMaximized && (
          <div
            role="separator"
            aria-orientation="horizontal"
            onMouseDown={startSplitDrag}
            className="hidden lg:flex h-1.5 shrink-0 cursor-ns-resize bg-[#EEF4FF] hover:bg-[#BFDBFE] dark:bg-[#0B162D] dark:hover:bg-[#1D4ED8]/60 items-center justify-center transition-colors"
          >
            <span className="w-10 h-0.5 rounded-full bg-[#94A3B8]/50" />
          </div>
        )}

        {/* BOTTOM PANE: Response Inspector Dock */}
        <div
          data-testid="api-reference-response"
          className="flex-1 min-h-[220px] lg:min-h-0 min-w-0 flex flex-col bg-[#071226] text-xs font-mono text-[#E2ECFF]"
        >
          <div className="px-3 sm:px-4 py-1.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1">
              {(['body', 'headers', 'cookies', 'tests', 'codegen'] as ResponseTabId[]).map(
                (rTab) => {
                  const badge =
                    rTab === 'headers'
                      ? ` (${Object.keys(activeDraft.result.responseHeaders ?? {}).length})`
                      : rTab === 'cookies'
                      ? ` (${activeDraft.result.responseCookies?.length ?? 0})`
                      : rTab === 'tests'
                      ? ` (${activeDraft.assertions.passed}/${activeDraft.assertions.total})`
                      : '';
                  return (
                    <button
                      key={rTab}
                      type="button"
                      data-testid={`api-res-tab-${rTab}`}
                      onClick={() => setResponseTab(rTab)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        responseTab === rTab
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#93ACD3] hover:text-white'
                      }`}
                    >
                      {ui.responseTabs[rTab]}
                      {badge}
                    </button>
                  );
                },
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-[11px] tabular-nums">
              <span className={`${statusColorClass} font-semibold`}>
                {ui.responseStatusLabel}: {activeDraft.result.statusText}
              </span>
              <span
                title={
                  activeDraft.result.timing
                    ? `DNS ${activeDraft.result.timing.dnsMs}ms · TCP ${activeDraft.result.timing.tcpMs}ms · TLS ${activeDraft.result.timing.tlsMs}ms · TTFB ${activeDraft.result.timing.ttfbMs}ms · DL ${activeDraft.result.timing.downloadMs}ms`
                    : undefined
                }
                className="text-[#7DD3FC]"
              >
                {ui.responseTimeLabel}: {activeDraft.result.latencyMs} ms
              </span>
              <span className="text-[#93ACD3]">
                {ui.responseSizeLabel}: {activeDraft.result.payloadBytes ?? 0} B
              </span>
              <button
                type="button"
                onClick={() =>
                  triggerResponseDownloadJson(
                    activeEndpoint.id,
                    formatBrandText(activeDraft.result.responsePayloadJson),
                  )
                }
                className="hidden sm:inline-flex items-center gap-1 text-[#93ACD3] hover:text-white cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>{ui.downloadResponseBtn}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopy('api-res-body', formatBrandText(activeDraft.result.responsePayloadJson))
                }
                className="inline-flex items-center gap-1 text-[#7DD3FC] hover:text-white cursor-pointer"
              >
                {copiedKey === 'api-res-body' ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                <span>{copiedKey === 'api-res-body' ? ui.copiedBtn : ui.copyResponseBtn}</span>
              </button>
              <button
                type="button"
                aria-label={responseMaximized ? ui.restoreSplitBtn : ui.expandResponseBtn}
                onClick={() => setResponseMaximized((prev) => !prev)}
                className="p-1 rounded text-[#93ACD3] hover:text-white cursor-pointer"
              >
                {responseMaximized ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto codex-scroll p-3.5 space-y-3">
            {responseTab === 'body' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#0E1C36]">
                    {(['pretty', 'raw', 'preview'] as ResponseViewMode[]).map((vMode) => (
                      <button
                        key={vMode}
                        type="button"
                        data-testid={`api-res-view-${vMode}`}
                        onClick={() => setResponseViewMode(vMode)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                          responseViewMode === vMode
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#93ACD3] hover:text-white'
                        }`}
                      >
                        {ui.responseViewModes[vMode]}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-3 h-3 text-[#647DA4] absolute left-2 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={responseFilter}
                      onChange={(e) => setResponseFilter(e.target.value)}
                      placeholder={ui.responseSearchPlaceholder}
                      aria-label={ui.responseSearchPlaceholder}
                      className="pl-6 pr-2 py-1 rounded-lg bg-[#0E1C36] border border-white/10 text-[11px] text-[#E2ECFF] placeholder:text-[#647DA4] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                    />
                  </div>
                </div>

                {responseViewMode === 'pretty' && (
                  <pre className="whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                    <code>{displayedPrettyBody}</code>
                  </pre>
                )}

                {responseViewMode === 'raw' && (
                  <pre className="whitespace-pre-wrap break-all overflow-x-auto leading-relaxed text-[#CBE2FF]">
                    <code>{rawResponseBody}</code>
                  </pre>
                )}

                {responseViewMode === 'preview' && (
                  <div className="overflow-x-auto rounded-lg border border-white/10">
                    <table className="w-full text-left text-[11.5px]">
                      <tbody className="divide-y divide-white/[0.07]">
                        {previewResponseEntries.map(([k, v]) => (
                          <tr key={k}>
                            <td className="py-1.5 px-3 text-[#7DD3FC] font-semibold w-44">{k}</td>
                            <td className="py-1.5 px-3 text-[#E2ECFF] break-all">
                              {typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <ul className="space-y-1 pt-2 border-t border-white/10 text-[11px] text-[#CBE2FF]">
                  {activeDraft.result.steps.map((step) => (
                    <li key={step} className="flex items-start gap-1.5">
                      <Check className="w-3 h-3 text-[#38BDF8] shrink-0 mt-0.5" />
                      <span>{formatBrandText(step)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {responseTab === 'headers' && (
              <div className="space-y-1.5">
                {Object.entries(activeDraft.result.responseHeaders ?? {}).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-white/[0.06] text-[11px]"
                  >
                    <span className="text-[#7DD3FC]">{k}</span>
                    <span className="text-[#E2ECFF] break-all">{v}</span>
                  </div>
                ))}
              </div>
            )}

            {responseTab === 'cookies' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-[#7DD3FC] border-b border-white/10">
                      <th className="py-1.5 pr-3">{ui.cookiesCols.name}</th>
                      <th className="py-1.5 pr-3">{ui.cookiesCols.value}</th>
                      <th className="py-1.5 pr-3">{ui.cookiesCols.domain}</th>
                      <th className="py-1.5 pr-3">{ui.cookiesCols.path}</th>
                      <th className="py-1.5">{ui.cookiesCols.flags}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {(activeDraft.result.responseCookies ?? []).map((cookie) => (
                      <tr key={cookie.name}>
                        <td className="py-1.5 pr-3 font-semibold text-white">{cookie.name}</td>
                        <td className="py-1.5 pr-3 text-[#CBE2FF]">{cookie.value}</td>
                        <td className="py-1.5 pr-3 text-[#93ACD3]">{cookie.domain}</td>
                        <td className="py-1.5 pr-3 text-[#93ACD3]">{cookie.path}</td>
                        <td className="py-1.5 text-[#34D399]">
                          {[cookie.httpOnly ? 'HttpOnly' : '', cookie.secure ? 'Secure' : '']
                            .filter(Boolean)
                            .join(' · ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {responseTab === 'tests' && (
              <ul className="space-y-2">
                {activeDraft.assertions.results.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 rounded-lg bg-white/[0.04] p-2.5"
                  >
                    {item.passed ? (
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#34D399]" />
                    ) : (
                      <X className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F87171]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-white">{item.label}</p>
                      <p className="text-[11px] text-[#93ACD3] break-all">{item.script}</p>
                      {item.errorMessage && (
                        <p className="text-[11px] text-[#F87171] mt-1">{item.errorMessage}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {responseTab === 'codegen' && (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0E1C36]">
                  {API_SNIPPET_LANGS.map((langOpt) => (
                    <button
                      key={langOpt.id}
                      type="button"
                      onClick={() => setApiLang(langOpt.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        apiLang === langOpt.id
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#93ACD3] hover:text-white'
                      }`}
                    >
                      {langOpt.label}
                    </button>
                  ))}
                </div>
                <pre className="whitespace-pre-wrap break-words overflow-x-auto leading-relaxed">
                  <code>{codeSnippet}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Import cURL / Collection v2.1 Modal */}
      <PostmanImportModal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportText={handleImportText}
      />

      {/* Sequential Collection Runner Modal */}
      <PostmanRunnerModal
        open={showRunnerModal}
        onClose={() => setShowRunnerModal(false)}
        collection={activeCollection}
        endpoints={collectionEndpoints}
        baseUrl={effectiveBaseUrl}
        envName={activeEnv?.label[locale] ?? 'Production'}
        envVars={envVarsMap}
        onSelectEndpoint={(epId) => handleSelectEndpointInCollection(activeCollection.id, epId)}
      />
    </PostmanStudioShell>
  );
}
