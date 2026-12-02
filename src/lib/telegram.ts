import type { FeedbackItem } from "./types";
import { formatUzs } from "./format";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendFeedbackToTelegramBot(
  feedback: FeedbackItem
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!token || !chatId) {
    return false;
  }

  const sourceLabel =
    feedback.source === "telegram_mini_app"
      ? "Telegram Mini App"
      : "Сайт автосервиса";

  const lines = [
    `<b>Новая заявка #${feedback.id} — APEX GARAGE</b>`,
    `<b>Источник:</b> ${escapeHtml(sourceLabel)}`,
    `<b>Клиент:</b> ${escapeHtml(feedback.name)}`,
    `<b>Телефон:</b> <code>${escapeHtml(feedback.phone)}</code>`,
    `<b>Автомобиль:</b> ${escapeHtml(feedback.carModel)}`,
  ];

  if (feedback.selectedServices) {
    lines.push(
      `<b>Выбранные услуги:</b> ${escapeHtml(feedback.selectedServices)}`
    );
  }
  if (feedback.estimatedUzs > 0) {
    lines.push(`<b>Ориентир сметы:</b> ${escapeHtml(formatUzs(feedback.estimatedUzs))}`);
  }
  lines.push(`<b>Комментарий:</b> ${escapeHtml(feedback.message)}`);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
        }),
      }
    );
    return res.ok;
  } catch (err) {
    console.error("Telegram sendMessage failed:", err);
    return false;
  }
}
