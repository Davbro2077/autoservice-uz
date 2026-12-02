import type { Metadata } from "next";
import { getSiteContent, listServices } from "@/db/repository";
import { TelegramMiniApp } from "@/components/TelegramMiniApp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "APEX GARAGE — Telegram Mini App",
  description:
    "Быстрая запись в автосервис в Ташкенте, прайс в сумах и AI-ассистент прямо в Telegram.",
};

export default async function TelegramMiniAppPage() {
  const [content, services] = await Promise.all([
    getSiteContent(),
    listServices(),
  ]);

  return <TelegramMiniApp content={content} services={services} />;
}
