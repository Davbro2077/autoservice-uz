import Link from "next/link";
import { Wrench, Phone, MapPin, ShieldCheck, Send } from "lucide-react";
import type { SiteContentMap } from "@/lib/types";

interface FooterProps {
  content: SiteContentMap;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="bg-[#0B0D0F] py-12 text-[#9BA3AC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Wrench className="h-5 w-5 text-[#E85D04]" />
              <span className="font-display text-lg font-bold tracking-wider">
                {content.brand_name}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#8E959E]">
              Специализированный автосервис в Ташкенте. Все расчёты строго в
              узбекских сумах (UZS), гарантия по акту выполненных работ.
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-mono uppercase tracking-wider text-white">
              Контакты
            </div>
            <p className="flex items-center gap-2 font-mono text-sm text-white tabular-nums">
              <Phone className="h-3.5 w-3.5 text-[#E85D04]" />
              {content.phone}
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E85D04]" />
              <span>{content.address}</span>
            </p>
            <p className="text-[#8E959E]">{content.work_hours}</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-mono uppercase tracking-wider text-white">
              Инструменты и сервисы
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/tg"
                className="inline-flex items-center gap-2 text-[#C5CAD0] hover:text-white"
              >
                <Send className="h-3.5 w-3.5 text-[#38BDF8]" />
                Открыть Telegram Mini App
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 text-[#C5CAD0] hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#E85D04]" />
                Панель администратора и база Q&A
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-[11px] text-[#6E7681] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {content.brand_name} ({content.city}).
            Все цены указаны в узбекских сумах (UZS).
          </span>
          <span className="font-mono">UZ · +998 · MOTION · NEON DB</span>
        </div>
      </div>
    </footer>
  );
}
