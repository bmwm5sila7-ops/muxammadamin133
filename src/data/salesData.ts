import { Language } from '../i18n/translations';

export interface BrandSeries {
  id: string;
  name: string;
  lineColor: string;
  areaFill: string;
  barColor: string;
  values: number[];
}

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];

export const INITIAL_BRANDS: BrandSeries[] = [
  {
    id: 'apple',
    name: 'Apple',
    lineColor: '#D90429',
    areaFill: 'rgba(217, 4, 41, 0.72)',
    barColor: '#0B66A3',
    values: [90, 150, 120, 60, 95, 90, 80, 100, 120],
  },
  {
    id: 'redmi',
    name: 'Redmi',
    lineColor: '#0000D6',
    areaFill: 'rgba(0, 0, 214, 0.72)',
    barColor: '#7D8A90',
    values: [110, 25, 40, 65, 130, 95, 120, 100, 90],
  },
  {
    id: 'samsung',
    name: 'Samsung',
    lineColor: '#007A00',
    areaFill: 'rgba(0, 122, 0, 0.85)',
    barColor: '#43A047',
    values: [50, 20, 20, 30, 50, 40, 40, 100, 150],
  },
  {
    id: 'artel',
    name: 'Artel',
    lineColor: '#F59E0B',
    areaFill: 'rgba(245, 158, 11, 0.78)',
    barColor: '#AED6F1',
    values: [0, 2, 3, 5, 6, 7, 100, 4, 4],
  },
  {
    id: 'oppo',
    name: 'Oppo',
    lineColor: '#00D8EB',
    areaFill: 'rgba(0, 216, 235, 0.58)',
    barColor: '#F4CE3B',
    values: [10, 20, 30, 10, 20, 30, 10, 20, 30],
  },
];

export function generateStarterHtml(
  years: number[],
  brands: BrandSeries[],
  defaultLang: Language = 'uz'
): string {
  const labelsJson = JSON.stringify(years);
  const lineDatasets = brands
    .map(
      (b) => `        {
          label: '${b.name}',
          data: ${JSON.stringify(b.values)},
          borderColor: '${b.lineColor}',
          backgroundColor: '${b.lineColor}',
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6
        }`
    )
    .join(',\n');

  const areaDatasets = brands
    .map(
      (b) => `        {
          label: '${b.name}',
          data: ${JSON.stringify(b.values)},
          borderColor: '${b.lineColor}',
          backgroundColor: '${b.areaFill}',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6
        }`
    )
    .join(',\n');

  const barDatasets = brands
    .map(
      (b) => `        {
          label: '${b.name}',
          data: ${JSON.stringify(b.values)},
          backgroundColor: '${b.barColor}',
          borderRadius: 2
        }`
    )
    .join(',\n');

  return `<!DOCTYPE html>
<html lang="${defaultLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smartphone Sales Charts (2015–2023)</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: system-ui, -apple-system, sans-serif;
      background: #f8fafc;
      color: #0f172a;
    }
    .container {
      max-width: 1100px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 16px;
    }
    .topbar h1 {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
    }
    .lang-group {
      display: inline-flex;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 8px;
      gap: 4px;
    }
    .lang-btn {
      border: none;
      background: transparent;
      padding: 8px 12px;
      min-height: 36px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #475569;
      cursor: pointer;
    }
    .lang-btn.active {
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .chart-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .chart-title {
      margin: 0 0 8px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
    }
    .canvas-wrap {
      position: relative;
      height: 260px;
    }
    @media (max-width: 640px) {
      body { padding: 10px; }
      .chart-box { padding: 12px; }
      .canvas-wrap { height: 210px; }
      .lang-btn { min-height: 44px; padding: 8px 14px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="topbar">
      <h1 id="pageTitle"></h1>
      <div class="lang-group" role="group" aria-label="Language">
        <button class="lang-btn" data-lang="uz">UZ</button>
        <button class="lang-btn" data-lang="ru">RU</button>
        <button class="lang-btn" data-lang="en">EN</button>
      </div>
    </header>

    <section class="chart-box">
      <h2 class="chart-title" id="t1"></h2>
      <div class="canvas-wrap"><canvas id="lineChart"></canvas></div>
    </section>

    <section class="chart-box">
      <h2 class="chart-title" id="t2"></h2>
      <div class="canvas-wrap"><canvas id="areaChart"></canvas></div>
    </section>

    <section class="chart-box">
      <h2 class="chart-title" id="t3"></h2>
      <div class="canvas-wrap"><canvas id="barChart"></canvas></div>
    </section>
  </div>

  <script>
    const i18n = {
      uz: {
        title: 'Telefon Brendlari Statistikasi (2015–2023)',
        c1: '1. Chiziqli grafik',
        c2: '2. Qatlamli yuza grafigi',
        c3: '3. Ustunli grafik'
      },
      ru: {
        title: 'Статистика брендов смартфонов (2015–2023)',
        c1: '1. Линейный график',
        c2: '2. График с областями',
        c3: '3. Столбчатая диаграмма'
      },
      en: {
        title: 'Smartphone Brand Statistics (2015–2023)',
        c1: '1. Line Chart',
        c2: '2. Stacked Area Chart',
        c3: '3. Grouped Bar Chart'
      }
    };

    function setLanguage(lang) {
      const dict = i18n[lang] || i18n.uz;
      document.documentElement.lang = lang;
      document.getElementById('pageTitle').textContent = dict.title;
      document.getElementById('t1').textContent = dict.c1;
      document.getElementById('t2').textContent = dict.c2;
      document.getElementById('t3').textContent = dict.c3;
      document.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
      });
    }

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
    });
    setLanguage('${defaultLang}');

    const years = ${labelsJson};

    const sharedTooltip = {
      mode: 'index',
      intersect: false,
      backgroundColor: '#ffffff',
      titleColor: '#0f172a',
      bodyColor: '#334155',
      borderColor: '#e2e8f0',
      borderWidth: 1,
      padding: 10,
      displayColors: true
    };

    new Chart(document.getElementById('lineChart'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
${lineDatasets}
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false }, tooltip: sharedTooltip },
        scales: {
          y: { beginAtZero: true, max: 200, ticks: { stepSize: 50 } },
          x: { grid: { display: false } }
        }
      }
    });

    new Chart(document.getElementById('areaChart'), {
      type: 'line',
      data: {
        labels: years,
        datasets: [
${areaDatasets}
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false }, tooltip: sharedTooltip },
        scales: {
          y: { stacked: true, beginAtZero: true, max: 400, ticks: { stepSize: 100 } },
          x: { grid: { display: false } }
        }
      }
    });

    new Chart(document.getElementById('barChart'), {
      type: 'bar',
      data: {
        labels: years,
        datasets: [
${barDatasets}
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false }, tooltip: sharedTooltip },
        scales: {
          y: { beginAtZero: true, max: 200, ticks: { stepSize: 50 } },
          x: { grid: { display: false } }
        }
      }
    });
  </script>
</body>
</html>`;
}

export function generateSplitHtml(defaultLang: Language = 'uz'): string {
  return `<!DOCTYPE html>
<html lang="${defaultLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smartphone Sales Charts</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 16px; font-family: sans-serif; background: #f8fafc; color: #0f172a; }
    .wrap { max-width: 1100px; margin: 0 auto; display: grid; gap: 16px; }
    .top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; }
    .langs { display: flex; gap: 4px; background: #f1f5f9; padding: 4px; border-radius: 8px; }
    .langs button { border: none; background: transparent; padding: 8px 12px; min-height: 36px; border-radius: 6px; font-weight: 600; cursor: pointer; }
    .langs button.active { background: #fff; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    .box { position: relative; height: 250px; }
    @media (max-width: 640px) {
      body { padding: 10px; }
      .box { height: 205px; }
      .langs button { min-height: 44px; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <strong id="pageTitle"></strong>
      <div class="langs">
        <button data-lang="uz">UZ</button>
        <button data-lang="ru">RU</button>
        <button data-lang="en">EN</button>
      </div>
    </div>
    <div class="card"><div class="box"><canvas id="lineChart"></canvas></div></div>
    <div class="card"><div class="box"><canvas id="areaChart"></canvas></div></div>
    <div class="card"><div class="box"><canvas id="barChart"></canvas></div></div>
  </div>
  <script src="script.js"></script>
</body>
</html>`;
}

export function generateSplitJs(
  years: number[],
  brands: BrandSeries[],
  defaultLang: Language = 'uz'
): string {
  return `const i18n = {
  uz: 'Telefon Brendlari Statistikasi (2015–2023)',
  ru: 'Статистика брендов смартфонов (2015–2023)',
  en: 'Smartphone Brand Statistics (2015–2023)'
};

function setLang(lang) {
  document.getElementById('pageTitle').textContent = i18n[lang] || i18n.uz;
  document.querySelectorAll('.langs button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

document.querySelectorAll('.langs button').forEach((btn) => {
  btn.addEventListener('click', () => setLang(btn.dataset.lang));
});
setLang('${defaultLang}');

const years = ${JSON.stringify(years)};

const brands = ${JSON.stringify(
    brands.map((b) => ({
      name: b.name,
      lineColor: b.lineColor,
      areaFill: b.areaFill,
      barColor: b.barColor,
      values: b.values,
    })),
    null,
    2
  )};

const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: false } }
};

new Chart(document.getElementById('lineChart'), {
  type: 'line',
  data: {
    labels: years,
    datasets: brands.map((b) => ({
      label: b.name,
      data: b.values,
      borderColor: b.lineColor,
      backgroundColor: b.lineColor,
      tension: 0.4,
      pointRadius: 3
    }))
  },
  options: {
    ...commonOptions,
    scales: {
      y: { beginAtZero: true, max: 200, ticks: { stepSize: 50 } },
      x: { grid: { display: false } }
    }
  }
});

new Chart(document.getElementById('areaChart'), {
  type: 'line',
  data: {
    labels: years,
    datasets: brands.map((b) => ({
      label: b.name,
      data: b.values,
      borderColor: b.lineColor,
      backgroundColor: b.areaFill,
      fill: true,
      tension: 0.4,
      pointRadius: 3
    }))
  },
  options: {
    ...commonOptions,
    scales: {
      y: { stacked: true, beginAtZero: true, max: 400, ticks: { stepSize: 100 } },
      x: { grid: { display: false } }
    }
  }
});

new Chart(document.getElementById('barChart'), {
  type: 'bar',
  data: {
    labels: years,
    datasets: brands.map((b) => ({
      label: b.name,
      data: b.values,
      backgroundColor: b.barColor
    }))
  },
  options: {
    ...commonOptions,
    scales: {
      y: { beginAtZero: true, max: 200, ticks: { stepSize: 50 } },
      x: { grid: { display: false } }
    }
  }
});`;
}
