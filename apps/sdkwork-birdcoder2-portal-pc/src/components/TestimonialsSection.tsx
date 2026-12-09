import React, { useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import { CUSTOMER_QUOTES } from '../data/codexData';

interface TestimonialsSectionProps {
  selectedCompany?: string;
  onSelectCompany?: (companyId: string) => void;
}

export function TestimonialsSection({
  selectedCompany: controlledCompany,
  onSelectCompany,
}: TestimonialsSectionProps = {}) {
  const { t } = usePreferences();
  const [internalCompany, setInternalCompany] = useState<string>('all');
  const selectedCompany = controlledCompany ?? internalCompany;
  const setSelectedCompany = onSelectCompany ?? setInternalCompany;

  const displayedQuotes =
    selectedCompany === 'all'
      ? CUSTOMER_QUOTES
      : CUSTOMER_QUOTES.filter((q) => q.id === selectedCompany);

  return (
    <section
      id="builders"
      className="scroll-mt-16 py-16 sm:py-24 bg-[#F3F7FF] dark:bg-[#0A1428] border-t border-[#0B1B36]/[0.05] dark:border-white/[0.05] transition-colors duration-200"
    >
      <div className="max-w-[1520px] min-[1720px]:max-w-[1680px] mx-auto px-5 sm:px-8 xl:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#2563EB] dark:text-[#38BDF8] mb-3">
              {t.testimonials.kicker}
            </p>
            <h2
              className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1B36] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.testimonials.headline}
            </h2>
          </div>

          {/* Company Filter Tabs — Flat Borderless */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#E4EEFE] dark:bg-[#122241] ring-1 ring-[#0B1B36]/[0.07] dark:ring-white/[0.08]">
            <button
              type="button"
              onClick={() => setSelectedCompany('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedCompany === 'all'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
              }`}
            >
              {t.testimonials.allTeams}
            </button>
            {CUSTOMER_QUOTES.map((q) => {
              const tabCompany = t.testimonials.quotes[q.id]?.company ?? q.company;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedCompany(q.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCompany === q.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#4B6488] hover:text-[#0B1B36] dark:text-[#93ACD3] dark:hover:text-white'
                  }`}
                >
                  {tabCompany}
                </button>
              );
            })}
          </div>
        </div>

        {/* Testimonials Editorial Grid — Flat Borderless Cards */}
        <div
          className={`grid gap-6 ${
            displayedQuotes.length === 1
              ? 'grid-cols-1 max-w-3xl'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {displayedQuotes.map((item, idx) => {
            const quoteCopy = t.testimonials.quotes[item.id] ?? {
              company: item.company,
              author: item.author,
              metric: item.metric,
              quote: item.quote,
              role: item.role,
            };
            const companyLabel = quoteCopy.company ?? item.company;
            const authorLabel = quoteCopy.author ?? item.author;
            return (
              <article
                key={item.id}
                className={`rounded-2xl bg-white dark:bg-[#0E1C36] ring-1 ring-[#0B1B36]/[0.06] dark:ring-white/[0.07] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-7 flex flex-col justify-between ${
                  displayedQuotes.length > 1 && idx === 3 ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="text-lg font-semibold tracking-tight text-[#0B1B36] dark:text-white">
                      {companyLabel}
                    </span>
                    <span className="text-xs font-medium text-[#2563EB] dark:text-[#38BDF8]">
                      {quoteCopy.metric}
                    </span>
                  </div>

                  <blockquote className="text-[15px] sm:text-base leading-[1.6] text-[#173056] dark:text-[#E2ECFF] mb-6">
                    “{quoteCopy.quote}”
                  </blockquote>
                </div>

                <footer className="pt-4 border-t border-[#0B1B36]/[0.06] dark:border-white/[0.06] text-xs text-[#4B6488] dark:text-[#93ACD3]">
                  <span className="font-semibold text-[#0B1B36] dark:text-white">
                    {authorLabel}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{quoteCopy.role}</span>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
