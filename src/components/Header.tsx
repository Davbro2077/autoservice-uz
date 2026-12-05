"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import {
  Wrench,
  Phone,
  Menu,
  X,
  ShieldCheck,
  Send,
  Bot,
} from "lucide-react";
import type { SiteContentMap } from "@/lib/types";

interface HeaderProps {
  content: SiteContentMap;
}

const NAV_ITEMS = [
  { href: "#services", label: "Услуги и цены" },
  { href: "#calculator", label: "Калькулятор ТО" },
  { href: "#process", label: "Как работаем" },
  { href: "#reviews", label: "Отзывы" },
  { href: "#booking", label: "Запись" },
];

export function Header({ content }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const cleanPhoneHref = `tel:${content.phone.replace(/[^\d+]/g, "")}`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E1012]/90 backdrop-blur-md">
      {/* Тонкая полоса прогресса прокрутки */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[#E85D04]"
      />

      {/* Промо-полоса */}
      {content.promo_banner ? (
        <div className="border-b border-white/10 bg-[#16191D] px-4 py-1.5 text-center text-xs text-[#D5D8DC]">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#2B9348] align-middle" />
          <span>{content.promo_banner}</span>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E85D04]/40 bg-[#E85D04]/15 text-[#E85D04] transition-colors group-hover:bg-[#E85D04] group-hover:text-white">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-wider text-white">
              {content.brand_name}
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E959E]">
              {content.city} · UZS SERVICE
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#C5CAD0] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("apex:open-ai-chat"))
            }
            className="flex items-center gap-1.5 rounded-lg bg-[#E85D04] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#F46B15]"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>AI-чат</span>
          </button>

          <a
            href={cleanPhoneHref}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#16191D] px-3 py-2 font-mono text-xs font-medium text-white tabular-nums transition-colors hover:border-[#E85D04]/60"
          >
            <Phone className="h-3.5 w-3.5 text-[#E85D04]" />
            <span>{content.phone}</span>
          </a>

          <Link
            href="/tg"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#C5CAD0] transition-colors hover:border-white/25 hover:text-white"
            title="Открыть Telegram Mini App"
          >
            <Send className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Mini App</span>
          </Link>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#C5CAD0] transition-colors hover:border-[#E85D04]/50 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E85D04]" />
            <span>Админка</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white lg:hidden"
          aria-label="Открыть меню"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#14171B] lg:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#E2E6EA] hover:bg-white/5"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                <Link
                  href="/tg"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#1B1F24] px-3 py-2.5 text-xs font-medium text-white"
                >
                  <Send className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Telegram Mini App</span>
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#1B1F24] px-3 py-2.5 text-xs font-medium text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E85D04]" />
                  <span>Админка</span>
                </Link>
              </div>
              <a
                href={cleanPhoneHref}
                className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#E85D04] px-4 py-2.5 font-mono text-sm font-semibold text-white tabular-nums"
              >
                <Phone className="h-4 w-4" />
                <span>{content.phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
