import { PlatformOsId } from './platformDetection';

export const WAITLIST_STORAGE_KEY = 'birdcoder_waitlist_v1';
export const ENTERPRISE_INQUIRY_STORAGE_KEY = 'birdcoder_enterprise_inquiries_v1';

export type WaitlistRegistry = Partial<Record<PlatformOsId, string>>;

export interface EnterpriseInquiryRecord {
  ticketId: string;
  email: string;
  teamSize: string;
  notes: string;
  submittedAt: string;
}

const VALID_WAITLIST_OS = new Set<PlatformOsId>([
  'macos',
  'windows',
  'harmonyos_pc',
  'harmonyos_mobile',
  'linux',
  'ios',
  'android',
  'miniprogram',
]);

export function parseWaitlistRegistry(raw: string | null): WaitlistRegistry {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: WaitlistRegistry = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (
        VALID_WAITLIST_OS.has(key as PlatformOsId) &&
        typeof val === 'string' &&
        val.trim().includes('@')
      ) {
        clean[key as PlatformOsId] = val.trim();
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function upsertWaitlistEntry(
  registry: WaitlistRegistry,
  os: PlatformOsId,
  email: string,
): WaitlistRegistry {
  const trimmed = email.trim();
  if (!trimmed) return registry;
  return {
    ...registry,
    [os]: trimmed,
  };
}

export function removeWaitlistEntry(
  registry: WaitlistRegistry,
  os: PlatformOsId,
): WaitlistRegistry {
  const next = { ...registry };
  delete next[os];
  return next;
}

export function generateInquiryTicketId(seedInput: string, nowMs = Date.now()): string {
  const input = `${seedInput.trim().toLowerCase()}|${nowMs}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `BC-ENT-${code}`;
}

export function parseEnterpriseInquiry(raw: string | null): EnterpriseInquiryRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<EnterpriseInquiryRecord>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.ticketId !== 'string' ||
      typeof parsed.email !== 'string' ||
      !parsed.email.includes('@') ||
      typeof parsed.teamSize !== 'string'
    ) {
      return null;
    }
    return {
      ticketId: parsed.ticketId.trim(),
      email: parsed.email.trim(),
      teamSize: parsed.teamSize.trim(),
      notes: typeof parsed.notes === 'string' ? parsed.notes.trim() : '',
      submittedAt:
        typeof parsed.submittedAt === 'string'
          ? parsed.submittedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function createEnterpriseInquiryRecord(params: {
  email: string;
  teamSize: string;
  notes: string;
  nowMs?: number;
}): EnterpriseInquiryRecord {
  const nowMs = params.nowMs ?? Date.now();
  const email = params.email.trim();
  return {
    ticketId: generateInquiryTicketId(email, nowMs),
    email,
    teamSize: params.teamSize.trim(),
    notes: params.notes.trim(),
    submittedAt: new Date(nowMs).toISOString(),
  };
}

export function loadWaitlistFromStorage(): WaitlistRegistry {
  if (typeof window === 'undefined') return {};
  try {
    return parseWaitlistRegistry(window.localStorage.getItem(WAITLIST_STORAGE_KEY));
  } catch {
    return {};
  }
}

export function saveWaitlistToStorage(registry: WaitlistRegistry): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function loadEnterpriseInquiryFromStorage(): EnterpriseInquiryRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseEnterpriseInquiry(window.localStorage.getItem(ENTERPRISE_INQUIRY_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveEnterpriseInquiryToStorage(record: EnterpriseInquiryRecord | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!record) {
      window.localStorage.removeItem(ENTERPRISE_INQUIRY_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(ENTERPRISE_INQUIRY_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export const MARKETPLACE_INSTALLED_STORAGE_KEY = 'birdcoder_marketplace_installed_v1';

export const DEFAULT_INSTALLED_MARKETPLACE_IDS: string[] = [
  'api-agent-tasks',
  'sdk-typescript',
  'mcp-postgres-explain',
  'agent-pr-guardian',
];

export function parseInstalledMarketplaceIds(raw: string | null): string[] {
  if (raw === null) return [...DEFAULT_INSTALLED_MARKETPLACE_IDS];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [...DEFAULT_INSTALLED_MARKETPLACE_IDS];
    }
    const seen = new Set<string>();
    const clean: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed && !seen.has(trimmed)) {
          seen.add(trimmed);
          clean.push(trimmed);
        }
      }
    }
    return clean;
  } catch {
    return [...DEFAULT_INSTALLED_MARKETPLACE_IDS];
  }
}

export function toggleInstalledMarketplaceId(current: string[], listingId: string): string[] {
  if (current.includes(listingId)) {
    return current.filter((item) => item !== listingId);
  }
  return [...current, listingId];
}

export function loadInstalledMarketplaceFromStorage(): string[] {
  if (typeof window === 'undefined') return [...DEFAULT_INSTALLED_MARKETPLACE_IDS];
  try {
    return parseInstalledMarketplaceIds(window.localStorage.getItem(MARKETPLACE_INSTALLED_STORAGE_KEY));
  } catch {
    return [...DEFAULT_INSTALLED_MARKETPLACE_IDS];
  }
}

export function saveInstalledMarketplaceToStorage(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MARKETPLACE_INSTALLED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

