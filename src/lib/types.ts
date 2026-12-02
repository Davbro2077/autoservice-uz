export interface SiteContentMap {
  brand_name: string;
  city: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  phone: string;
  address: string;
  work_hours: string;
  promo_banner: string;
  stat_cars_value: string;
  stat_cars_label: string;
  stat_warranty_value: string;
  stat_warranty_label: string;
  stat_diagnostic_value: string;
  stat_diagnostic_label: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  category: string;
  description: string;
  priceUzs: number;
  durationMin: number;
  isPopular: boolean;
  sortOrder: number;
}

export interface QaEntryItem {
  id: number;
  question: string;
  normalizedQuestion: string;
  answer: string;
  source: "admin" | "ai";
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageItem {
  id: number;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  source: "admin_kb" | "ai" | "user";
  qaEntryId: number | null;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackItem {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  message: string;
  selectedServices: string;
  estimatedUzs: number;
  source: "website" | "telegram_mini_app";
  status: "new" | "in_progress" | "done";
  telegramSent: boolean;
  createdAt: string;
}
