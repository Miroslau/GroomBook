export const LAYOUT = {
  timeColumnWidth: 72,
  dividerWidth: 2,
  slotHeight: 80,
} as const;

export const DARK_THEME = {
  // Фоны (от глубокого к приподнятому)
  bgBase: '#0F1521',
  bgSurface: '#151E2E',
  bgCard: '#1C283D',
  bgCardPressed: '#23324B',

  // Текст (мягкий контраст без режущего глаза #FFFFFF)
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textOnButton: '#0F1521',
  textOnAccent: '#FFFFFF', // Белый текст на синем акценте (выбранный день, бейджи)
  textInverse: '#0F1521', // Тёмный текст на светлых кнопках (например, кнопка Google)
  textMuted: '#5B6B82',

  accentPrimary: '#4B83F8', // Выбранный день, активная вкладка, счётчики
  accentText: '#6495FA', // Синий текст на тёмном фоне (выходные, надзаголовки, занятое время)
  accentSoft: 'rgba(75, 131, 248, 0.16)', // Подложка активной иконки, рамка «Сегодня»

  // Акценты

  // Статус записи (спокойный изумрудный, не «кислотный»)
  statusConfirmedBg: 'rgba(16, 185, 129, 0.16)',
  statusConfirmedBorder: 'rgba(52, 211, 153, 0.35)',
  statusConfirmedText: '#34D399',

  // Информационные и ошибки
  infoText: '#38BDF8',
  infoBg: 'rgba(56, 189, 248, 0.14)',
  dangerText: '#F87171',
  dangerBg: 'rgba(248, 113, 113, 0.12)',
  dangerBorder: 'rgba(248, 113, 113, 0.35)',

  // Разделители
  borderStrong: '#24324A',
  borderSubtle: '#192336',
  dividerAccent: 'rgba(75, 131, 248, 0.45)',
} as const;
