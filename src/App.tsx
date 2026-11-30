import { useEffect, useState } from 'react';
import { BarChart3, Code2, Download, Table2 } from 'lucide-react';
import { ChartsPanel } from './components/ChartsPanel';
import { CodeStarterView } from './components/CodeStarterView';
import { DataTableView } from './components/DataTableView';
import {
  BrandSeries,
  INITIAL_BRANDS,
  YEARS,
  generateStarterHtml,
} from './data/salesData';
import { Language, TRANSLATIONS } from './i18n/translations';

type ActiveTab = 'charts' | 'table' | 'code';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'uz', label: 'UZ' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export default function App() {
  const [brands, setBrands] = useState<BrandSeries[]>(INITIAL_BRANDS);
  const [visibleBrandIds, setVisibleBrandIds] = useState<string[]>(
    INITIAL_BRANDS.map((b) => b.id)
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('charts');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('app_lang');
      if (saved === 'uz' || saved === 'ru' || saved === 'en') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'uz';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('app_lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const t = TRANSLATIONS[language];

  const toggleBrand = (id: string) => {
    setVisibleBrandIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleChangeValue = (brandId: string, yearIdx: number, nextValue: number) => {
    setBrands((prev) =>
      prev.map((b) =>
        b.id === brandId
          ? {
              ...b,
              values: b.values.map((v, idx) => (idx === yearIdx ? nextValue : v)),
            }
          : b
      )
    );
  };

  const handleReset = () => {
    setBrands(INITIAL_BRANDS);
    setVisibleBrandIds(INITIAL_BRANDS.map((b) => b.id));
  };

  const handleDownloadHtml = () => {
    const html = generateStarterHtml(YEARS, brands, language);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:gap-8 sm:px-6 sm:py-3.5">
          <span className="truncate text-base font-bold tracking-tight text-slate-900">
            {t.appTitle}
          </span>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button
              type="button"
              onClick={() => setActiveTab('charts')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeTab === 'charts'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.navCharts}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('table')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeTab === 'table'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.navTable}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeTab === 'code'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.navCode}
            </button>
          </nav>

          {/* Desktop primary CTA */}
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="hidden items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 md:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            {t.downloadHtml}
          </button>

          {/* Mobile compact language selector */}
          <div
            className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 md:hidden"
            role="group"
            aria-label={t.languageLabel}
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`min-h-[36px] min-w-[36px] rounded-md px-2 text-xs font-semibold transition-colors ${
                  language === lang.code
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 pt-4 pb-20 sm:px-6 sm:pt-5 md:pb-8">
        {/* Desktop workspace bar (Language switcher + Brand filters on charts tab) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:px-4">
          {activeTab === 'charts' ? (
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {brands.map((brand) => {
                const active = visibleBrandIds.includes(brand.id);
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => toggleBrand(brand.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors md:min-h-0 md:rounded-md ${
                      active
                        ? 'border-slate-300 bg-slate-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-xs"
                      style={{
                        backgroundColor: brand.lineColor,
                        opacity: active ? 1 : 0.35,
                      }}
                    />
                    {brand.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-xs font-medium text-slate-500">
              <span className="font-mono tabular-nums">2015–2023</span>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <span>Apple · Redmi · Samsung · Artel · Oppo</span>
            </div>
          )}

          {/* Desktop language switcher */}
          <div className="hidden items-center gap-3 md:flex">
            {activeTab === 'charts' && (
              <>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  2015–2023
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
              </>
            )}
            <div
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label={t.languageLabel}
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    language === lang.code
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeTab === 'charts' && (
          <ChartsPanel
            years={YEARS}
            brands={brands}
            visibleBrandIds={visibleBrandIds}
            t={t}
          />
        )}

        {activeTab === 'table' && (
          <DataTableView
            years={YEARS}
            brands={brands}
            onChangeValue={handleChangeValue}
            onReset={handleReset}
            t={t}
          />
        )}

        {activeTab === 'code' && (
          <CodeStarterView
            years={YEARS}
            brands={brands}
            language={language}
            t={t}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 grid h-14 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab('charts')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'charts' ? 'text-slate-900' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="h-5 w-5" />
          <span className="truncate">{t.navCharts}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('table')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'table' ? 'text-slate-900' : 'text-slate-500'
          }`}
        >
          <Table2 className="h-5 w-5" />
          <span className="truncate">{t.navTable}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('code')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'code' ? 'text-slate-900' : 'text-slate-500'
          }`}
        >
          <Code2 className="h-5 w-5" />
          <span className="truncate">{t.navCode}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadHtml}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-700 active:text-slate-900"
        >
          <Download className="h-5 w-5" />
          <span className="truncate">{t.downloadShort}</span>
        </button>
      </nav>
    </div>
  );
}
