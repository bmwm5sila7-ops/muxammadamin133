import React from 'react';
import { RotateCcw } from 'lucide-react';
import { BrandSeries } from '../data/salesData';
import { Translations } from '../i18n/translations';

interface DataTableViewProps {
  years: number[];
  brands: BrandSeries[];
  onChangeValue: (brandId: string, yearIdx: number, nextValue: number) => void;
  onReset: () => void;
  t: Translations;
}

export const DataTableView: React.FC<DataTableViewProps> = ({
  years,
  brands,
  onChangeValue,
  onReset,
  t,
}) => {
  const handleNumericChange = (brandId: string, yearIdx: number, raw: string) => {
    const parsed = Number(raw);
    onChangeValue(
      brandId,
      yearIdx,
      Number.isFinite(parsed) ? Math.max(0, Math.min(500, parsed)) : 0
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{t.tableTitle}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{t.tableSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 md:min-h-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t.resetBtn}
        </button>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-2.5">{t.brandCol}</th>
              {years.map((year) => (
                <th key={year} className="px-3 py-2.5 text-right font-mono tabular-nums">
                  {year}
                </th>
              ))}
              <th className="px-4 py-2.5 text-right font-mono tabular-nums">{t.totalCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {brands.map((brand) => {
              const rowTotal = brand.values.reduce((acc, v) => acc + v, 0);
              return (
                <tr key={brand.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-2 font-medium text-slate-900">
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-xs"
                        style={{ backgroundColor: brand.lineColor }}
                      />
                      {brand.name}
                    </span>
                  </td>
                  {brand.values.map((val, yIdx) => (
                    <td key={years[yIdx]} className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={val}
                        aria-label={`${brand.name} ${years[yIdx]}`}
                        onChange={(e) => handleNumericChange(brand.id, yIdx, e.target.value)}
                        className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1 text-right font-mono text-xs text-slate-800 tabular-nums focus:border-slate-400 focus:outline-none"
                      />
                    </td>
                  ))}
                  <td className="px-4 py-2 text-right font-mono text-xs font-semibold text-slate-700 tabular-nums">
                    {rowTotal}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card editor */}
      <div className="divide-y divide-slate-200 md:hidden">
        {brands.map((brand) => {
          const rowTotal = brand.values.reduce((acc, v) => acc + v, 0);
          return (
            <div key={brand.id} className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span
                    className="inline-block h-3 w-3 rounded-xs"
                    style={{ backgroundColor: brand.lineColor }}
                  />
                  {brand.name}
                </span>
                <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {t.totalCol}: {rowTotal}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {brand.values.map((val, yIdx) => (
                  <label
                    key={years[yIdx]}
                    className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2"
                  >
                    <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
                      {years[yIdx]}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      inputMode="numeric"
                      value={val}
                      onChange={(e) => handleNumericChange(brand.id, yIdx, e.target.value)}
                      className="min-h-[32px] w-full bg-transparent font-mono text-sm font-semibold text-slate-900 tabular-nums focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
