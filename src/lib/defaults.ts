import type { QaEntryItem, ServiceItem, SiteContentMap } from "./types";
import { normalizeQuestion } from "./format";

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  brand_name: "APEX GARAGE",
  city: "Ташкент",
  hero_badge: "СЕРВИС ПОЛНОГО ЦИКЛА · МИРАБАДСКИЙ РАЙОН",
  hero_title: "Точный ремонт авто с прозрачной сметой в сумах",
  hero_subtitle:
    "Обслуживаем Chevrolet, Kia, Hyundai, BYD и Toyota. Фиксируем стоимость до начала работ, показываем изношенные детали и даём гарантию 6 месяцев или 10 000 км.",
  phone: "+998 71 200 45 90",
  address: "г. Ташкент, ул. Фаргона Йули, 23Б (ориентир — мост Куйлюк)",
  work_hours: "Пн–Сб: 08:30 – 20:00 · Вс: 09:30 – 17:00",
  promo_banner:
    "Компьютерная диагностика OBD-II бесплатно при замене масла двигателя в этом месяце",
  stat_cars_value: "4 800+",
  stat_cars_label: "Авто обслужено в Ташкенте",
  stat_warranty_value: "6 мес",
  stat_warranty_label: "Официальная гарантия на работы",
  stat_diagnostic_value: "20 мин",
  stat_diagnostic_label: "Среднее время полной диагностики",
};

export const SERVICE_CATEGORIES = [
  "Все услуги",
  "ТО и масла",
  "Диагностика",
  "Ходовая",
  "Двигатель и КПП",
  "Электрика и гибриды",
] as const;

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Замена масла двигателя и масляного фильтра",
    category: "ТО и масла",
    description:
      "Слив отработанного масла, замена фильтра, сброс межсервисного интервала и проверка уровней техжидкостей.",
    priceUzs: 140000,
    durationMin: 35,
    isPopular: true,
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Полное плановое ТО (масло + 3 фильтра + осмотр ходовой)",
    category: "ТО и масла",
    description:
      "Замена моторного масла, воздушного, салонного и топливного фильтров, осмотр подвески на подъёмнике.",
    priceUzs: 360000,
    durationMin: 75,
    isPopular: true,
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Компьютерная диагностика OBD-II всех блоков",
    category: "Диагностика",
    description:
      "Чтение и расшифровка ошибок двигателя, АКПП, ABS, подушек безопасности и систем климата с распечаткой отчёта.",
    priceUzs: 180000,
    durationMin: 25,
    isPopular: true,
    sortOrder: 3,
  },
  {
    id: 4,
    title: "Предпродажная проверка автомобиля (64 пункта)",
    category: "Диагностика",
    description:
      "Проверка ЛКП толщиномером, компьютерная диагностика, осмотр ходовой, проверка компрессии и течей.",
    priceUzs: 450000,
    durationMin: 60,
    isPopular: false,
    sortOrder: 4,
  },
  {
    id: 5,
    title: "Развал-схождение 3D (передняя + задняя ось)",
    category: "Ходовая",
    description:
      "Точная регулировка углов установки колёс на 3D-стенде после ремонта подвески или сезонной переобувки.",
    priceUzs: 220000,
    durationMin: 40,
    isPopular: true,
    sortOrder: 5,
  },
  {
    id: 6,
    title: "Замена тормозных колодок (одна ось) + профилактика суппортов",
    category: "Ходовая",
    description:
      "Снятие изношенных колодок, очистка и смазка направляющих суппортов, проверка остаточной толщины дисков.",
    priceUzs: 190000,
    durationMin: 45,
    isPopular: false,
    sortOrder: 6,
  },
  {
    id: 7,
    title: "Частичная или аппаратная замена масла в АКПП",
    category: "Двигатель и КПП",
    description:
      "Замена трансмиссионной жидкости с выставлением уровня по температуре и адаптацией коробки.",
    priceUzs: 480000,
    durationMin: 90,
    isPopular: true,
    sortOrder: 7,
  },
  {
    id: 8,
    title: "Замена ремня или цепи ГРМ",
    category: "Двигатель и КПП",
    description:
      "Установка комплекта ГРМ по заводским меткам, проверка роликов, натяжителя и состояния помпы.",
    priceUzs: 750000,
    durationMin: 180,
    isPopular: false,
    sortOrder: 8,
  },
  {
    id: 9,
    title: "Диагностика и обслуживание гибридов и электромобилей (BYD, Lixiang)",
    category: "Электрика и гибриды",
    description:
      "Проверка состояния высоковольтной батареи (SOH), балансировка ячеек, проверка инвертора и системы охлаждения.",
    priceUzs: 390000,
    durationMin: 60,
    isPopular: true,
    sortOrder: 9,
  },
  {
    id: 10,
    title: "Заправка и диагностика автокондиционера (R134a / R1234yf)",
    category: "Электрика и гибриды",
    description:
      "Вакуумирование системы, проверка герметичности, долив компрессорного масла и точная заправка фреоном по весам.",
    priceUzs: 280000,
    durationMin: 50,
    isPopular: false,
    sortOrder: 10,
  },
];

export const DEFAULT_QA_ENTRIES: QaEntryItem[] = [
  {
    id: 1,
    question: "Сколько стоит замена масла двигателя?",
    normalizedQuestion: normalizeQuestion("Сколько стоит замена масла двигателя?"),
    answer:
      "Работа по замене масла и масляного фильтра стоит 140 000 сум (занимает около 35 минут). Полное плановое ТО с тремя фильтрами и осмотром ходовой — 360 000 сум. Масло и фильтры можно привезти свои или подобрать у нас на складе.",
    source: "admin",
    usageCount: 12,
    createdAt: "2026-11-20T09:00:00.000Z",
    updatedAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: 2,
    question: "Где вы находитесь и какой график работы?",
    normalizedQuestion: normalizeQuestion("Где вы находитесь и какой график работы?"),
    answer:
      "Мы находимся в Ташкенте по адресу: ул. Фаргона Йули, 23Б (ориентир — мост Куйлюк). Работаем Пн–Сб с 08:30 до 20:00, в воскресенье с 09:30 до 17:00. Телефон приёмки: +998 71 200 45 90.",
    source: "admin",
    usageCount: 8,
    createdAt: "2026-11-20T09:05:00.000Z",
    updatedAt: "2026-11-20T09:05:00.000Z",
  },
  {
    id: 3,
    question: "Сколько стоит компьютерная диагностика?",
    normalizedQuestion: normalizeQuestion("Сколько стоит компьютерная диагностика?"),
    answer:
      "Компьютерная диагностика OBD-II всех электронных блоков стоит 180 000 сум и занимает 20–25 минут. При замене масла двигателя в этом месяце диагностика проходит бесплатно.",
    source: "admin",
    usageCount: 15,
    createdAt: "2026-11-20T09:10:00.000Z",
    updatedAt: "2026-11-20T09:10:00.000Z",
  },
  {
    id: 4,
    question: "Вы обслуживаете Chevrolet Cobalt, Gentra и BYD?",
    normalizedQuestion: normalizeQuestion("Вы обслуживаете Chevrolet Cobalt, Gentra и BYD?"),
    answer:
      "Да, Chevrolet (Cobalt, Gentra, Lacetti, Malibu, Tracker, Monza) — наш основной профиль, все ходовые запчасти и расходники держим в наличии. Также у нас есть отдельный пост для гибридов и электромобилей BYD (Song Plus, Chazor, Han) с диагностикой батареи (SOH) за 390 000 сум.",
    source: "admin",
    usageCount: 6,
    createdAt: "2026-11-20T09:15:00.000Z",
    updatedAt: "2026-11-20T09:15:00.000Z",
  },
];
