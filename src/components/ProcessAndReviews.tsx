"use client";

import Image from "next/image";
import { Star } from "lucide-react";

const WORKSHOP_GALLERY = [
  {
    src: "/images/hero-garage.jpg",
    alt: "Седан и кроссовер на подъёмниках в основном цехе автосервиса",
    caption: "4 подъёмника и отдельный пост планового ТО",
  },
  {
    src: "/images/diagnostics-bay.jpg",
    alt: "Мастер проводит компьютерную диагностику двигателя через OBD-II",
    caption: "Дилерская диагностика OBD-II двигателя, АКПП и ABS",
  },
  {
    src: "/images/workshop-bay.jpg",
    alt: "Гибридный кроссовер на стенде 3D развал-схождения",
    caption: "3D-стенд развал-схождения и обслуживание гибридов BYD",
  },
];

const PROCESS_STEPS = [
  {
    step: "1",
    title: "Приёмка и диагностика",
    desc: "Мастер-приёмщик осматривает авто, подключает OBD-II сканер и фиксирует текущее состояние в заказ-наряде.",
  },
  {
    step: "2",
    title: "Смета в сумах до начала работ",
    desc: "Согласуем точный список работ и цену в сумах. Без вашего подтверждения в Telegram или по телефону ничего не делаем.",
  },
  {
    step: "3",
    title: "Ремонт с фотоотчётом",
    desc: "Показываем изношенные детали, отправляем фото скрытых дефектов, используем динамометрический инструмент.",
  },
  {
    step: "4",
    title: "Контроль и гарантия 6 мес",
    desc: "Выдаём автомобиль, акт выполненных работ и гарантию 6 месяцев или 10 000 км пробега.",
  },
];

const REVIEWS = [
  {
    name: "Тимур Рахимов",
    car: "Chevrolet Cobalt 2022",
    work: "Полное ТО и замена тормозных колодок",
    cost: "550 000 сум",
    text: "Сразу назвали точную сумму в сумах и не навязывали лишнее. Показали старые фильтры, направляющие суппортов почистили и смазали, а не просто поменяли колодки.",
  },
  {
    name: "Дильшод Каримов",
    car: "BYD Song Plus DM-i",
    work: "Диагностика гибрида (SOH) и замена масла ДВС",
    cost: "530 000 сум",
    text: "Искал в Ташкенте сервис, где разбираются в гибридах BYD. Проверили балансировку батареи, отдали распечатку SOH 98% и сбросили сервисный интервал.",
  },
  {
    name: "Азиза Юлдашева",
    car: "Kia K5 2021",
    work: "Аппаратная замена масла АКПП и 3D развал",
    cost: "700 000 сум",
    text: "Записалась через форму на сайте, мастер перезвонил через 5 минут. После замены масла и адаптации коробка стала переключаться мягче, уложились ровно в два часа.",
  },
];

export function ProcessAndReviews() {
  return (
    <>
      <section
        id="process"
        className="border-b border-[#0D1B2A]/10 bg-[#F2F5F8] py-16 text-[#0D1B2A] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Наш цех и этапы ремонта
          </h2>

          {/* Галерея реальных постов и автомобилей */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {WORKSHOP_GALLERY.map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden rounded-2xl border border-[#0D1B2A]/10 bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs font-medium text-[#283B50]">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <li
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-[#0D1B2A]/10 bg-white p-6"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2537] font-mono text-sm font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#0D1B2A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A5D73]">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="reviews"
        className="border-b border-white/10 bg-[#0F2537] py-16 text-[#F3F7FB] sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Отзывы водителей из Ташкента
            </h2>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#17344D] px-4 py-2.5 text-sm">
              <Star className="h-4 w-4 fill-[#F4B400] text-[#F4B400]" />
              <span className="font-bold tabular-nums">4.9 / 5.0</span>
              <span className="text-xs text-[#9FB3C8]">340+ отзывов</span>
            </div>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {REVIEWS.map((rev) => (
              <article
                key={rev.name}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#17344D] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-[#E4EEF7]">
                      {rev.car}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#9CC0FF] tabular-nums">
                      {rev.cost}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#E4EEF7]">
                    «{rev.text}»
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="text-sm font-bold text-white">{rev.name}</div>
                  <div className="mt-0.5 text-xs text-[#9FB3C8]">
                    {rev.work}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
