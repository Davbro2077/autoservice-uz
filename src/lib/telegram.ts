import https from "https";
import type { FeedbackItem } from "./types";
import { formatUzs } from "./format";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function postTelegramApi(
  token: string,
  method: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; statusCode: number; body: string }> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: "api.telegram.org",
        port: 443,
        path: `/bot${token}/${method}`,
        method: "POST",
        family: 4,
        timeout: 12_000,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          const statusCode = res.statusCode ?? 0;
          resolve({
            ok: statusCode >= 200 && statusCode < 300,
            statusCode,
            body,
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Telegram API request timed out"));
    });
    req.on("error", reject);
    req.write(data);
    req.end();
  });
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
    lines.push(
      `<b>Ориентир сметы:</b> ${escapeHtml(formatUzs(feedback.estimatedUzs))}`
    );
  }
  lines.push(`<b>Комментарий:</b> ${escapeHtml(feedback.message)}`);

  try {
    const res = await postTelegramApi(token, "sendMessage", {
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "HTML",
    });
    if (!res.ok) {
      console.error("Telegram sendMessage HTTP error:", res.statusCode, res.body);
    }
    return res.ok;
  } catch (err) {
    console.error("Telegram sendMessage failed:", err);
    return false;
  }
}
