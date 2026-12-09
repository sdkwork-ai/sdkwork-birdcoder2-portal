import React, { useMemo, useState } from 'react';
import { Check, Copy, QrCode, Smartphone } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { DOWNLOAD_TRANSLATIONS } from '../i18n/downloadTranslations';
import { buildQrSvgData } from '../utils/qrMatrix';

export type MiniProgramChannelId = 'miniprogram-wechat' | 'miniprogram-alipay';

interface MiniProgramQrCardProps {
  variant?: 'compact' | 'full' | 'device';
  activeId?: MiniProgramChannelId;
  onSelectId?: (id: MiniProgramChannelId) => void;
  showChannelTabs?: boolean;
  testId?: string;
}

const MINI_PROGRAM_URLS: Record<MiniProgramChannelId, string> = {
  'miniprogram-wechat': 'https://birdcoder.dev/mp/wechat',
  'miniprogram-alipay': 'https://birdcoder.dev/mp/alipay',
};

export function MiniProgramQrCard({
  variant = 'compact',
  activeId,
  onSelectId,
  showChannelTabs = true,
  testId = 'miniprogram-qr-card',
}: MiniProgramQrCardProps) {
  const { locale, oemConfig, localizeBrandData } = usePreferences();
  const dl = localizeBrandData(DOWNLOAD_TRANSLATIONS[locale]);
  const [internalId, setInternalId] = useState<MiniProgramChannelId>('miniprogram-wechat');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const selectedId = activeId ?? internalId;
  const targetUrl = MINI_PROGRAM_URLS[selectedId].replace('birdcoder.dev', oemConfig.websiteDomain);

  const qrData = useMemo(() => buildQrSvgData(targetUrl, 2), [targetUrl]);

  const handleSelectChannel = (e: React.MouseEvent, nextId: MiniProgramChannelId) => {
    e.stopPropagation();
    if (!activeId) {
      setInternalId(nextId);
    }
    onSelectId?.(nextId);
  };

  const handleCopyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(targetUrl);
    } catch {
      // Clipboard fallback
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  const isWechat = selectedId === 'miniprogram-wechat';
  const appTitle = isWechat ? dl.miniProgramQr.wechatAppName : dl.miniProgramQr.alipayAppName;
  const scanTip = isWechat ? dl.miniProgramQr.wechatScanTip : dl.miniProgramQr.alipayScanTip;

  if (variant === 'device') {
    return (
      <div
        data-testid={testId}
        className="flex flex-col items-center text-center gap-3 py-1"
      >
        {showChannelTabs && (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0C1933]">
            {(['miniprogram-wechat', 'miniprogram-alipay'] as MiniProgramChannelId[]).map((id) => {
              const active = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={(e) => handleSelectChannel(e, id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#93ACD3] hover:text-white'
                  }`}
                >
                  {id === 'miniprogram-wechat'
                    ? dl.miniProgramQr.wechatTab
                    : dl.miniProgramQr.alipayTab}
                </button>
              );
            })}
          </div>
        )}

        <div className="bg-white rounded-2xl p-3 inline-flex items-center justify-center">
          <svg
            data-testid="miniprogram-qr-svg"
            viewBox={`0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}`}
            className="w-[132px] h-[132px]"
            shapeRendering="crispEdges"
            role="img"
            aria-label={appTitle}
          >
            <rect width={qrData.viewBoxSize} height={qrData.viewBoxSize} fill="#FFFFFF" />
            <path d={qrData.pathData} fill="#0B1B36" />
          </svg>
        </div>

        <div className="space-y-1 max-w-[230px]">
          <p className="text-xs font-semibold text-white">{appTitle}</p>
          <p className="text-[11px] leading-snug text-[#93ACD3]">{scanTip}</p>
        </div>

        <button
          type="button"
          onClick={handleCopyUrl}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#122344] hover:bg-[#19305C] text-[11px] font-medium text-[#BAE6FD] transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedUrl ? (
            <>
              <Check className="w-3 h-3 text-[#38BDF8]" />
              <span>{dl.miniProgramQr.copiedMpLink}</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>{dl.miniProgramQr.copyMpLink}</span>
            </>
          )}
        </button>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div
        data-testid={testId}
        className="rounded-2xl bg-[#EEF4FF] dark:bg-[#122241] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5"
      >
        <div className="bg-white rounded-2xl p-3 shrink-0 inline-flex items-center justify-center">
          <svg
            data-testid="miniprogram-qr-svg"
            viewBox={`0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}`}
            className="w-[144px] h-[144px]"
            shapeRendering="crispEdges"
            role="img"
            aria-label={appTitle}
          >
            <rect width={qrData.viewBoxSize} height={qrData.viewBoxSize} fill="#FFFFFF" />
            <path d={qrData.pathData} fill="#0B1B36" />
          </svg>
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#182E57] text-[11px] font-semibold text-[#2563EB] dark:text-[#38BDF8]">
            <QrCode className="w-3.5 h-3.5 shrink-0" />
            <span>{dl.miniProgramQr.instantBadge}</span>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0B1B36] dark:text-white">
              {appTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4B6488] dark:text-[#93ACD3]">
              {scanTip}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
            {showChannelTabs && (
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0D1A33]">
                {(['miniprogram-wechat', 'miniprogram-alipay'] as MiniProgramChannelId[]).map(
                  (id) => {
                    const active = selectedId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={(e) => handleSelectChannel(e, id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                        }`}
                      >
                        {id === 'miniprogram-wechat'
                          ? dl.miniProgramQr.wechatTab
                          : dl.miniProgramQr.alipayTab}
                      </button>
                    );
                  },
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white hover:bg-[#DCE8FE] text-[#0B1B36] dark:bg-[#172D56] dark:hover:bg-[#1E3B70] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{dl.miniProgramQr.copiedMpLink}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8]" />
                  <span>{dl.miniProgramQr.copyMpLink}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compact variant (Popover flyout & mobile inline drawer)
  return (
    <div
      data-testid={testId}
      onClick={(e) => e.stopPropagation()}
      className="space-y-2.5"
    >
      {showChannelTabs && (
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/80 dark:bg-[#122241]">
          {(['miniprogram-wechat', 'miniprogram-alipay'] as MiniProgramChannelId[]).map((id) => {
            const active = selectedId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={(e) => handleSelectChannel(e, id)}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#4B6488] dark:text-[#93ACD3] hover:text-[#0B1B36] dark:hover:text-white'
                }`}
              >
                {id === 'miniprogram-wechat'
                  ? dl.miniProgramQr.wechatTab
                  : dl.miniProgramQr.alipayTab}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-xl bg-white dark:bg-[#122241] p-3 flex flex-col items-center text-center">
        <div className="bg-white rounded-xl p-2 inline-flex items-center justify-center">
          <svg
            data-testid="miniprogram-qr-svg"
            viewBox={`0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}`}
            className="w-[126px] h-[126px]"
            shapeRendering="crispEdges"
            role="img"
            aria-label={appTitle}
          >
            <rect width={qrData.viewBoxSize} height={qrData.viewBoxSize} fill="#FFFFFF" />
            <path d={qrData.pathData} fill="#0B1B36" />
          </svg>
        </div>

        <p className="mt-2 text-xs font-semibold text-[#0B1B36] dark:text-white flex items-center justify-center gap-1">
          <Smartphone className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#38BDF8] shrink-0" />
          <span>{appTitle}</span>
        </p>
        <p className="mt-1 text-[10.5px] leading-snug text-[#4B6488] dark:text-[#93ACD3]">
          {scanTip}
        </p>

        <button
          type="button"
          onClick={handleCopyUrl}
          className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF5FF] hover:bg-[#DFEAFE] dark:bg-[#182E57] dark:hover:bg-[#203D72] text-[11px] font-medium text-[#1D4ED8] dark:text-[#7DD3FC] transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedUrl ? (
            <>
              <Check className="w-3 h-3" />
              <span>{dl.miniProgramQr.copiedMpLink}</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>{dl.miniProgramQr.copyMpLink}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
