export type Language = 'uz' | 'ru' | 'en';

export interface Translations {
  appTitle: string;
  navCharts: string;
  navTable: string;
  navCode: string;
  downloadHtml: string;
  downloadShort: string;
  viewCodeLink: string;
  showAllBrands: string;
  chart1Title: string;
  chart2Title: string;
  chart3Title: string;
  tapHint: string;
  tableTitle: string;
  tableSubtitle: string;
  resetBtn: string;
  brandCol: string;
  totalCol: string;
  codeTitle: string;
  codeSubtitle: string;
  singleFileTab: string;
  splitFilesTab: string;
  copyBtn: string;
  copiedBtn: string;
  downloadBtn: string;
  languageLabel: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    appTitle: 'Smartphone Sales Charts',
    navCharts: 'Grafiklar',
    navTable: "Ma'lumotlar",
    navCode: 'HTML / JS Kod',
    downloadHtml: 'index.html yuklab olish',
    downloadShort: 'Yuklash',
    viewCodeLink: "HTML / JS kodini ko'rish",
    showAllBrands: 'Barchasi',
    chart1Title: '1. Chiziqli grafik (Line Chart)',
    chart2Title: '2. Qatlamli yuza grafigi (Stacked Area Chart)',
    chart3Title: '3. Ustunli grafik (Grouped Bar Chart)',
    tapHint: "Qiymatlarni ko'rish uchun grafik ustiga bosing yoki suring",
    tableTitle: "Ma'lumotlar Jadvali (2015–2023)",
    tableSubtitle: "Qiymatlarni o'zgartirsangiz, uchala grafik ham avtomatik yangilanadi.",
    resetBtn: "Boshlang'ich holatga qaytarish",
    brandCol: 'Brend',
    totalCol: 'Jami',
    codeTitle: "HTML & JavaScript Boshlang'ich Kodi",
    codeSubtitle: "Telefon va kompyuterda ishlaydigan, til almashtirishli tayyor kod.",
    singleFileTab: 'Yagona index.html',
    splitFilesTab: 'index.html + script.js',
    copyBtn: 'Nusxalash',
    copiedBtn: 'Nusxalandi',
    downloadBtn: 'Yuklab olish',
    languageLabel: 'Til',
  },
  ru: {
    appTitle: 'Smartphone Sales Charts',
    navCharts: 'Графики',
    navTable: 'Данные',
    navCode: 'HTML / JS Код',
    downloadHtml: 'Скачать index.html',
    downloadShort: 'Скачать',
    viewCodeLink: 'Посмотреть HTML / JS код',
    showAllBrands: 'Все',
    chart1Title: '1. Линейный график (Line Chart)',
    chart2Title: '2. График с областями (Stacked Area)',
    chart3Title: '3. Столбчатая диаграмма (Grouped Bar)',
    tapHint: 'Нажмите или проведите по графику, чтобы увидеть значения',
    tableTitle: 'Таблица данных (2015–2023)',
    tableSubtitle: 'При изменении значений все три графика обновляются автоматически.',
    resetBtn: 'Сбросить значения',
    brandCol: 'Бренд',
    totalCol: 'Итого',
    codeTitle: 'Стартовый код HTML & JavaScript',
    codeSubtitle: 'Готовый адаптивный код для телефона и ПК с переключением языка.',
    singleFileTab: 'Один index.html',
    splitFilesTab: 'index.html + script.js',
    copyBtn: 'Копировать',
    copiedBtn: 'Скопировано',
    downloadBtn: 'Скачать',
    languageLabel: 'Язык',
  },
  en: {
    appTitle: 'Smartphone Sales Charts',
    navCharts: 'Charts',
    navTable: 'Data',
    navCode: 'HTML / JS Code',
    downloadHtml: 'Download index.html',
    downloadShort: 'Download',
    viewCodeLink: 'View HTML / JS code',
    showAllBrands: 'All',
    chart1Title: '1. Line Chart',
    chart2Title: '2. Stacked Area Chart',
    chart3Title: '3. Grouped Bar Chart',
    tapHint: 'Tap or drag across any chart to inspect values',
    tableTitle: 'Sales Data Table (2015–2023)',
    tableSubtitle: 'Edit any cell below and all three charts update immediately.',
    resetBtn: 'Reset defaults',
    brandCol: 'Brand',
    totalCol: 'Total',
    codeTitle: 'HTML & JavaScript Starter Code',
    codeSubtitle: 'Responsive code for phone & desktop with built-in language switcher.',
    singleFileTab: 'Single index.html',
    splitFilesTab: 'index.html + script.js',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    downloadBtn: 'Download',
    languageLabel: 'Language',
  },
};
