import React from 'react';
import { CheckCircle2, Download, X } from 'lucide-react';
import { DOWNLOAD_TRANSLATIONS, usePreferences } from '@sdkwork/birdcoder2-portal-pc-commons';
import type { DownloadArtifact } from '@sdkwork/birdcoder2-portal-pc-core';

export function DirectDownloadToast({
  artifact,
  onDismiss,
}: {
  artifact: DownloadArtifact | null;
  onDismiss: () => void;
}) {
  const { locale, localizeBrandData, formatBrandText } = usePreferences();
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);

  if (!artifact) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="direct-download-toast"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-md rounded-2xl bg-[#0B1B36] dark:bg-[#14284B] text-white px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#2563EB] text-white shrink-0">
          <Download className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold truncate flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span className="truncate">{formatBrandText(artifact.pkgName)}</span>
          </p>
          <p className="text-[11px] text-[#B6CAEB] truncate">
            {dl.packageReadyText.replace(
              '{pkg}',
              `${artifact.arch.toUpperCase()} (${artifact.format})`,
            )}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label={dl.dismissToastAria}
        className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#93ACD3] hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
