import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_LOCALE,
  LOCALE_EXPLICIT_STORAGE_KEY,
  LOCALE_STORAGE_KEY,
  resolveLocaleCandidates,
  resolveStoredLocaleChoice,
  SupportedLocale,
} from '@sdkwork/birdcoder2-portal-pc-core';

interface ErrorBoundaryState {
  hasError: boolean;
}

const ERROR_COPY: Record<
  SupportedLocale,
  { title: string; subtitle: string; reloadBtn: string; homeBtn: string }
> = {
  'zh-CN': {
    title: '页面渲染遇到异常',
    subtitle: '应用状态已安全隔离，请点击下方按钮恢复首页视图或刷新页面。',
    reloadBtn: '重新加载页面',
    homeBtn: '返回首页',
  },
  en: {
    title: 'Something went wrong while rendering this view',
    subtitle: 'Your session is safe. Recover back to the homepage or reload to continue.',
    reloadBtn: 'Reload page',
    homeBtn: 'Return home',
  },
  ja: {
    title: 'ページの表示中に問題が発生しました',
    subtitle: 'セッションは保護されています。ホームへ戻るか再読み込みしてください。',
    reloadBtn: '再読み込み',
    homeBtn: 'ホームへ戻る',
  },
  es: {
    title: 'Ocurrió un problema al renderizar esta vista',
    subtitle: 'Tu sesión está segura. Vuelve al inicio o recarga la página para continuar.',
    reloadBtn: 'Recargar página',
    homeBtn: 'Volver al inicio',
  },
};

function getSafeLocale(): SupportedLocale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    let intlLocale: string | null = null;
    try {
      intlLocale =
        typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function'
          ? Intl.DateTimeFormat().resolvedOptions().locale ?? null
          : null;
    } catch {
      intlLocale = null;
    }
    return resolveStoredLocaleChoice(
      window.localStorage.getItem(LOCALE_STORAGE_KEY),
      window.localStorage.getItem(LOCALE_EXPLICIT_STORAGE_KEY),
      resolveLocaleCandidates({
        navigator: typeof navigator !== 'undefined' ? navigator : null,
        intlLocale,
      }),
    ).locale;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const locale = getSafeLocale();
    const copy = ERROR_COPY[locale];

    return (
      <div className="min-h-screen bg-white dark:bg-[#060D1A] text-[#0B1B36] dark:text-[#EFF6FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#F3F7FF] dark:bg-[#0D1A33] p-6 sm:p-8 text-center space-y-4">
          <h1 className="text-lg font-semibold">{copy.title}</h1>
          <p className="text-sm text-[#4B6488] dark:text-[#93ACD3] leading-relaxed">
            {copy.subtitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.history.pushState(null, '', '/');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
                this.setState({ hasError: false });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors cursor-pointer"
            >
              <span>{copy.homeBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.reload();
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-white hover:bg-[#E1ECFE] dark:bg-[#142647] dark:hover:bg-[#1B335E] text-[#0B1B36] dark:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.reloadBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
