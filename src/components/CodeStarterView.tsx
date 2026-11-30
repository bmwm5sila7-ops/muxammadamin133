import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  BrandSeries,
  generateSplitHtml,
  generateSplitJs,
  generateStarterHtml,
} from '../data/salesData';
import { Language, Translations } from '../i18n/translations';

interface CodeStarterViewProps {
  years: number[];
  brands: BrandSeries[];
  language: Language;
  t: Translations;
}

export const CodeStarterView: React.FC<CodeStarterViewProps> = ({
  years,
  brands,
  language,
  t,
}) => {
  const [mode, setMode] = useState<'single' | 'split'>('single');
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  const singleHtml = generateStarterHtml(years, brands, language);
  const splitHtml = generateSplitHtml(language);
  const splitJs = generateSplitJs(years, brands, language);

  const copyText = async (text: string, target: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Clipboard API fallback ignored if denied
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{t.codeTitle}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{t.codeSubtitle}</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors md:min-h-0 ${
              mode === 'single'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.singleFileTab}
          </button>
          <button
            type="button"
            onClick={() => setMode('split')}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors md:min-h-0 ${
              mode === 'split'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.splitFilesTab}
          </button>
        </div>
      </div>

      {mode === 'single' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <span className="font-mono text-xs font-medium text-slate-700">index.html</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(singleHtml, 'single')}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:min-h-0"
              >
                {copiedTarget === 'single' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    {t.copiedBtn}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.copyBtn}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => downloadFile('index.html', singleHtml, 'text/html')}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 md:min-h-0"
              >
                <Download className="h-3.5 w-3.5" />
                {t.downloadBtn}
              </button>
            </div>
          </div>
          <pre className="max-h-[480px] overflow-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 sm:max-h-[560px]">
            <code>{singleHtml}</code>
          </pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <span className="font-mono text-xs font-medium text-slate-700">index.html</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(splitHtml, 'split-html')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:min-h-0"
                >
                  {copiedTarget === 'split-html' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {t.copiedBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.copyBtn}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('index.html', splitHtml, 'text/html')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 md:min-h-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.downloadBtn}
                </button>
              </div>
            </div>
            <pre className="max-h-[480px] overflow-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 sm:max-h-[540px]">
              <code>{splitHtml}</code>
            </pre>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <span className="font-mono text-xs font-medium text-slate-700">script.js</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(splitJs, 'split-js')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:min-h-0"
                >
                  {copiedTarget === 'split-js' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {t.copiedBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.copyBtn}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('script.js', splitJs, 'application/javascript')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 md:min-h-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.downloadBtn}
                </button>
              </div>
            </div>
            <pre className="max-h-[480px] overflow-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 sm:max-h-[540px]">
              <code>{splitJs}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
