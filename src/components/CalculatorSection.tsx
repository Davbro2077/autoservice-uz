"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Calculator, Car, Clock, CheckCircle2 } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { formatUzs } from "@/lib/format";

export interface CarTier {
  id: string;
  label: string;
  examples: string;
  multiplier: number;
}

export const CAR_TIERS: CarTier[] = [
  {
    id: "compact",
    label: "Седан / Компакт",
    examples: "Cobalt, Gentra, Lacetti, Nexia 3, Onix",
    multiplier: 1.0,
  },
  {
    id: "crossover",
    label: "Кроссовер / Гибрид",
    examples: "Tracker, Kia K5, Sonata, BYD Song Plus",
    multiplier: 1.15,
  },
  {
    id: "suv",
    label: "Бизнес / Внедорожник",
    examples: "Malibu 2, Captiva, Camry, Prado, Lixiang",
    multiplier: 1.3,
  },
];

interface CalculatorSectionProps {
  services: ServiceItem[];
  selectedServiceIds: number[];
  onToggleService: (id: number) => void;
  selectedTierId: string;
  onTierChange: (tierId: string) => void;
  onApplyToBooking: () => void;
}

export function CalculatorSection({
  services,
  selectedServiceIds,
  onToggleService,
  selectedTierId,
  onTierChange,
  onApplyToBooking,
}: CalculatorSectionProps) {
  const tier =
    CAR_TIERS.find((t) => t.id === selectedTierId) ?? CAR_TIERS[0];

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );

  const totalUzs = useMemo(() => {
    const raw = selectedServices.reduce((sum, s) => sum + s.priceUzs, 0);
    return Math.round((raw * tier.multiplier) / 5000) * 5000;
  }, [selectedServices, tier.multiplier]);

  const totalMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMin, 0),
    [selectedServices]
  );

  return (
    <section
      id="calculator"
      className="border-b border-white/10 bg-[#0E1012] py-16 text-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E85D04]">
              ИНТЕРАКТИВНАЯ СМЕТА
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Калькулятор стоимости ТО и ремонта
            </h2>
            <p className="mt-2 text-sm text-[#9BA3AC] sm:text-base">
              Выберите класс автомобиля и нужные работы — получите точный
              ориентир в узбекских сумах до приезда в бокс.
            </p>

            {/* Выбор класса авто */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {CAR_TIERS.map((item) => {
                const active = item.id === tier.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTierChange(item.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-[#E85D04] bg-[#E85D04]/15"
                        : "border-white/10 bg-[#16191D] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Car
                        className={`h-4 w-4 ${
                          active ? "text-[#E85D04]" : "text-[#8E959E]"
                        }`}
                      />
                      <span className="font-mono text-[11px] text-[#8E959E]">
                        ×{item.multiplier.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {item.label}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-[#9BA3AC]">
                      {item.examples}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Быстрый чек-лист популярных работ */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {services.slice(0, 8).map((service) => {
                const checked = selectedServiceIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => onToggleService(service.id)}
                    className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      checked
                        ? "border-[#2B9348] bg-[#2B9348]/12 text-white"
                        : "border-white/10 bg-[#16191D] text-[#C5CAD0] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          checked ? "text-[#52B788]" : "text-[#5A616A]"
                        }`}
                      />
                      <span className="text-xs font-medium leading-snug sm:text-sm">
                        {service.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#E85D04] tabular-nums">
                      {formatUzs(service.priceUzs)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Правая панель: итоговый расчёт */}
          <div className="lg:col-span-5">
            <motion.div
              layout
              className="sticky top-28 rounded-2xl border border-white/12 bg-[#16191D] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Calculator className="h-5 w-5 text-[#E85D04]" />
                  <span className="font-display text-lg font-bold">
                    Предварительный расчёт
                  </span>
                </div>
                <span className="rounded-md bg-white/8 px-2 py-1 font-mono text-[11px] text-[#C5CAD0]">
                  {tier.label}
                </span>
              </div>

              <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {selectedServices.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#8E959E]">
                    Отметьте хотя бы одну услугу слева или в прайс-листе выше
                  </p>
                ) : (
                  selectedServices.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 text-xs text-[#D5D8DC]"
                    >
                      <span className="truncate">{s.title}</span>
                      <span className="shrink-0 font-mono tabular-nums text-white">
                        {formatUzs(
                          Math.round((s.priceUzs * tier.multiplier) / 5000) *
                            5000
                        )}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="flex items-center justify-between text-xs text-[#9BA3AC]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#E85D04]" />
                    Ориентировочное время
                  </span>
                  <span className="font-mono text-white tabular-nums">
                    {totalMinutes > 0 ? `~ ${totalMinutes} мин` : "—"}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-sm text-[#C5CAD0]">Итого к оплате</span>
                  <motion.span
                    key={totalUzs}
                    initial={{ opacity: 0.4, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    data-testid="calculator-total"
                    className="font-display text-3xl font-bold text-[#E85D04] tabular-nums"
                  >
                    {formatUzs(totalUzs)}
                  </motion.span>
                </div>

                <button
                  type="button"
                  onClick={onApplyToBooking}
                  disabled={selectedServices.length === 0}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E85D04] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#F46B15] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Перенести расчёт в заявку</span>
                  <ArrowDownRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
