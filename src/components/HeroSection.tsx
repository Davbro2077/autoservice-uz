"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Clock,
  Cpu,
  Gauge,
  MapPin,
  BatteryCharging,
  Cog,
} from "lucide-react";
import type { SiteContentMap } from "@/lib/types";
import { formatUzs } from "@/lib/format";

interface HeroSectionProps {
  content: SiteContentMap;
  onQuickSelectCategory?: (category: string) => void;
}

const DIAGNOSTIC_NODES = [
  {
    id: "engine",
    label: "Двигатель и ТО",
    category: "ТО и масла",
    icon: Cog,
    summary:
      "Эндоскопия цилиндров, замер компрессии, замена масла и комплекта ГРМ.",
    priceFrom: 140000,
    timeMin: 35,
  },
  {
    id: "obd",
    label: "OBD-II диагностика",
    category: "Диагностика",
    icon: Cpu,
    summary:
      "Дилерские сканеры Launch и GDS для Chevrolet, Kia, Hyundai, Toyota и BYD.",
    priceFrom: 180000,
    timeMin: 25,
  },
  {
    id: "chassis",
    label: "Ходовая и 3D-развал",
    category: "Ходовая",
    icon: Gauge,
    summary:
      "Вибростенд, замена рычагов, амортизаторов, тормозной системы и 3D-схождение.",
    priceFrom: 190000,
    timeMin: 40,
  },
  {
    id: "hybrid",
    label: "Гибриды и EV (BYD)",
    category: "Электрика и гибриды",
    icon: BatteryCharging,
    summary:
      "Оценка ресурса высоковольтной батареи (SOH), охлаждение инвертора, диагностика узлов.",
    priceFrom: 390000,
    timeMin: 60,
  },
] as const;

export function HeroSection({
  content,
  onQuickSelectCategory,
}: HeroSectionProps) {
  const [activeNodeId, setActiveNodeId] = useState<string>(
    DIAGNOSTIC_NODES[0].id
  );
  const activeNode =
    DIAGNOSTIC_NODES.find((node) => node.id === activeNodeId) ??
    DIAGNOSTIC_NODES[0];

  return (
    <section className="border-b border-[#0D1B2A]/10 bg-[#F2F5F8] text-[#0D1B2A]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Левая колонка: главный оффер */}
          <div className="lg:col-span-7">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-[#0D1B2A] sm:text-5xl lg:text-[54px]"
            >
              {content.hero_title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-[#4A5D73] sm:text-lg"
            >
              {content.hero_subtitle}
            </motion.p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#booking"
                className="inline-flex items-center rounded-xl bg-[#1D5BFF] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1446CC]"
              >
                Записаться на сервис
              </a>

              <a
                href="#calculator"
                className="inline-flex items-center rounded-xl border border-[#0D1B2A]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#0D1B2A] transition-colors hover:border-[#1D5BFF] hover:text-[#1D5BFF]"
              >
                Рассчитать ТО в сумах
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#4A5D73]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#1D5BFF]" />
                {content.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#1D5BFF]" />
                {content.work_hours}
              </span>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#0D1B2A]/10 pt-8">
              <div>
                <div className="font-display text-2xl font-bold text-[#0D1B2A] tabular-nums sm:text-3xl">
                  {content.stat_cars_value}
                </div>
                <div className="mt-1 text-xs text-[#4A5D73]">
                  {content.stat_cars_label}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#0D1B2A] tabular-nums sm:text-3xl">
                  {content.stat_warranty_value}
                </div>
                <div className="mt-1 text-xs text-[#4A5D73]">
                  {content.stat_warranty_label}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#1D5BFF] tabular-nums sm:text-3xl">
                  {content.stat_diagnostic_value}
                </div>
                <div className="mt-1 text-xs text-[#4A5D73]">
                  {content.stat_diagnostic_label}
                </div>
              </div>
            </div>
          </div>

          {/* Правая колонка: контрастный пульт подбора узлов */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#0F2537]/10 bg-[#0F2537] p-5 text-[#F3F7FB] shadow-xl shadow-[#0F2537]/12 sm:p-6">
              <div className="border-b border-white/10 pb-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Ориентир цены по узлу
                </h2>
                <p className="mt-1 text-xs text-[#9FB3C8]">
                  Выберите систему автомобиля, чтобы перейти к прайсу
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {DIAGNOSTIC_NODES.map((node) => {
                  const Icon = node.icon;
                  const isActive = node.id === activeNode.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveNodeId(node.id)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        isActive
                          ? "border-[#5C92FF] bg-[#1D5BFF] text-white"
                          : "border-white/10 bg-[#17344D] text-[#CFE0F0] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? "text-white" : "text-[#7CA8FF]"
                        }`}
                      />
                      <div className="mt-2.5 text-xs font-semibold leading-snug">
                        {node.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeNode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4 rounded-xl border border-white/10 bg-[#132C42] p-4"
                >
                  <div className="flex items-center justify-between text-xs text-[#9FB3C8]">
                    <span>{activeNode.category}</span>
                    <span className="font-mono tabular-nums">
                      ~ {activeNode.timeMin} мин
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#E4EEF7]">
                    {activeNode.summary}
                  </p>

                  <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-3.5">
                    <div>
                      <div className="text-xs text-[#9FB3C8]">Стоимость от</div>
                      <div className="font-display text-xl font-bold text-white tabular-nums">
                        {formatUzs(activeNode.priceFrom)}
                      </div>
                    </div>

                    <a
                      href="#services"
                      onClick={() => onQuickSelectCategory?.(activeNode.category)}
                      className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2537] transition-colors hover:bg-[#E6EFFA]"
                    >
                      Открыть прайс
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
