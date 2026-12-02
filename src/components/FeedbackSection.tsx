"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Send,
  AlertCircle,
} from "lucide-react";
import type { SiteContentMap } from "@/lib/types";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

const POPULAR_CARS = [
  "Chevrolet Cobalt",
  "Chevrolet Gentra",
  "Chevrolet Malibu 2",
  "BYD Song Plus",
  "Kia K5",
  "Hyundai Sonata",
];

interface FeedbackSectionProps {
  content: SiteContentMap;
  selectedServiceTitles: string[];
  estimatedUzs: number;
  source?: "website" | "telegram_mini_app";
}

export function FeedbackSection({
  content,
  selectedServiceTitles,
  estimatedUzs,
  source = "website",
}: FeedbackSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    id?: number;
    telegramSent?: boolean;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Укажите ваше имя (минимум 2 символа).");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Введите корректный номер Узбекистана в формате +998 XX XXX XX XX.");
      return;
    }
    if (carModel.trim().length < 2) {
      setError("Укажите марку и модель автомобиля.");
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
            (selectedServiceTitles.length > 0
              ? `Запись по калькулятору: ${selectedServiceTitles.join(", ")}`
              : "Запрос на консультацию и запись в автосервис"),
          selectedServices: selectedServiceTitles.join(", "),
          estimatedUzs,
          source,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Не удалось отправить заявку");
      }

      const data = (await res.json()) as {
        feedback?: { id: number; telegramSent?: boolean };
      };
      setSubmittedInfo({
        id: data.feedback?.id,
        telegramSent: data.feedback?.telegramSent,
      });
      setName("");
      setPhone("+998 ");
      setCarModel("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ошибка отправки. Позвоните нам напрямую."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className="border-b border-black/10 bg-[#F4F3EF] py-16 text-[#141619] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Левая часть: контакты */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E85D04]">
              ОБРАТНАЯ СВЯЗЬ И ЗАПИСЬ
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Запишитесь в бокс на удобное время
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525860] sm:text-base">
              Заявка сразу попадает в CRM автосервиса и в нашего Telegram-бота —
              мастер-приёмщик перезвонит в течение 10 минут для подтверждения
              времени и сметы.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-black/10 bg-white p-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <div className="text-xs font-medium text-[#6B7280]">
                    Телефон приёмки
                  </div>
                  <a
                    href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                    className="mt-0.5 block font-mono text-base font-bold text-[#141619] tabular-nums hover:text-[#E85D04]"
                  >
                    {content.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-black/10 bg-white p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <div className="text-xs font-medium text-[#6B7280]">
                    Адрес сервиса
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#141619]">
                    {content.address}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-black/10 bg-white p-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D04]" />
                <div>
                  <div className="text-xs font-medium text-[#6B7280]">
                    Режим работы
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#141619]">
                    {content.work_hours}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Правая часть: форма */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="rounded-2xl border border-black/12 bg-white p-6 shadow-sm sm:p-8"
            >
              {submittedInfo ? (
                <div
                  data-testid="feedback-success"
                  className="py-8 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2B9348]/15 text-[#2B9348]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#141619]">
                    Заявка принята
                    {submittedInfo.id ? ` #${submittedInfo.id}` : ""}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#525860]">
                    Мы сохранили обращение в системе приёмки
                    {submittedInfo.telegramSent
                      ? " и мгновенно отправили уведомление мастеру в Telegram-бот."
                      : ". Мастер свяжется с вами в ближайшее время."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedInfo(null)}
                    className="mt-6 rounded-xl bg-[#141619] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2A2E35]"
                  >
                    Отправить ещё одну заявку
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {selectedServiceTitles.length > 0 && (
                    <div className="rounded-xl border border-[#E85D04]/30 bg-[#FFF5EE] p-4">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#C94B00]">
                        <span>Выбрано из калькулятора ({selectedServiceTitles.length})</span>
                        <span className="font-mono text-sm tabular-nums">
                          {formatUzs(estimatedUzs)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#525860]">
                        {selectedServiceTitles.join(" · ")}
                      </p>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#525860]"
                      >
                        Ваше имя *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Например, Азиз"
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#FAFAF8] px-4 py-3 text-sm text-[#141619] focus:border-[#E85D04] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#525860]"
                      >
                        Телефон (+998) *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                        placeholder="+998 90 123 45 67"
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#FAFAF8] px-4 py-3 font-mono text-sm text-[#141619] tabular-nums focus:border-[#E85D04] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-car"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#525860]"
                    >
                      Марка и модель автомобиля *
                    </label>
                    <input
                      id="booking-car"
                      type="text"
                      required
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      placeholder="Например, Chevrolet Cobalt 2023"
                      className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#FAFAF8] px-4 py-3 text-sm text-[#141619] focus:border-[#E85D04] focus:bg-white focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {POPULAR_CARS.map((car) => (
                        <button
                          key={car}
                          type="button"
                          onClick={() => setCarModel(car)}
                          className="rounded-lg border border-black/10 bg-[#F4F3EF] px-2.5 py-1 text-[11px] font-medium text-[#343A40] transition-colors hover:border-[#E85D04] hover:text-[#E85D04]"
                        >
                          {car}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#525860]"
                    >
                      Опишите задачу или удобное время
                    </label>
                    <textarea
                      id="booking-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Стук в передней подвеске при повороте, нужна диагностика завтра утром..."
                      className="mt-1.5 w-full rounded-xl border border-black/15 bg-[#FAFAF8] px-4 py-3 text-sm text-[#141619] focus:border-[#E85D04] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E85D04] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#F46B15] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {submitting ? "Отправка заявки..." : "Отправить заявку в сервис"}
                    </span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
