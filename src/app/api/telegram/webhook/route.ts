import { NextResponse } from "next/server";

interface TelegramUpdate {
  message?: {
    chat?: { id?: number };
    text?: string;
    from?: { first_name?: string };
  };
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://example.com"
  ).replace(/\/$/, "");

  const update = (await request.json().catch(() => null)) as
    | TelegramUpdate
    | null;

  const chatId = update?.message?.chat?.id;
  const text = update?.message?.text || "";

  if (!token || !chatId) {
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith("/start") || text.startsWith("/app")) {
    const firstName = update?.message?.from?.first_name || "водитель";
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `Здравствуйте, ${firstName}! Откройте Mini App автосервиса APEX GARAGE, чтобы посмотреть цены в сумах, задать вопрос AI-мастеру или записаться в бокс.`,
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Открыть автосервис APEX GARAGE",
                web_app: { url: `${appUrl}/tg` },
              },
            ],
          ],
        },
      }),
    }).catch((err) => {
      console.error("Telegram webhook reply error:", err);
    });
  }

  return NextResponse.json({ ok: true });
}
