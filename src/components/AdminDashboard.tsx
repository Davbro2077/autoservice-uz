"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  Database,
  FileText,
  Inbox,
  KeyRound,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import type {
  ChatMessageItem,
  FeedbackItem,
  QaEntryItem,
  ServiceItem,
  SiteContentMap,
} from "@/lib/types";
import { DEFAULT_SITE_CONTENT, SERVICE_CATEGORIES } from "@/lib/defaults";
import { formatUzPhone, formatUzs } from "@/lib/format";

type AdminTab = "content" | "services" | "qa" | "messages" | "feedback";

const TABS: { id: AdminTab; label: string; icon: typeof FileText }[] = [
  { id: "content", label: "Контент сайта", icon: FileText },
  { id: "services", label: "Услуги и цены", icon: Wrench },
  { id: "qa", label: "База знаний AI (Q&A)", icon: Database },
  { id: "messages", label: "Сообщения чата", icon: MessageSquare },
  { id: "feedback", label: "Заявки", icon: Inbox },
];

export function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("content");
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [content, setContent] = useState<SiteContentMap>(DEFAULT_SITE_CONTENT);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [qaEntries, setQaEntries] = useState<QaEntryItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);

  // Формы добавления
  const [newService, setNewService] = useState({
    title: "",
    category: "ТО и масла",
    description: "",
    priceUzs: "200000",
    durationMin: "45",
    isPopular: false,
  });

  const [newQa, setNewQa] = useState({ question: "", answer: "" });
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editingQaDraft, setEditingQaDraft] = useState({
    question: "",
    answer: "",
  });

  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editingMsgDraft, setEditingMsgDraft] = useState("");

  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editingServiceDraft, setEditingServiceDraft] = useState({
    title: "",
    category: "",
    description: "",
    priceUzs: "0",
    durationMin: "30",
    isPopular: false,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [contentRes, servicesRes, qaRes, chatRes, feedbackRes] =
        await Promise.all([
          fetch("/api/content"),
          fetch("/api/services"),
          fetch("/api/qa"),
          fetch("/api/chat?all=1"),
          fetch("/api/feedback"),
        ]);

      if (contentRes.ok) {
        const d = (await contentRes.json()) as { content?: SiteContentMap };
        if (d.content) setContent(d.content);
      }
      if (servicesRes.ok) {
        const d = (await servicesRes.json()) as { services?: ServiceItem[] };
        if (d.services) setServices(d.services);
      }
      if (qaRes.ok) {
        const d = (await qaRes.json()) as { entries?: QaEntryItem[] };
        if (d.entries) setQaEntries(d.entries);
      }
      if (chatRes.ok) {
        const d = (await chatRes.json()) as { messages?: ChatMessageItem[] };
        if (d.messages) setChatMessages(d.messages);
      }
      if (feedbackRes.ok) {
        const d = (await feedbackRes.json()) as { feedbacks?: FeedbackItem[] };
        if (d.feedbacks) setFeedbacks(d.feedbacks);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data: { authenticated?: boolean }) => {
        const ok = Boolean(data.authenticated);
        setAuthenticated(ok);
        setAuthChecked(true);
        if (ok) void loadAllData();
      })
      .catch(() => {
        setAuthChecked(true);
      });
  }, [loadAllData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Неверный пароль");
      }
      setAuthenticated(true);
      setPassword("");
      await loadAllData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Ошибка входа");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  };

  // --- Контент ---
  const saveContent = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    if (res.ok) {
      showToast("Контент сайта сохранён в базе данных");
    } else {
      showToast("Ошибка сохранения контента");
    }
  };

  // --- Услуги ---
  const createService = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newService.title,
        category: newService.category,
        description: newService.description,
        priceUzs: Number(newService.priceUzs) || 0,
        durationMin: Number(newService.durationMin) || 30,
        isPopular: newService.isPopular,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { service: ServiceItem };
      setServices((prev) => [...prev, data.service]);
      setNewService({
        title: "",
        category: "ТО и масла",
        description: "",
        priceUzs: "200000",
        durationMin: "45",
        isPopular: false,
      });
      showToast("Услуга добавлена");
    }
  };

  const saveServiceEdit = async (id: number) => {
    const res = await fetch(`/api/services/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editingServiceDraft.title,
        category: editingServiceDraft.category,
        description: editingServiceDraft.description,
        priceUzs: Number(editingServiceDraft.priceUzs) || 0,
        durationMin: Number(editingServiceDraft.durationMin) || 30,
        isPopular: editingServiceDraft.isPopular,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { service: ServiceItem };
      setServices((prev) => prev.map((s) => (s.id === id ? data.service : s)));
      setEditingServiceId(null);
      showToast("Услуга обновлена");
    }
  };

  const deleteService = async (id: number) => {
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      showToast("Услуга удалена");
    }
  };

  // --- База знаний Q&A ---
  const createQa = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/qa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newQa),
    });
    if (res.ok) {
      const data = (await res.json()) as { entry: QaEntryItem };
      setQaEntries((prev) => [data.entry, ...prev]);
      setNewQa({ question: "", answer: "" });
      showToast("Вопрос и ответ добавлены в базу знаний AI");
    }
  };

  const saveQaEdit = async (id: number) => {
    const res = await fetch(`/api/qa/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingQaDraft),
    });
    if (res.ok) {
      const data = (await res.json()) as { entry: QaEntryItem };
      setQaEntries((prev) => prev.map((q) => (q.id === id ? data.entry : q)));
      setEditingQaId(null);
      showToast("Запись Q&A обновлена");
    }
  };

  const deleteQa = async (id: number) => {
    const res = await fetch(`/api/qa/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQaEntries((prev) => prev.filter((q) => q.id !== id));
      showToast("Запись Q&A удалена");
    }
  };

  // --- Сообщения чата ---
  const saveMsgEdit = async (id: number) => {
    const res = await fetch(`/api/chat/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editingMsgDraft }),
    });
    if (res.ok) {
      const data = (await res.json()) as { message: ChatMessageItem };
      setChatMessages((prev) =>
        prev.map((m) => (m.id === id ? data.message : m))
      );
      setEditingMsgId(null);
      showToast("Сообщение отредактировано");
    }
  };

  const deleteMsg = async (id: number) => {
    const res = await fetch(`/api/chat/${id}`, { method: "DELETE" });
    if (res.ok) {
      setChatMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("Сообщение удалено");
    }
  };

  // --- Заявки ---
  const updateFeedbackStatus = async (
    id: number,
    status: FeedbackItem["status"]
  ) => {
    const res = await fetch(`/api/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { feedback: FeedbackItem };
      setFeedbacks((prev) => prev.map((f) => (f.id === id ? data.feedback : f)));
      showToast("Статус заявки обновлён");
    }
  };

  const deleteFeedback = async (id: number) => {
    const res = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
      showToast("Заявка удалена");
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0E1012] text-sm text-[#9BA3AC]">
        Проверка сессии администратора...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0E1012] px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-white/12 bg-[#16191D] p-7 text-white shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E85D04]/15 text-[#E85D04]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">
                Админ-панель APEX GARAGE
              </h1>
              <p className="text-xs text-[#8E959E]">
                Управление сайтом, прайсом UZS, базой AI и заявками
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#9BA3AC]"
              >
                Пароль администратора
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль..."
                data-testid="admin-password-input"
                className="mt-1.5 w-full rounded-xl border border-white/12 bg-[#0E1012] px-4 py-3 text-sm text-white focus:border-[#E85D04] focus:outline-none"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              data-testid="admin-login-btn"
              className="w-full rounded-xl bg-[#E85D04] px-5 py-3 text-sm font-semibold text-white hover:bg-[#F46B15] disabled:opacity-50"
            >
              {loggingIn ? "Вход..." : "Войти в панель"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#8E959E]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              На сайт
            </Link>
            <span className="font-mono text-[11px]">По умолчанию: apex-admin-2026</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#141619]">
      {/* Верхняя панель админки */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#141619] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs text-[#C5CAD0] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              На сайт
            </Link>
            <h1 className="font-display text-base font-bold sm:text-lg">
              Панель управления · {content.brand_name}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAllData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs text-[#C5CAD0] hover:text-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Обновить
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Выйти
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-xl bg-[#141619] px-4 py-3 text-xs font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Навигация по вкладкам */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                data-testid={`admin-tab-${tab.id}`}
                className={`relative inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm ${
                  active
                    ? "text-white"
                    : "border border-black/12 bg-white text-[#343A40] hover:border-black/30"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-active-tab"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[#141619]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{tab.label}</span>
                {tab.id === "feedback" && feedbacks.length > 0 && (
                  <span className="relative z-10 rounded-full bg-[#E85D04] px-1.5 py-0.5 font-mono text-[10px] text-white">
                    {feedbacks.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Вкладка 1: Контент сайта */}
        {activeTab === "content" && (
          <form
            onSubmit={saveContent}
            className="mt-6 rounded-2xl border border-black/12 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold">
                  Контент публичного сайта
                </h2>
                <p className="text-xs text-[#5A616A]">
                  Изменения применяются на главной странице и в Telegram Mini App
                </p>
              </div>
              <button
                type="submit"
                data-testid="save-content-btn"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E85D04] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#F46B15]"
              >
                <Save className="h-4 w-4" />
                Сохранить контент
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#525860]">
                  Название автосервиса
                </label>
                <input
                  type="text"
                  value={content.brand_name}
                  onChange={(e) =>
                    setContent({ ...content, brand_name: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525860]">
                  Телефон (+998)
                </label>
                <input
                  type="text"
                  value={content.phone}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      phone: formatUzPhone(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 font-mono text-sm tabular-nums"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#525860]">
                  Заголовок Hero
                </label>
                <input
                  type="text"
                  value={content.hero_title}
                  data-testid="admin-hero-title-input"
                  onChange={(e) =>
                    setContent({ ...content, hero_title: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#525860]">
                  Подзаголовок Hero
                </label>
                <textarea
                  rows={2}
                  value={content.hero_subtitle}
                  onChange={(e) =>
                    setContent({ ...content, hero_subtitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#525860]">
                  Промо-баннер в шапке
                </label>
                <input
                  type="text"
                  value={content.promo_banner}
                  onChange={(e) =>
                    setContent({ ...content, promo_banner: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525860]">
                  Адрес
                </label>
                <input
                  type="text"
                  value={content.address}
                  onChange={(e) =>
                    setContent({ ...content, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#525860]">
                  График работы
                </label>
                <input
                  type="text"
                  value={content.work_hours}
                  onChange={(e) =>
                    setContent({ ...content, work_hours: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </form>
        )}

        {/* Вкладка 2: Услуги и цены (UZS) */}
        {activeTab === "services" && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={createService}
              className="rounded-2xl border border-black/12 bg-white p-6 shadow-sm"
            >
              <h2 className="font-display text-lg font-bold">
                Добавить услугу (цены в сумах)
              </h2>
              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <input
                  type="text"
                  required
                  placeholder="Название услуги"
                  value={newService.title}
                  onChange={(e) =>
                    setNewService({ ...newService, title: e.target.value })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm md:col-span-2"
                />
                <select
                  value={newService.category}
                  onChange={(e) =>
                    setNewService({ ...newService, category: e.target.value })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                >
                  {SERVICE_CATEGORIES.filter((c) => c !== "Все услуги").map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
                <input
                  type="number"
                  required
                  min={0}
                  step={5000}
                  placeholder="Цена в сумах"
                  value={newService.priceUzs}
                  onChange={(e) =>
                    setNewService({ ...newService, priceUzs: e.target.value })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 font-mono text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Краткое описание работ"
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      description: e.target.value,
                    })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm md:col-span-2"
                />
                <input
                  type="number"
                  required
                  min={5}
                  placeholder="Длительность (мин)"
                  value={newService.durationMin}
                  onChange={(e) =>
                    setNewService({
                      ...newService,
                      durationMin: e.target.value,
                    })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 font-mono text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E85D04] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#F46B15]"
                >
                  <Plus className="h-4 w-4" />
                  Добавить
                </button>
              </div>
            </form>

            <div className="overflow-hidden rounded-2xl border border-black/12 bg-white shadow-sm">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="border-b border-black/10 p-4 last:border-b-0"
                >
                  {editingServiceId === s.id ? (
                    <div className="grid gap-3 md:grid-cols-4">
                      <input
                        type="text"
                        value={editingServiceDraft.title}
                        onChange={(e) =>
                          setEditingServiceDraft({
                            ...editingServiceDraft,
                            title: e.target.value,
                          })
                        }
                        className="rounded-lg border border-black/15 px-3 py-2 text-sm md:col-span-2"
                      />
                      <input
                        type="number"
                        value={editingServiceDraft.priceUzs}
                        onChange={(e) =>
                          setEditingServiceDraft({
                            ...editingServiceDraft,
                            priceUzs: e.target.value,
                          })
                        }
                        className="rounded-lg border border-black/15 px-3 py-2 font-mono text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void saveServiceEdit(s.id)}
                          className="rounded-lg bg-[#2B9348] px-3 py-2 text-xs font-semibold text-white"
                        >
                          Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingServiceId(null)}
                          className="rounded-lg border border-black/15 px-3 py-2 text-xs"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold">{s.title}</div>
                        <div className="text-xs text-[#5A616A]">
                          {s.category} · {s.durationMin} мин · {s.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#E85D04] tabular-nums">
                          {formatUzs(s.priceUzs)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingServiceId(s.id);
                            setEditingServiceDraft({
                              title: s.title,
                              category: s.category,
                              description: s.description,
                              priceUzs: String(s.priceUzs),
                              durationMin: String(s.durationMin),
                              isPopular: s.isPopular,
                            });
                          }}
                          className="rounded-lg border border-black/12 p-2 hover:bg-[#F4F3EF]"
                          aria-label="Редактировать услугу"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteService(s.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          aria-label="Удалить услугу"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Вкладка 3: База знаний AI (Q&A) */}
        {activeTab === "qa" && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={createQa}
              className="rounded-2xl border border-black/12 bg-white p-6 shadow-sm"
            >
              <h2 className="font-display text-lg font-bold">
                Добавить вопрос-ответ в базу знаний AI
              </h2>
              <p className="mt-1 text-xs text-[#5A616A]">
                Если клиент задаст этот вопрос, ассистент мгновенно выдаст ответ
                из админки без обращения к внешней AI-модели.
              </p>
              <div className="mt-4 grid gap-3">
                <input
                  type="text"
                  required
                  placeholder="Вопрос клиента (например: Есть ли у вас эвакуатор?)"
                  value={newQa.question}
                  data-testid="admin-qa-question-input"
                  onChange={(e) =>
                    setNewQa({ ...newQa, question: e.target.value })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Точный ответ автосервиса (цены в сумах, условия)..."
                  value={newQa.answer}
                  data-testid="admin-qa-answer-input"
                  onChange={(e) =>
                    setNewQa({ ...newQa, answer: e.target.value })
                  }
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm"
                />
                <div>
                  <button
                    type="submit"
                    data-testid="admin-qa-add-btn"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E85D04] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#F46B15]"
                  >
                    <Plus className="h-4 w-4" />
                    Добавить в базу Q&A
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-3">
              {qaEntries.map((entry) => (
                <div
                  key={entry.id}
                  data-testid={`admin-qa-item-${entry.id}`}
                  className="rounded-2xl border border-black/12 bg-white p-5 shadow-sm"
                >
                  {editingQaId === entry.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editingQaDraft.question}
                        onChange={(e) =>
                          setEditingQaDraft({
                            ...editingQaDraft,
                            question: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm font-semibold"
                      />
                      <textarea
                        rows={3}
                        value={editingQaDraft.answer}
                        onChange={(e) =>
                          setEditingQaDraft({
                            ...editingQaDraft,
                            answer: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void saveQaEdit(entry.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2B9348] px-3.5 py-2 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingQaId(null)}
                          className="rounded-lg border border-black/15 px-3.5 py-2 text-xs"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {entry.source === "admin" ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#2B9348]/12 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#1F7A3A]">
                              <Database className="h-3 w-3" />
                              Админка
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#E85D04]/12 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#C94B00]">
                              <Sparkles className="h-3 w-3" />
                              Авто от AI
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-[#6B7280]">
                            Использовано: {entry.usageCount}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQaId(entry.id);
                              setEditingQaDraft({
                                question: entry.question,
                                answer: entry.answer,
                              });
                            }}
                            className="rounded-lg border border-black/12 p-1.5 hover:bg-[#F4F3EF]"
                            aria-label="Редактировать Q&A"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteQa(entry.id)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            aria-label="Удалить Q&A"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold text-[#141619]">
                        {entry.question}
                      </h3>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#495057]">
                        {entry.answer}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Вкладка 4: Сообщения чата */}
        {activeTab === "messages" && (
          <div className="mt-6 space-y-3">
            {chatMessages.length === 0 ? (
              <div className="rounded-2xl border border-black/12 bg-white p-10 text-center text-sm text-[#6B7280]">
                Сообщений в чате пока нет
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  data-testid={`admin-chat-msg-${msg.id}`}
                  className="rounded-2xl border border-black/12 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          msg.role === "user"
                            ? "bg-[#141619] text-white"
                            : "bg-[#E85D04]/12 text-[#C94B00]"
                        }`}
                      >
                        {msg.role === "user" ? "Клиент" : "Ассистент"}
                      </span>
                      <span className="font-mono text-[11px] text-[#6B7280]">
                        {msg.sessionId}
                      </span>
                      {msg.isEdited && (
                        <span className="text-[10px] text-[#6B7280]">
                          (изменено)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMsgId(msg.id);
                          setEditingMsgDraft(msg.content);
                        }}
                        className="rounded-lg border border-black/12 p-1.5 hover:bg-[#F4F3EF]"
                        aria-label="Редактировать сообщение"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteMsg(msg.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Удалить сообщение"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {editingMsgId === msg.id ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        rows={3}
                        value={editingMsgDraft}
                        onChange={(e) => setEditingMsgDraft(e.target.value)}
                        className="w-full rounded-xl border border-black/15 p-2.5 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void saveMsgEdit(msg.id)}
                          className="rounded-lg bg-[#2B9348] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMsgId(null)}
                          className="rounded-lg border border-black/15 px-3 py-1.5 text-xs"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-[#212529]">
                      {msg.content}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Вкладка 5: Заявки обратной связи */}
        {activeTab === "feedback" && (
          <div className="mt-6 space-y-3">
            {feedbacks.length === 0 ? (
              <div className="rounded-2xl border border-black/12 bg-white p-10 text-center text-sm text-[#6B7280]">
                Заявок с сайта и Telegram Mini App пока нет
              </div>
            ) : (
              feedbacks.map((item) => (
                <div
                  key={item.id}
                  data-testid={`admin-feedback-item-${item.id}`}
                  className="rounded-2xl border border-black/12 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-[#141619]">
                          {item.name}
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#E85D04] tabular-nums">
                          {item.phone}
                        </span>
                        <span className="rounded-md bg-[#F4F3EF] px-2 py-0.5 text-xs font-medium text-[#343A40]">
                          {item.carModel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700">
                          <Send className="h-3 w-3" />
                          {item.source === "telegram_mini_app"
                            ? "Telegram Mini App"
                            : "Сайт"}
                        </span>
                        {item.telegramSent && (
                          <span className="rounded-md bg-[#2B9348]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1F7A3A]">
                            Отправлено в TG-бот
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-[#343A40]">
                        {item.message}
                      </p>
                      {item.selectedServices && (
                        <p className="mt-1 text-xs text-[#6B7280]">
                          Услуги: {item.selectedServices} (
                          {formatUzs(item.estimatedUzs)})
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          void updateFeedbackStatus(
                            item.id,
                            e.target.value as FeedbackItem["status"]
                          )
                        }
                        className="rounded-lg border border-black/15 bg-[#FAFAF8] px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="new">Новая</option>
                        <option value="in_progress">В работе</option>
                        <option value="done">Завершена</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void deleteFeedback(item.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Удалить заявку"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
