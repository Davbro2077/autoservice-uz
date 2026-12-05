"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Calculator, Car, Clock, CheckCircle2 } from "lucide-react";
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
    label: "Седан и компакт",
    examples: "Cobalt, Gentra, Lacetti, Nexia 3, Onix",
    multiplier: 1.0,
  },
  {
    id: "crossover",
    label: "Кроссовер и гибрид",
    examples: "Tracker, Kia K5, Sonata, BYD Song Plus",
    multiplier: 1.15,
  },
  {
    id: "suv",
    label: "Бизнес и внедорожник",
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
      className="relative overflow-hidden border-b border-white/10 bg-[#0F2537] py-16 text-[#F3F7FB] sm:py-20"
    >
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/diagnostics-bay.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-[0.14]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2537]/85 via-[#0F2537]/90 to-[#0F2537]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Калькулятор стоимости ТО и ремонта
            </h2>
            <p className="mt-2 text-sm text-[#9FB3C8] sm:text-base">
              Выберите класс автомобиля и состав работ, чтобы получить точную
              сумму до приезда в сервис.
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
                        ? "border-[#5C92FF] bg-[#1D5BFF]"
                        : "border-white/12 bg-[#17344D] hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Car
                        className={`h-4 w-4 ${
                          active ? "text-white" : "text-[#7CA8FF]"
                        }`}
                      />
                      <span
                        className={`font-mono text-[11px] ${
                          active ? "text-white/90" : "text-[#9FB3C8]"
                        }`}
                      >
                        ×{item.multiplier.toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {item.label}
                    </div>
                    <div
                      className={`mt-1 text-[11px] leading-snug ${
                        active ? "text-white/85" : "text-[#9FB3C8]"
                      }`}
                    >
                      {item.examples}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Чек-лист работ */}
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
                        ? "border-[#34B384] bg-[#137A55]/25 text-white"
                        : "border-white/12 bg-[#17344D] text-[#D8E5F2] hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          checked ? "text-[#4AD29F]" : "text-[#6D869E]"
                        }`}
                      />
                      <span className="text-xs font-medium leading-snug sm:text-sm">
                        {service.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-[#9CC0FF] tabular-nums">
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
              className="sticky top-28 rounded-2xl border border-white/15 bg-[#17344D] p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Calculator className="h-5 w-5 text-[#7CA8FF]" />
                  <span className="font-display text-lg font-bold text-white">
                    Предварительный расчёт
                  </span>
                </div>
                <span className="rounded-md bg-white/10 px-2 py-1 text-xs text-[#D8E5F2]">
                  {tier.label}
                </span>
              </div>

              <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {selectedServices.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#9FB3C8]">
                    Выберите хотя бы одну услугу в списке слева
                  </p>
                ) : (
                  selectedServices.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 text-xs text-[#E4EEF7]"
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
                <div className="flex items-center justify-between text-xs text-[#9FB3C8]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#7CA8FF]" />
                    Ориентировочное время
                  </span>
                  <span className="font-mono text-white tabular-nums">
                    {totalMinutes > 0 ? `~ ${totalMinutes} мин` : "—"}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-sm text-[#CFE0F0]">Итого к оплате</span>
                  <motion.span
                    key={totalUzs}
                    initial={{ opacity: 0.4, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    data-testid="calculator-total"
                    className="font-display text-3xl font-bold text-white tabular-nums"
                  >
                    {formatUzs(totalUzs)}
                  </motion.span>
                </div>

                <button
                  type="button"
                  onClick={onApplyToBooking}
                  disabled={selectedServices.length === 0}
                  className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#1D5BFF] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1446CC] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Перенести расчёт в заявку
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
