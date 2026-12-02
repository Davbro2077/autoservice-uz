"use client";

import { motion } from "motion/react";
import { CheckCircle2, ClipboardCheck, FileCheck2, Star, Wrench } from "lucide-react";

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Приёмка и диагностика",
    desc: "Мастер-приёмщик осматривает авто, подключает OBD-II сканер и фиксирует текущее состояние в заказ-наряде.",
    icon: ClipboardCheck,
  },
  {
    num: "02",
    title: "Смета в сумах до начала работ",
    desc: "Согласуем точный список работ и цену в сумах. Без вашего подтверждения в Telegram или по телефону ничего не делаем.",
    icon: FileCheck2,
  },
  {
    num: "03",
    title: "Ремонт с фотоотчётом",
    desc: "Показываем изношенные детали, отправляем фото скрытых дефектов, используем динамометрический инструмент.",
    icon: Wrench,
  },
  {
    num: "04",
    title: "Контроль и гарантия 6 мес",
    desc: "Выдаём чистый автомобиль, акт выполненных работ и гарантию 6 месяцев или 10 000 км пробега.",
    icon: CheckCircle2,
  },
];

const REVIEWS = [
  {
    name: "Тимур Рахимов",
    car: "Chevrolet Cobalt 2022",
    work: "Полное ТО + замена тормозных колодок",
    cost: "550 000 сум",
    text: "Понравилось, что сразу назвали точную сумму в сумах и не навязывали лишнее. Показали старые фильтры, направляющие суппортов реально почистили и смазали, а не просто поменяли колодки.",
  },
  {
    name: "Дильшод Каримов",
    car: "BYD Song Plus DM-i",
    work: "Диагностика гибрида (SOH) + замена масла ДВС",
    cost: "530 000 сум",
    text: "Искал в Ташкенте сервис, где реально понимают гибриды BYD, а не гадают по ошибкам. Проверили балансировку батареи, отдали распечатку SOH 98% и сбросили сервисный интервал.",
  },
  {
    name: "Азиза Юлдашева",
    car: "Kia K5 2021",
    work: "Аппаратная замена масла АКПП + 3D развал",
    cost: "700 000 сум",
    text: "Записалась через форму на сайте, мастер перезвонил через 5 минут. Коробка после замены масла и адаптации стала переключаться заметно мягче, по времени уложились ровно в два часа.",
  },
];

export function ProcessAndReviews() {
  return (
    <>
      {/* Как мы работаем */}
      <section
        id="process"
        className="border-b border-black/10 bg-[#F4F3EF] py-16 text-[#141619] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E85D04]">
              СТАНДАРТ РАБОТЫ БОКСА
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Прозрачный ремонт в 4 этапа
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.42,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col justify-between rounded-2xl border border-black/12 bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-2xl font-bold text-[#E85D04]">
                        {step.num}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F3EF] text-[#141619]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#141619]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525860]">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Отзывы */}
      <section
        id="reviews"
        className="border-b border-white/10 bg-[#121519] py-16 text-white sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E85D04]">
                РЕАЛЬНЫЕ ЗАКАЗ-НАРЯДЫ
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Отзывы водителей из Ташкента
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#16191D] px-4 py-2.5 text-sm">
              <Star className="h-4 w-4 fill-[#E85D04] text-[#E85D04]" />
              <span className="font-bold tabular-nums">4.9 / 5.0</span>
              <span className="text-xs text-[#8E959E]">по 340+ отзывам</span>
            </div>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {REVIEWS.map((rev, idx) => (
              <motion.article
                key={rev.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#16191D] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/8 px-2.5 py-1 font-mono text-[11px] text-[#D5D8DC]">
                      {rev.car}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#E85D04] tabular-nums">
                      {rev.cost}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#D5D8DC]">
                    «{rev.text}»
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="text-sm font-bold text-white">{rev.name}</div>
                  <div className="mt-0.5 text-xs text-[#8E959E]">
                    {rev.work}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
