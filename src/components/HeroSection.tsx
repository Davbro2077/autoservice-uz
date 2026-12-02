"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Calculator,
  Clock,
  Cpu,
  Gauge,
  MapPin,
  Shield,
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
    code: "SYS-01",
    label: "Двигатель и ТО",
    category: "ТО и масла",
    icon: Cog,
    summary: "Эндоскопия цилиндров, замер компрессии, замена масла и комплекта ГРМ.",
    priceFrom: 140000,
    timeMin: 35,
    bayStatus: "Пост №1 свободен",
  },
  {
    id: "obd",
    code: "SYS-02",
    label: "OBD-II Диагностика",
    category: "Диагностика",
    icon: Cpu,
    summary: "Дилерские сканеры Launch / GDS для Chevrolet, Kia, Hyundai, Toyota и BYD.",
    priceFrom: 180000,
    timeMin: 25,
    bayStatus: "Приём без очереди",
  },
  {
    id: "chassis",
    code: "SYS-03",
    label: "Ходовая и 3D-развал",
    category: "Ходовая",
    icon: Gauge,
    summary: "Вибростенд, замена рычагов, амортизаторов, тормозной системы и 3D-схождение.",
    priceFrom: 190000,
    timeMin: 40,
    bayStatus: "Подъёмник №3 готов",
  },
  {
    id: "hybrid",
    code: "SYS-04",
    label: "Гибриды и EV (BYD)",
    category: "Электрика и гибриды",
    icon: BatteryCharging,
    summary: "Оценка ресурса высоковольтной батареи (SOH), охлаждение инвертора, прошивка.",
    priceFrom: 390000,
    timeMin: 60,
    bayStatus: "Спецпост EV активен",
  },
] as const;

export function HeroSection({
  content,
  onQuickSelectCategory,
}: HeroSectionProps) {
  const [activeNodeId, setActiveNodeId] = useState<string>(DIAGNOSTIC_NODES[0].id);
  const activeNode =
    DIAGNOSTIC_NODES.find((node) => node.id === activeNodeId) ??
    DIAGNOSTIC_NODES[0];

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0E1012]">
      {/* Техническая сетка фона */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Левая колонка: оффер и метрики */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#16191D] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#D5D8DC]"
            >
              <span className="h-2 w-2 rounded-full bg-[#2B9348]" />
              <span>{content.hero_badge}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[56px]"
            >
              {content.hero_title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-2xl text-base leading-relaxed text-[#A8B0B9] sm:text-lg"
            >
              {content.hero_subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#booking"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#E85D04] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#F46B15] active:translate-y-0"
              >
                <span>Записаться на сервис</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#calculator"
                className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#16191D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#E85D04]/60 hover:bg-[#1C2026]"
              >
                <Calculator className="h-4 w-4 text-[#E85D04]" />
                <span>Рассчитать ТО в сумах</span>
              </a>
            </motion.div>

            {/* Адрес и график */}
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#9BA3AC]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E85D04]" />
                {content.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#E85D04]" />
                {content.work_hours}
              </span>
            </div>

            {/* 3 ключевых показателя */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div>
                <div className="font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">
                  {content.stat_cars_value}
                </div>
                <div className="mt-1 text-xs text-[#8E959E]">
                  {content.stat_cars_label}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">
                  {content.stat_warranty_value}
                </div>
                <div className="mt-1 text-xs text-[#8E959E]">
                  {content.stat_warranty_label}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#E85D04] tabular-nums sm:text-3xl">
                  {content.stat_diagnostic_value}
                </div>
                <div className="mt-1 text-xs text-[#8E959E]">
                  {content.stat_diagnostic_label}
                </div>
              </div>
            </div>
          </div>

          {/* Правая колонка: интерактивный пульт диагностики постов */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/12 bg-[#16191D] p-5 shadow-2xl sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8E959E]">
                    DIAGNOSTIC BAY MONITOR
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">
                    Быстрый подбор узла и ориентир цены
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2B9348]/15 px-2.5 py-1 font-mono text-[11px] text-[#52B788]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#2B9348]" />
                  ONLINE
                </span>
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
                      className={`relative rounded-xl border p-3.5 text-left transition-colors ${
                        isActive
                          ? "border-[#E85D04] bg-[#E85D04]/12 text-white"
                          : "border-white/10 bg-[#0E1012]/70 text-[#A8B0B9] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? "text-[#E85D04]" : "text-[#8E959E]"
                          }`}
                        />
                        <span className="font-mono text-[10px] text-[#8E959E]">
                          {node.code}
                        </span>
                      </div>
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
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 rounded-xl border border-white/10 bg-[#0E1012] p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#52B788]">
                      {activeNode.bayStatus}
                    </span>
                    <span className="font-mono text-[#8E959E]">
                      ~ {activeNode.timeMin} мин
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#D5D8DC]">
                    {activeNode.summary}
                  </p>

                  <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-3.5">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#8E959E]">
                        Стоимость от
                      </div>
                      <div className="font-display text-xl font-bold text-white tabular-nums">
                        {formatUzs(activeNode.priceFrom)}
                      </div>
                    </div>

                    <a
                      href="#services"
                      onClick={() => onQuickSelectCategory?.(activeNode.category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E85D04]/40 bg-[#E85D04]/15 px-3 py-2 text-xs font-semibold text-[#FF8C42] transition-colors hover:bg-[#E85D04] hover:text-white"
                    >
                      <span>Смотреть прайс</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 flex items-center justify-between rounded-lg bg-[#111418] px-3.5 py-2.5 text-xs text-[#9BA3AC]">
                <span className="inline-flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#E85D04]" />
                  Запчасти оригинал и проверенные аналоги на складе
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
