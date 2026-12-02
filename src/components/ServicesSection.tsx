"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Clock, Plus, Search, Wrench } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { SERVICE_CATEGORIES } from "@/lib/defaults";
import { formatUzs } from "@/lib/format";

interface ServicesSectionProps {
  services: ServiceItem[];
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  selectedServiceIds: number[];
  onToggleService: (id: number) => void;
}

export function ServicesSection({
  services,
  activeCategory,
  onCategoryChange,
  selectedServiceIds,
  onToggleService,
}: ServicesSectionProps) {
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const existing = new Set<string>(SERVICE_CATEGORIES);
    services.forEach((s) => existing.add(s.category));
    return Array.from(existing);
  }, [services]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((service) => {
      const catMatch =
        activeCategory === "Все услуги" || service.category === activeCategory;
      const textMatch =
        !q ||
        service.title.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, activeCategory, query]);

  return (
    <section
      id="services"
      className="border-b border-black/10 bg-[#F4F3EF] py-16 text-[#141619] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E85D04]">
              ПРАЙС-ЛИСТ · УЗБЕКСКИЙ СУМ (UZS)
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141619] sm:text-4xl">
              Услуги и фиксированные цены
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#525860] sm:text-base">
              Без скрытых доплат после разборки. Выберите нужные работы — они
              автоматически попадут в калькулятор ТО ниже.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти услугу (масло, ГРМ, BYD)..."
              className="w-full rounded-xl border border-black/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#141619] placeholder:text-[#7A828C] focus:border-[#E85D04] focus:outline-none"
            />
          </div>
        </div>

        {/* Фильтр категорий с layoutId анимацией */}
        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? "text-white"
                    : "border border-black/12 bg-white text-[#343A40] hover:border-black/30"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="service-category-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#141619]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Табличный каталог услуг (spec-sheet layout) */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-black/12 bg-white shadow-sm">
          <div className="hidden grid-cols-12 border-b border-black/10 bg-[#ECEAE4] px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#525860] md:grid">
            <div className="col-span-6">Работа и состав</div>
            <div className="col-span-2">Категория</div>
            <div className="col-span-1 text-center">Время</div>
            <div className="col-span-2 text-right">Цена (UZS)</div>
            <div className="col-span-1 text-right">В расчёт</div>
          </div>

          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center px-6 py-14 text-center text-sm text-[#525860]"
              >
                <Wrench className="h-6 w-6 text-[#8E959E]" />
                <p className="mt-2 font-medium">
                  По вашему запросу услуг не найдено
                </p>
              </motion.div>
            ) : (
              filtered.map((service) => {
                const isSelected = selectedServiceIds.includes(service.id);
                return (
                  <motion.div
                    layout
                    key={service.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className={`grid grid-cols-1 items-center gap-3 border-b border-black/8 px-5 py-4 transition-colors last:border-b-0 md:grid-cols-12 md:gap-4 md:px-6 ${
                      isSelected ? "bg-[#FFF5EE]" : "hover:bg-[#FAFAF8]"
                    }`}
                  >
                    <div className="md:col-span-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#141619] sm:text-base">
                          {service.title}
                        </h3>
                        {service.isPopular && (
                          <span className="rounded-md bg-[#E85D04]/12 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#C94B00]">
                            Часто заказывают
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#5A616A] sm:text-sm">
                        {service.description}
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <span className="inline-block rounded-lg border border-black/10 bg-[#F4F3EF] px-2.5 py-1 text-xs font-medium text-[#343A40]">
                        {service.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-[#5A616A] md:col-span-1 md:justify-center">
                      <Clock className="h-3.5 w-3.5 text-[#8E959E]" />
                      <span className="tabular-nums">{service.durationMin} м</span>
                    </div>

                    <div className="flex items-center justify-between md:col-span-3 md:justify-end md:gap-4">
                      <div className="font-display text-base font-bold text-[#141619] tabular-nums sm:text-lg">
                        {formatUzs(service.priceUzs)}
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleService(service.id)}
                        data-testid={`toggle-service-${service.id}`}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "bg-[#2B9348] text-white hover:bg-[#247E3D]"
                            : "border border-black/15 bg-white text-[#141619] hover:border-[#E85D04] hover:text-[#E85D04]"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span className="md:hidden">Выбрано</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span className="md:hidden">Выбрать</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
