import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';

export function FaqSection() {
  const { t } = usePreferences();
  const [openId, setOpenId] = useState<string | null>(t.faq.items[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="scroll-mt-16 py-16 sm:py-24 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4">
            <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
              {t.faq.kicker}
            </p>
            <h2
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.faq.headline}
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-2.5">
            {t.faq.items.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl px-5 sm:px-6 transition-all ${
                    isOpen
                      ? 'bg-white dark:bg-[#10203D] ring-1 ring-[#2563EB]/20 dark:ring-[#38BDF8]/25 shadow-xs'
                      : 'bg-white/80 dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] rounded-sm"
                  >
                    <span className="text-[16px] sm:text-[17px] font-medium text-[#0B1B36] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#2563EB] dark:text-[#38BDF8] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-[14px] sm:text-[15px] leading-[1.65] text-[#4B6488] dark:text-[#93ACD3]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
