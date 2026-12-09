import type { SupportedLocale } from '@sdkwork/birdcoder2-portal-pc-core';

export type PostmanHttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'PATCH'
  | 'HEAD'
  | 'OPTIONS';

export type PostmanAuthScheme =
  | 'No Auth'
  | 'Bearer'
  | 'Basic'
  | 'OAuth 2.0'
  | 'HMAC-SHA256'
  | 'API Key';

export type PostmanAuthPlacement = 'header' | 'query';
export type PostmanCodegenLanguage = 'curl' | 'typescript' | 'python' | 'go';
export type PostmanEnvironmentId = 'production' | 'staging' | 'mock';
export type PostmanBodyMode = 'none' | 'form-data' | 'urlencoded' | 'raw' | 'binary';
export type PostmanRawBodyFormat = 'json' | 'text' | 'xml' | 'html';
export type PostmanExecutionMode = 'sandbox' | 'live';

export type PostmanLocalizedText = Record<SupportedLocale, string>;

export interface PostmanParamSpec {
  name: string;
  type: string;
  required: boolean;
  defaultValue: string;
  description: PostmanLocalizedText;
}

export interface PostmanResponseFieldSpec {
  field: string;
  type: string;
  description: PostmanLocalizedText;
}

export interface PostmanEndpointSpec {
  id: string;
  collectionId?: string;
  method: PostmanHttpMethod;
  path: string;
  scope: string;
  rateLimit: string;
  title: PostmanLocalizedText;
  summary: PostmanLocalizedText;
  params: PostmanParamSpec[];
  responseFields: PostmanResponseFieldSpec[];
  customHeaders?: Record<string, string>;
  defaultBodyRaw?: string;
  defaultTestScript?: string;
  defaultPreRequestScript?: string;
  isCustom?: boolean;
}

export interface PostmanEnvironmentSpec {
  id: PostmanEnvironmentId;
  label: PostmanLocalizedText;
  baseUrl: string;
}

export interface PostmanAssertionSpec {
  id: string;
  script: string;
  label: PostmanLocalizedText;
}

export interface PostmanCollectionSpec {
  id: string;
  slug: string;
  publisher: string;
  verified: boolean;
  authScheme: PostmanAuthScheme;
  openApiVersion: string;
  baseUrl: string;
  forksCount: number;
  watchersCount: number;
  latencyMs: number;
  uptimePct: number;
  updatedAgo: PostmanLocalizedText;
  tags: string[];
  name: PostmanLocalizedText;
  description: PostmanLocalizedText;
  environments: PostmanEnvironmentSpec[];
  defaultHeaders: Record<string, string>;
  sampleAssertions: PostmanAssertionSpec[];
  endpointIds: string[];
  isCustom?: boolean;
}

export interface PostmanSdkParamSpec {
  name: string;
  type: string;
  required: boolean;
  description: PostmanLocalizedText;
}

export interface PostmanSdkMethodSpec {
  id: string;
  signature: string;
  returnType: string;
  defaultInput: string;
  defaultRepo: string;
  title: PostmanLocalizedText;
  summary: PostmanLocalizedText;
  params: PostmanSdkParamSpec[];
}

export interface PostmanSdkPackageSpec {
  id: string;
  label: string;
  registry: string;
  publisher: string;
  verifiedPublisher: boolean;
  weeklyInstalls: string;
  license: string;
  starsCount: number;
  forksCount: number;
  typeSafeBadge: string;
  packageName: string;
  version: string;
  installCmd: string;
  initSnippet: string;
  summary: PostmanLocalizedText;
  methods: PostmanSdkMethodSpec[];
}

export interface PostmanAuthConfig {
  scheme: PostmanAuthScheme;
  token: string;
  username?: string;
  password?: string;
  apiKeyName?: string;
  apiKeyPlacement?: PostmanAuthPlacement;
}

export interface PostmanKeyValueRow {
  name: string;
  value: string;
  type: string;
  required: boolean;
  enabled: boolean;
  custom?: boolean;
  paramIn?: 'path' | 'query' | 'body';
  description: PostmanLocalizedText;
}

export interface PostmanFormFieldRow {
  key: string;
  value: string;
  fieldType?: 'text' | 'file';
  enabled: boolean;
}

export interface PostmanCallExecutionOptions {
  baseUrl?: string;
  urlOverride?: string;
  methodOverride?: PostmanHttpMethod;
  envName?: string;
  headers?: Record<string, string>;
  customBodyJson?: string;
  bodyMode?: PostmanBodyMode;
  rawFormat?: PostmanRawBodyFormat;
  formRows?: PostmanFormFieldRow[];
  authScheme?: string;
  authConfig?: PostmanAuthConfig;
  queryParams?: { name: string; value: string; enabled: boolean }[];
}

export interface PostmanAssertionResult {
  id: string;
  label: string;
  script: string;
  passed: boolean;
  errorMessage?: string;
}

export interface PostmanAssertionsSummary {
  total: number;
  passed: number;
  results: PostmanAssertionResult[];
}

export interface PostmanResponseCookieSpec {
  name: string;
  value: string;
  domain: string;
  path: string;
  httpOnly: boolean;
  secure: boolean;
}

export interface PostmanTimingBreakdown {
  dnsMs: number;
  tcpMs: number;
  tlsMs: number;
  ttfbMs: number;
  downloadMs: number;
}

export interface PostmanInvocationResult {
  statusCode: number;
  statusText: string;
  latencyMs: number;
  traceId: string;
  target: string;
  resolvedUrl?: string;
  payloadBytes?: number;
  executionMode?: PostmanExecutionMode;
  isNetworkError?: boolean;
  errorMessage?: string;
  timing?: PostmanTimingBreakdown;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  responseCookies?: PostmanResponseCookieSpec[];
  requestPayloadJson: string;
  responsePayloadJson: string;
  steps: string[];
}

export interface PostmanTabEntry {
  key: string;
  collectionId: string;
  endpointId: string;
}

export interface PostmanSdkTabEntry {
  key: string;
  pkgId: string;
  methodId: string;
}

export interface PostmanParsedCurlRequest {
  method: PostmanHttpMethod;
  url: string;
  queryParams: { name: string; value: string; enabled: boolean }[];
  headers: { key: string; value: string; enabled: boolean }[];
  bodyMode: PostmanBodyMode;
  rawFormat: PostmanRawBodyFormat;
  bodyRaw: string;
  formRows: PostmanFormFieldRow[];
  auth: PostmanAuthConfig;
}

export interface PostmanImportedBundle {
  collection: PostmanCollectionSpec;
  endpoints: PostmanEndpointSpec[];
  envVars?: Record<string, string>;
}

export interface PostmanRunnerItemResult {
  endpointId: string;
  method: PostmanHttpMethod;
  title: string;
  url: string;
  statusCode: number;
  statusText: string;
  latencyMs: number;
  passedCount: number;
  totalCount: number;
  assertions: PostmanAssertionResult[];
}
