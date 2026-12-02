# PROGRESS — Журнал контекста и состояния проекта

> Этот файл обновляется на каждом крупном этапе, чтобы при сжатии контекста (`/compact`) не потерять ни одной важной детали.

## Текущий статус
- **Проект:** `d:\Learn\Новая папка\autoservice-uz` (Автосервис «APEX GARAGE», Ташкент)
- **GitHub:** https://github.com/Davbro2077/autoservice-uz (ветка `main`)
- **Neon PostgreSQL (через Neon CLI):** проект `summer-bread-05159983`, ветка `main` (`br-wandering-frog-bd563mrt`), схема и seed успешно применены, `DATABASE_URL` записан в `.env.local` (не коммитится в Git).
- **Завершённые этапы:**
  1. Инициализация Next.js 15 + TypeScript + Tailwind v4 + Motion + Drizzle + Playwright, локальные скиллы (`unslop`, `frontend-design-skill`), `PRD.md`, `SPEC.md`, `TASKS.md`, пуш в GitHub.
  2. Визуальная часть сайта с анимациями Motion, ценами в `сум`, маской `+998 XX XXX XX XX`, пуш в GitHub.
  3. Зафиксированный виджет AI-ассистента (`AiAssistantWidget`) с редактированием/удалением сообщений + Админ-панель (`/admin`), пуш в GitHub.
  4. Neon PostgreSQL через CLI + Drizzle ORM + API (`/api/content`, `/api/services`, `/api/qa`, `/api/chat`, `/api/chat/[id]`, `/api/feedback`, `/api/admin/*`) + AI-агент (Gemini 3.1 Flash Lite / Groq) + отправка заявок в Telegram-бот.
- **Текущий этап:** Этап 5 — Telegram Mini App (`/tg`) + webhook (`/api/telegram/webhook`) + инструкция по `@BotFather`.
- **Остаётся:** Этап 6 — E2E-тесты Playwright, финальные проверки ESLint / TS / build и финальный пуш в GitHub.
