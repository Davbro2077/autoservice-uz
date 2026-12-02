import { GoogleGenAI } from "@google/genai";
import type { ServiceItem, SiteContentMap } from "./types";
import { formatUzs } from "./format";

function buildSystemPrompt(
  content: SiteContentMap,
  services: ServiceItem[]
): string {
  const priceLines = services
    .map(
      (s) =>
        `- ${s.title} (${s.category}): ${formatUzs(s.priceUzs)}, время ~${s.durationMin} мин`
    )
    .join("\n");

  return [
    `Ты — опытный мастер-консультант автосервиса "${content.brand_name}" в городе ${content.city} (Узбекистан).`,
    `Адрес: ${content.address}.`,
    `График работы: ${content.work_hours}.`,
    `Телефон приёмки: ${content.phone}.`,
    `Текущая акция: ${content.promo_banner}.`,
    "",
    "Актуальный прайс-лист (все цены строго в узбекских сумах — сум):",
    priceLines,
    "",
    "Правила ответа:",
    "1. Отвечай кратко, по делу, на русском языке (или на узбекском, если клиент написал на узбекском).",
    "2. Все цены указывай строго в узбекских сумах (например, 180 000 сум), телефоны в формате +998.",
    "3. Не используй канцеляризмы и рекламные штампы. Пиши как реальный мастер автосервиса.",
    "4. Если точной цены нет в прайсе — дай разумный ориентир в сумах и предложи бесплатную оценку после осмотра или запись по телефону приёмки.",
  ].join("\n");
}

async function askGemini(
  question: string,
  systemPrompt: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite-preview";

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: question,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.4,
      maxOutputTokens: 450,
    },
  });

  return response.text?.trim() || null;
}

async function askGroq(
  question: string,
  systemPrompt: string
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model =
    process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 450,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

function buildFallbackAnswer(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[]
): string {
  const lower = question.toLowerCase();
  const matchedService = services.find((s) =>
    s.title
      .toLowerCase()
      .split(/\s+/)
      .some((word) => word.length > 4 && lower.includes(word))
  );

  if (matchedService) {
    return `По вашему вопросу подходит услуга «${matchedService.title}» — ориентировочная стоимость ${formatUzs(matchedService.priceUzs)} (около ${matchedService.durationMin} мин). Для точной записи оставьте заявку в форме ниже или позвоните в приёмку: ${content.phone}.`;
  }

  return `Спасибо за вопрос! В автосервисе ${content.brand_name} (${content.address}) мы выполняем диагностику OBD-II от 180 000 сум, замену масла от 140 000 сум, ремонт ходовой, двигателя и гибридов BYD. Для точной сметы по вашей задаче оставьте заявку на сайте или позвоните: ${content.phone} (${content.work_hours}).`;
}

export async function generateAiAnswer(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[]
): Promise<{ answer: string; provider: string }> {
  const systemPrompt = buildSystemPrompt(content, services);
  const preferred = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  const order: Array<"gemini" | "groq"> =
    preferred === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];

  for (const provider of order) {
    try {
      const answer =
        provider === "gemini"
          ? await askGemini(question, systemPrompt)
          : await askGroq(question, systemPrompt);
      if (answer) {
        return { answer, provider };
      }
    } catch (err) {
      console.error(`AI provider "${provider}" error:`, err);
    }
  }

  return {
    answer: buildFallbackAnswer(question, content, services),
    provider: "local-fallback",
  };
}
