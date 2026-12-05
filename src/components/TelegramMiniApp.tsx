"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Script from "next/script";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Wrench,
  CalendarCheck,
  Bot,
  Check,
  Plus,
  Send,
  Phone,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Trash2,
  Database,
  Sparkles,
} from "lucide-react";
import type {
  ChatMessageItem,
  ServiceItem,
  SiteContentMap,
} from "@/lib/types";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred: (type: "success" | "warning" | "error") => void;
  };
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

type MiniTab = "services" | "booking" | "ai";

interface TelegramMiniAppProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

export function TelegramMiniApp({ content, services }: TelegramMiniAppProps) {
  const [tab, setTab] = useState<MiniTab>("services");
  const [tgUserName, setTgUserName] = useState<string>("");
  const [isInsideTelegram, setIsInsideTelegram] = useState(false);

  // Выбор услуг
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    services.length > 0 ? [services[0].id] : []
  );

  // Форма записи
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingDoneId, setBookingDoneId] = useState<number | null>(null);

  // Встроенный AI-чат
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const initTelegramSdk = () => {
    const webapp = window.Telegram?.WebApp;
    if (!webapp) return;
    webapp.ready();
    webapp.expand();
    setIsInsideTelegram(true);
    const user = webapp.initDataUnsafe?.user;
    if (user?.first_name) {
      const full = [user.first_name, user.last_name].filter(Boolean).join(" ");
      setTgUserName(full);
      setName((prev) => prev || full);
    }
  };

  useEffect(() => {
    initTelegramSdk();

    const key = "apex_tg_chat_session_v1";
    const existing = window.localStorage.getItem(key);
    const sid =
      existing ||
      `tg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    if (!existing) window.localStorage.setItem(key, sid);
    setSessionId(sid);

    fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: ChatMessageItem[] } | null) => {
        if (data?.messages) setMessages(data.messages);
      })
      .catch(() => {});
  }, []);

  const selectedServices = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const estimatedUzs = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.priceUzs, 0),
    [selectedServices]
  );

  const toggleService = (id: number) => {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBooking = async (e: FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    if (name.trim().length < 2) {
      setBookingError("Укажите ваше имя");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setBookingError("Введите номер в формате +998 XX XXX XX XX");
      return;
    }
    if (carModel.trim().length < 2) {
      setBookingError("Укажите марку и модель авто");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          carModel: carModel.trim(),
          message:
            message.trim() ||
            (selectedServices.length > 0
              ? `Запись из Telegram Mini App: ${selectedServices
                  .map((s) => s.title)
                  .join(", ")}`
              : "Запись через Telegram Mini App"),
          selectedServices: selectedServices.map((s) => s.title).join(", "),
          estimatedUzs,
          source: "telegram_mini_app",
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(d?.error || "Ошибка отправки");
      }
      const d = (await res.json()) as { feedback: { id: number } };
      setBookingDoneId(d.feedback.id);
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("success");
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Ошибка отправки заявки"
      );
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred("error");
    } finally {
      setSubmitting(false);
    }
  };

  const sendChat = async (e: FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: text }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          userMessage: ChatMessageItem;
          assistantMessage: ChatMessageItem;
        };
        setMessages((prev) => [
          ...prev,
          data.userMessage,
          data.assistantMessage,
        ]);
      }
    } finally {
      setChatLoading(false);
    }
  };

  const saveEdit = async (id: number) => {
    if (!editDraft.trim()) return;
    const res = await fetch(`/api/chat/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editDraft.trim(), sessionId }),
    });
    if (res.ok) {
      const d = (await res.json()) as { message: ChatMessageItem };
      setMessages((prev) => prev.map((m) => (m.id === id ? d.message : m)));
      setEditingId(null);
    }
  };

  const deleteMessage = async (id: number) => {
    const res = await fetch(
      `/api/chat/${id}?sessionId=${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-[#0F2537] pb-24 text-[#F5F5F2]">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={initTelegramSdk}
      />

      {/* Шапка Mini App */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#132C42]/95 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D5BFF]/15 text-[#1D5BFF]">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wider text-white">
                {content.brand_name}
              </div>
              <div className="font-mono text-[10px] text-[#8E959E]">
                {tgUserName
                  ? `Привет, ${tgUserName}`
                  : isInsideTelegram
                    ? "TELEGRAM MINI APP · UZS"
                    : "MINI APP PREVIEW · ТАШКЕНТ"}
              </div>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-[#C5CAD0] hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            Сайт
          </Link>
        </div>
      </header>

      <main className="flex-1 px-4 py-4">
        {/* Вкладка 1: Прайс UZS */}
        {tab === "services" && (
          <div className="space-y-3" data-testid="tg-services-tab">
            <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/hero-garage.jpg"
                alt="Автомобили на обслуживании в автосервисе"
                fill
                sizes="448px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2537] via-[#0F2537]/25 to-transparent" />
              <div className="absolute right-3 bottom-3 left-3 text-xs text-white">
                <div className="font-display text-sm font-bold">
                  {content.brand_name} · {content.city}
                </div>
                <div className="text-[11px] text-[#DCE7F3]">
                  ТО, диагностика и ремонт с ценами в сумах
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#17344D] p-3.5 text-xs text-[#C5CAD0]">
              <div className="flex items-center gap-2 text-white">
                <MapPin className="h-3.5 w-3.5 text-[#1D5BFF]" />
                <span className="font-semibold">{content.address}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-[#1D5BFF] tabular-nums">
                <Phone className="h-3.5 w-3.5" />
                <span>{content.phone}</span>
              </div>
            </div>

            {services.map((s) => {
              const checked = selectedIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleService(s.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    checked
                      ? "border-[#1D5BFF] bg-[#1D5BFF]/12"
                      : "border-white/10 bg-[#17344D]"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {s.title}
                    </div>
                    <div className="mt-1 text-[11px] text-[#9BA3AC]">
                      {s.category} · ~{s.durationMin} мин
                    </div>
                    <div className="mt-2 font-mono text-sm font-bold text-[#1D5BFF] tabular-nums">
                      {formatUzs(s.priceUzs)}
                    </div>
                  </div>
                  <div
                    className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      checked
                        ? "bg-[#137A55] text-white"
                        : "border border-white/15 text-[#9BA3AC]"
                    }`}
                  >
                    {checked ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </div>
                </button>
              );
            })}

            {selectedServices.length > 0 && (
              <div className="sticky bottom-20 rounded-2xl border border-[#1D5BFF]/40 bg-[#17344D] p-3.5 shadow-2xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#C5CAD0]">
                    Выбрано услуг: {selectedServices.length}
                  </span>
                  <span className="font-mono text-base font-bold text-[#1D5BFF] tabular-nums">
                    {formatUzs(estimatedUzs)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("booking")}
                  className="mt-2.5 w-full rounded-xl bg-[#1D5BFF] py-2.5 text-xs font-semibold text-white"
                >
                  Перейти к записи
                </button>
              </div>
            )}
          </div>
        )}

        {/* Вкладка 2: Быстрая запись */}
        {tab === "booking" && (
          <div data-testid="tg-booking-tab">
            {bookingDoneId ? (
              <div
                data-testid="tg-booking-success"
                className="rounded-2xl border border-[#137A55]/40 bg-[#17344D] p-6 text-center"
              >
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#52B788]" />
                <h2 className="mt-3 font-display text-xl font-bold">
                  Заявка #{bookingDoneId} отправлена
                </h2>
                <p className="mt-2 text-xs text-[#9BA3AC]">
                  Заявка передана в админ-панель и в Telegram-бот приёмки. Мастер
                  свяжется с вами в ближайшее время.
                </p>
                <button
                  type="button"
                  onClick={() => setBookingDoneId(null)}
                  className="mt-4 rounded-xl bg-[#1D5BFF] px-4 py-2 text-xs font-semibold text-white"
                >
                  Новая заявка
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleBooking}
                className="space-y-3.5 rounded-2xl border border-white/10 bg-[#17344D] p-4"
              >
                <h2 className="font-display text-lg font-bold">
                  Запись на сервис
                </h2>
                {selectedServices.length > 0 && (
                  <div className="rounded-xl border border-[#1D5BFF]/30 bg-[#1D5BFF]/10 p-3 text-xs">
                    <div className="flex justify-between font-semibold text-[#9CC0FF]">
                      <span>Услуг: {selectedServices.length}</span>
                      <span className="font-mono tabular-nums">
                        {formatUzs(estimatedUzs)}
                      </span>
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ваше имя"
                  data-testid="tg-name-input"
                  className="w-full rounded-xl border border-white/12 bg-[#0F2537] px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                  placeholder="+998 90 123 45 67"
                  data-testid="tg-phone-input"
                  className="w-full rounded-xl border border-white/12 bg-[#0F2537] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums"
                />
                <input
                  type="text"
                  required
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="Марка и модель (например, Chevrolet Cobalt)"
                  data-testid="tg-car-input"
                  className="w-full rounded-xl border border-white/12 bg-[#0F2537] px-3.5 py-2.5 text-sm text-white"
                />
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Комментарий или удобное время визита..."
                  className="w-full rounded-xl border border-white/12 bg-[#0F2537] px-3.5 py-2.5 text-sm text-white"
                />

                {bookingError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="tg-submit-btn"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D5BFF] py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting ? "Отправка..." : "Отправить заявку"}
                  </span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Вкладка 3: Встроенный AI-ассистент */}
        {tab === "ai" && (
          <div className="space-y-3" data-testid="tg-ai-tab">
            <div className="space-y-2.5">
              {messages.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#17344D] p-4 text-xs text-[#C5CAD0]">
                  Спросите про цены в сумах, сроки ремонта или диагностику авто —
                  отвечу из базы знаний сервиса или через AI-агента.
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3 text-xs ${
                      m.role === "user"
                        ? "ml-8 bg-[#1D5BFF] text-white"
                        : "mr-6 border border-white/10 bg-[#17344D] text-[#ECEEF0]"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <div className="mb-1 flex items-center gap-1 font-mono text-[10px] text-[#52B788]">
                        {m.source === "admin_kb" ? (
                          <>
                            <Database className="h-3 w-3" /> База админки
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 text-[#9CC0FF]" /> AI
                            (сохранено в БД)
                          </>
                        )}
                      </div>
                    )}

                    {editingId === m.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="w-full rounded-lg bg-[#0F2537] p-2 text-xs text-white"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => void saveEdit(m.id)}
                            className="rounded bg-[#137A55] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Сохранить
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded bg-white/10 px-2.5 py-1 text-[11px]"
                          >
                            Отмена
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    )}

                    <div className="mt-1.5 flex items-center gap-3 text-[10px] opacity-75">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(m.id);
                          setEditDraft(m.content);
                        }}
                        className="inline-flex items-center gap-1"
                      >
                        <Pencil className="h-3 w-3" /> Изм.
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteMessage(m.id)}
                        className="inline-flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" /> Удал.
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendChat} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ваш вопрос мастеру AI..."
                className="flex-1 rounded-xl border border-white/12 bg-[#17344D] px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1D5BFF] text-white disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Нижняя панель навигации Telegram Mini App */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 mx-auto max-w-md border-t border-white/10 bg-[#132C42]/95 px-3 py-2 backdrop-blur-md">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "services" as const, label: "Прайс UZS", icon: Wrench },
            { id: "booking" as const, label: "Запись", icon: CalendarCheck },
            { id: "ai" as const, label: "AI-мастер", icon: Bot },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                data-testid={`tg-nav-${item.id}`}
                className={`relative flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold ${
                  active ? "text-white" : "text-[#8E959E]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tg-active-nav"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[#1D5BFF]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
