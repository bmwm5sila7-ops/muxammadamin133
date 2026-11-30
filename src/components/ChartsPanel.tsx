import React, { useEffect, useRef, useState } from 'react';
import { BrandSeries } from '../data/salesData';
import { Translations } from '../i18n/translations';

interface ChartsPanelProps {
  years: number[];
  brands: BrandSeries[];
  visibleBrandIds: string[];
  t: Translations;
}

interface Point {
  x: number;
  y: number;
}

interface BezierSegment {
  cp1: Point;
  cp2: Point;
  end: Point;
}

function computeSplineSegments(
  points: Point[],
  minY: number,
  maxY: number,
  tension = 0.85
): BezierSegment[] {
  const segments: BezierSegment[] = [];
  if (points.length < 2) return segments;

  const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const cp1y = clampY(p1.y + ((p2.y - p0.y) / 6) * tension);

    const cp2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const cp2y = clampY(p2.y - ((p3.y - p1.y) / 6) * tension);

    segments.push({
      cp1: { x: cp1x, y: cp1y },
      cp2: { x: cp2x, y: cp2y },
      end: p2,
    });
  }
  return segments;
}

function segmentsToPath(start: Point, segments: BezierSegment[]): string {
  if (segments.length === 0) return '';
  let d = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)}`;
  for (const seg of segments) {
    d += ` C ${seg.cp1.x.toFixed(2)} ${seg.cp1.y.toFixed(2)}, ${seg.cp2.x.toFixed(2)} ${seg.cp2.y.toFixed(2)}, ${seg.end.x.toFixed(2)} ${seg.end.y.toFixed(2)}`;
  }
  return d;
}

function buildStackedPolygonPath(
  topPoints: Point[],
  topSegments: BezierSegment[],
  bottomPoints: Point[],
  bottomSegments: BezierSegment[]
): string {
  if (topPoints.length === 0) return '';
  let d = segmentsToPath(topPoints[0], topSegments);
  const lastBottom = bottomPoints[bottomPoints.length - 1];
  d += ` L ${lastBottom.x.toFixed(2)} ${lastBottom.y.toFixed(2)}`;

  for (let i = bottomSegments.length - 1; i >= 0; i--) {
    const seg = bottomSegments[i];
    const prevPoint = bottomPoints[i];
    d += ` C ${seg.cp2.x.toFixed(2)} ${seg.cp2.y.toFixed(2)}, ${seg.cp1.x.toFixed(2)} ${seg.cp1.y.toFixed(2)}, ${prevPoint.x.toFixed(2)} ${prevPoint.y.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(1000);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const next = el.clientWidth;
      if (next > 0) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

interface TooltipCardProps {
  year: number;
  yearIndex: number;
  brands: BrandSeries[];
  colorMode: 'line' | 'bar';
  xPx: number;
  yPx: number;
  svgWidth: number;
}

function TooltipCard({
  year,
  yearIndex,
  brands,
  colorMode,
  xPx,
  yPx,
  svgWidth,
}: TooltipCardProps) {
  const boxWidth = 128;
  const alignLeft = xPx > svgWidth - (boxWidth + 24);
  const left = alignLeft
    ? Math.max(4, xPx - boxWidth - 10)
    : Math.min(svgWidth - boxWidth - 4, xPx + 12);

  return (
    <div
      className="pointer-events-none absolute z-20 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-2 text-xs shadow-md backdrop-blur-xs transition-transform duration-100"
      style={{
        width: `${boxWidth}px`,
        left: `${Math.max(4, left)}px`,
        top: `${Math.max(6, yPx)}px`,
      }}
    >
      <div className="mb-1 border-b border-slate-100 pb-1 text-center font-semibold text-slate-900 tabular-nums">
        {year}
      </div>
      <div className="space-y-0.5">
        {brands.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between gap-2 font-medium tabular-nums"
            style={{ color: colorMode === 'bar' ? b.barColor : b.lineColor }}
          >
            <span>{b.name}:</span>
            <span className="font-mono">{b.values[yearIndex]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const ChartsPanel: React.FC<ChartsPanelProps> = ({
  years,
  brands,
  visibleBrandIds,
  t,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const containerWidth = useContainerWidth(containerRef);
  const [hoveredYearIdx, setHoveredYearIdx] = useState<number | null>(null);
  const [activeChart, setActiveChart] = useState<'line' | 'area' | 'bar' | null>(null);

  const activeBrands = brands.filter((b) => visibleBrandIds.includes(b.id));

  const isCompact = containerWidth < 540;
  const horizontalPad = isCompact ? 24 : 32;
  const svgWidth = Math.max(260, containerWidth - horizontalPad);
  const chartHeight = isCompact ? 195 : 235;
  const pad = isCompact
    ? { top: 14, right: 12, bottom: 26, left: 32 }
    : { top: 18, right: 24, bottom: 30, left: 42 };
  const plotW = Math.max(180, svgWidth - pad.left - pad.right);
  const plotH = chartHeight - pad.top - pad.bottom;

  const formatYearLabel = (year: number) =>
    isCompact ? `'${String(year).slice(2)}` : String(year);

  const getPointX = (idx: number) => {
    if (years.length <= 1) return pad.left + plotW / 2;
    return pad.left + (idx / (years.length - 1)) * plotW;
  };

  const getBarGroupCenterX = (idx: number) => {
    const step = plotW / years.length;
    return pad.left + step * idx + step / 2;
  };

  const lineMaxY = 200;
  const maxStackedSum = Math.max(
    400,
    ...years.map((_, yIdx) => activeBrands.reduce((acc, b) => acc + b.values[yIdx], 0))
  );
  const areaMaxY = Math.ceil(maxStackedSum / 100) * 100;
  const areaStep = areaMaxY / 4;
  const areaTicks = [0, areaStep, areaStep * 2, areaStep * 3, areaMaxY];

  const maxSingleValue = Math.max(200, ...activeBrands.flatMap((b) => b.values));
  const roundedMaxY = Math.ceil(maxSingleValue / 50) * 50;
  const effectiveLineMax = Math.max(lineMaxY, roundedMaxY);
  const effectiveLineStep = effectiveLineMax / 4;
  const effectiveLineTicks = [
    0,
    effectiveLineStep,
    effectiveLineStep * 2,
    effectiveLineStep * 3,
    effectiveLineMax,
  ];

  const yFromVal = (val: number, maxVal: number) =>
    pad.top + plotH - (val / maxVal) * plotH;

  const stackedLayers = (() => {
    let prevTotals = years.map(() => 0);
    return activeBrands.map((brand) => {
      const nextTotals = prevTotals.map((prev, idx) => prev + brand.values[idx]);

      const bottomPts: Point[] = prevTotals.map((val, idx) => ({
        x: getPointX(idx),
        y: yFromVal(val, areaMaxY),
      }));
      const topPts: Point[] = nextTotals.map((val, idx) => ({
        x: getPointX(idx),
        y: yFromVal(val, areaMaxY),
      }));

      const bottomSegs = computeSplineSegments(bottomPts, pad.top, pad.top + plotH);
      const topSegs = computeSplineSegments(topPts, pad.top, pad.top + plotH);

      const areaPath = buildStackedPolygonPath(topPts, topSegs, bottomPts, bottomSegs);
      const topLinePath = segmentsToPath(topPts[0], topSegs);

      prevTotals = nextTotals;
      return {
        brand,
        topPts,
        areaPath,
        topLinePath,
      };
    });
  })();

  const updateLineAreaFromClientX = (
    svgEl: SVGSVGElement,
    clientX: number,
    chart: 'line' | 'area'
  ) => {
    const rect = svgEl.getBoundingClientRect();
    const relX = clientX - rect.left;
    let closestIdx = 0;
    let minDist = Infinity;
    years.forEach((_, idx) => {
      const dist = Math.abs(relX - getPointX(idx));
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setHoveredYearIdx(closestIdx);
    setActiveChart(chart);
  };

  const updateBarFromClientX = (svgEl: SVGSVGElement, clientX: number) => {
    const rect = svgEl.getBoundingClientRect();
    const relX = clientX - rect.left;
    const step = plotW / years.length;
    const rawIdx = Math.floor((relX - pad.left) / step);
    const clampedIdx = Math.max(0, Math.min(years.length - 1, rawIdx));
    setHoveredYearIdx(clampedIdx);
    setActiveChart('bar');
  };

  const clearHover = () => {
    setHoveredYearIdx(null);
    setActiveChart(null);
  };

  const barGroupStep = plotW / years.length;
  const barGroupWidth = Math.min(barGroupStep * 0.74, isCompact ? 34 : 82);
  const barGap = isCompact ? 1 : 2;
  const singleBarWidth =
    activeBrands.length > 0
      ? Math.max(2.5, (barGroupWidth - barGap * (activeBrands.length - 1)) / activeBrands.length)
      : 0;

  return (
    <div ref={containerRef} className="space-y-3 sm:space-y-4">
      <p className="px-1 text-xs text-slate-500 md:hidden">{t.tapHint}</p>

      {/* 1. Smooth Line Chart */}
      <section className="relative rounded-xl border border-slate-200 bg-white px-3 py-3 sm:px-4">
        <div className="mb-1 flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold tracking-wide text-slate-600">
            {t.chart1Title}
          </h2>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            0 – {effectiveLineMax}
          </span>
        </div>

        <div className="relative">
          <svg
            width={svgWidth}
            height={chartHeight}
            className="block touch-pan-y overflow-visible select-none"
            onMouseMove={(e) => updateLineAreaFromClientX(e.currentTarget, e.clientX, 'line')}
            onTouchStart={(e) => {
              if (e.touches[0]) {
                updateLineAreaFromClientX(e.currentTarget, e.touches[0].clientX, 'line');
              }
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                updateLineAreaFromClientX(e.currentTarget, e.touches[0].clientX, 'line');
              }
            }}
            onMouseLeave={clearHover}
          >
            {effectiveLineTicks.map((tick) => {
              const y = yFromVal(tick, effectiveLineMax);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + plotW}
                    y2={y}
                    stroke={tick === 0 ? '#cbd5e1' : '#e2e8f0'}
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 6}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px] tabular-nums sm:text-[11px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {years.map((year, idx) => (
              <text
                key={year}
                x={getPointX(idx)}
                y={pad.top + plotH + 17}
                textAnchor="middle"
                className={`font-mono text-[10px] tabular-nums transition-colors sm:text-[11px] ${
                  hoveredYearIdx === idx ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                }`}
              >
                {formatYearLabel(year)}
              </text>
            ))}

            {hoveredYearIdx !== null && (
              <line
                x1={getPointX(hoveredYearIdx)}
                y1={pad.top}
                x2={getPointX(hoveredYearIdx)}
                y2={pad.top + plotH}
                stroke="#94a3b8"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            )}

            {activeBrands.map((brand) => {
              const pts: Point[] = brand.values.map((val, idx) => ({
                x: getPointX(idx),
                y: yFromVal(val, effectiveLineMax),
              }));
              const segs = computeSplineSegments(pts, pad.top, pad.top + plotH);
              const pathD = segmentsToPath(pts[0], segs);

              return (
                <g key={brand.id}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={brand.lineColor}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  {pts.map((pt, idx) => {
                    const isHovered = hoveredYearIdx === idx;
                    return (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 4.8 : isCompact ? 2.4 : 2.8}
                        fill={brand.lineColor}
                        stroke={isHovered ? '#ffffff' : 'none'}
                        strokeWidth={isHovered ? 1.5 : 0}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>

          {activeChart === 'line' && hoveredYearIdx !== null && activeBrands.length > 0 && (
            <TooltipCard
              year={years[hoveredYearIdx]}
              yearIndex={hoveredYearIdx}
              brands={activeBrands}
              colorMode="line"
              xPx={getPointX(hoveredYearIdx)}
              yPx={12}
              svgWidth={svgWidth}
            />
          )}
        </div>
      </section>

      {/* 2. Stacked Area Chart */}
      <section className="relative rounded-xl border border-slate-200 bg-white px-3 py-3 sm:px-4">
        <div className="mb-1 flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold tracking-wide text-slate-600">
            {t.chart2Title}
          </h2>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            0 – {areaMaxY}
          </span>
        </div>

        <div className="relative">
          <svg
            width={svgWidth}
            height={chartHeight}
            className="block touch-pan-y overflow-visible select-none"
            onMouseMove={(e) => updateLineAreaFromClientX(e.currentTarget, e.clientX, 'area')}
            onTouchStart={(e) => {
              if (e.touches[0]) {
                updateLineAreaFromClientX(e.currentTarget, e.touches[0].clientX, 'area');
              }
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                updateLineAreaFromClientX(e.currentTarget, e.touches[0].clientX, 'area');
              }
            }}
            onMouseLeave={clearHover}
          >
            {areaTicks.map((tick) => {
              const y = yFromVal(tick, areaMaxY);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + plotW}
                    y2={y}
                    stroke={tick === 0 ? '#cbd5e1' : '#e2e8f0'}
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 6}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px] tabular-nums sm:text-[11px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {years.map((year, idx) => (
              <text
                key={year}
                x={getPointX(idx)}
                y={pad.top + plotH + 17}
                textAnchor="middle"
                className={`font-mono text-[10px] tabular-nums transition-colors sm:text-[11px] ${
                  hoveredYearIdx === idx ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                }`}
              >
                {formatYearLabel(year)}
              </text>
            ))}

            {stackedLayers.map(({ brand, areaPath, topLinePath, topPts }) => (
              <g key={brand.id}>
                <path d={areaPath} fill={brand.areaFill} />
                <path
                  d={topLinePath}
                  fill="none"
                  stroke={brand.lineColor}
                  strokeWidth={1.75}
                />
                {topPts.map((pt, idx) => {
                  const isHovered = hoveredYearIdx === idx;
                  return (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 4.8 : isCompact ? 2.4 : 2.8}
                      fill={brand.lineColor}
                      stroke="#ffffff"
                      strokeWidth={1.2}
                    />
                  );
                })}
              </g>
            ))}

            {hoveredYearIdx !== null && (
              <line
                x1={getPointX(hoveredYearIdx)}
                y1={pad.top}
                x2={getPointX(hoveredYearIdx)}
                y2={pad.top + plotH}
                stroke="#64748b"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            )}
          </svg>

          {activeChart === 'area' && hoveredYearIdx !== null && activeBrands.length > 0 && (
            <TooltipCard
              year={years[hoveredYearIdx]}
              yearIndex={hoveredYearIdx}
              brands={activeBrands}
              colorMode="line"
              xPx={getPointX(hoveredYearIdx)}
              yPx={12}
              svgWidth={svgWidth}
            />
          )}
        </div>
      </section>

      {/* 3. Grouped Bar Chart */}
      <section className="relative rounded-xl border border-slate-200 bg-white px-3 py-3 sm:px-4">
        <div className="mb-1 flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold tracking-wide text-slate-600">
            {t.chart3Title}
          </h2>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            0 – {effectiveLineMax}
          </span>
        </div>

        <div className="relative">
          <svg
            width={svgWidth}
            height={chartHeight}
            className="block touch-pan-y overflow-visible select-none"
            onMouseMove={(e) => updateBarFromClientX(e.currentTarget, e.clientX)}
            onTouchStart={(e) => {
              if (e.touches[0]) {
                updateBarFromClientX(e.currentTarget, e.touches[0].clientX);
              }
            }}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                updateBarFromClientX(e.currentTarget, e.touches[0].clientX);
              }
            }}
            onMouseLeave={clearHover}
          >
            {effectiveLineTicks.map((tick) => {
              const y = yFromVal(tick, effectiveLineMax);
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + plotW}
                    y2={y}
                    stroke={tick === 0 ? '#cbd5e1' : '#e2e8f0'}
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 6}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 font-mono text-[10px] tabular-nums sm:text-[11px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {years.map((year, yIdx) => {
              const centerX = getBarGroupCenterX(yIdx);
              const groupStartX = centerX - barGroupWidth / 2;
              const isHovered = hoveredYearIdx === yIdx;

              return (
                <g key={year}>
                  {isHovered && (
                    <rect
                      x={pad.left + yIdx * barGroupStep + 2}
                      y={pad.top}
                      width={Math.max(0, barGroupStep - 4)}
                      height={plotH}
                      rx={4}
                      fill="#f1f5f9"
                    />
                  )}
                  {activeBrands.map((brand, bIdx) => {
                    const val = brand.values[yIdx];
                    const barH = (val / effectiveLineMax) * plotH;
                    const x = groupStartX + bIdx * (singleBarWidth + barGap);
                    const y = pad.top + plotH - barH;
                    return (
                      <rect
                        key={brand.id}
                        x={x}
                        y={y}
                        width={singleBarWidth}
                        height={Math.max(1.5, barH)}
                        rx={1.5}
                        fill={brand.barColor}
                        opacity={hoveredYearIdx === null || isHovered ? 1 : 0.72}
                      />
                    );
                  })}
                  <text
                    x={centerX}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    className={`font-mono text-[10px] tabular-nums transition-colors sm:text-[11px] ${
                      isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                    }`}
                  >
                    {formatYearLabel(year)}
                  </text>
                </g>
              );
            })}
          </svg>

          {activeChart === 'bar' && hoveredYearIdx !== null && activeBrands.length > 0 && (
            <TooltipCard
              year={years[hoveredYearIdx]}
              yearIndex={hoveredYearIdx}
              brands={activeBrands}
              colorMode="bar"
              xPx={getBarGroupCenterX(hoveredYearIdx)}
              yPx={12}
              svgWidth={svgWidth}
            />
          )}
        </div>
      </section>
    </div>
  );
};
