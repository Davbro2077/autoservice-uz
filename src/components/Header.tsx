"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import { Wrench, Phone, Menu, X, ShieldCheck, Send, Bot } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F2537]/95 text-[#F3F7FB] backdrop-blur-md">
      <motion.div
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[#1D5BFF]"
      />

      {content.promo_banner ? (
        <div className="border-b border-white/10 bg-[#17344D] px-4 py-1.5 text-center text-xs text-[#D8E5F2]">
          <span>{content.promo_banner}</span>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D5BFF] text-white transition-colors group-hover:bg-[#1446CC]">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              {content.brand_name}
            </div>
            <div className="text-xs text-[#9FB3C8]">{content.city}</div>
          </div>
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Основная навигация"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#CFE0F0] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("apex:open-ai-chat"))
            }
            className="flex items-center gap-1.5 rounded-lg bg-[#1D5BFF] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1446CC]"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>AI-чат</span>
          </button>

          <a
            href={cleanPhoneHref}
            className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#17344D] px-3 py-2 font-mono text-xs font-medium text-white tabular-nums transition-colors hover:border-[#5C92FF]"
          >
            <Phone className="h-3.5 w-3.5 text-[#7CA8FF]" />
            <span>{content.phone}</span>
          </a>

          <Link
            href="/tg"
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#CFE0F0] transition-colors hover:border-white/30 hover:text-white"
            title="Открыть Telegram Mini App"
          >
            <Send className="h-3.5 w-3.5 text-[#7CA8FF]" />
            <span>Mini App</span>
          </Link>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#CFE0F0] transition-colors hover:border-white/30 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#7CA8FF]" />
            <span>Админка</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white lg:hidden"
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
            className="overflow-hidden border-t border-white/10 bg-[#132E45] lg:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#E4EEF7] hover:bg-white/10"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                <Link
                  href="/tg"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#17344D] px-3 py-2.5 text-xs font-medium text-white"
                >
                  <Send className="h-3.5 w-3.5 text-[#7CA8FF]" />
                  <span>Telegram Mini App</span>
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#17344D] px-3 py-2.5 text-xs font-medium text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#7CA8FF]" />
                  <span>Админка</span>
                </Link>
              </div>
              <a
                href={cleanPhoneHref}
                className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-[#1D5BFF] px-4 py-2.5 font-mono text-sm font-semibold text-white tabular-nums"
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
