# SPEC — Техническая спецификация «APEX GARAGE»

## 1. Технологический стек
- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict)
- **Styling:** Tailwind CSS v4 + CSS-переменные дизайн-системы
- **Animations:** `motion` (`motion/react`)
- **Icons:** `lucide-react`
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`)
- **DB Management:** Neon CLI (`neonctl`)
- **AI Providers:**
  - Primary: Google Gemini (`gemini-3.1-flash-lite-preview` / настраиваемая `GEMINI_MODEL`, SDK `@google/genai` или REST API)
  - Fallback / Alternative: Groq (`llama-3.3-70b-versatile` / `GROQ_MODEL`, OpenAI-compatible REST API)
  - Выбор провайдера через `AI_PROVIDER=gemini|groq` (с автоматическим fallback, если задан второй ключ)
- **Telegram Integration:** Telegram WebApp SDK (`https://telegram.org/js/telegram-web-app.js`) + Telegram Bot API (`sendMessage` для заявок)
- **Testing & Quality:** ESLint 9, TypeScript (`tsc --noEmit`), Playwright (`@playwright/test`)

## 2. Архитектура маршрутов
### Страницы (App Router)
- `/` — Публичный сайт автосервиса + плавающий AI-ассистент снизу справа.
- `/admin` — Админ-панель (логин + вкладки: Контент, Услуги, База знаний Q&A, Сообщения чата, Заявки).
- `/tg` — Telegram Mini App (адаптированный мобильный интерфейс автосервиса, запись, прайс, AI-чат).

### API Endpoints
- `GET /api/content` — Получить текущий контент сайта и список услуг.
- `PUT /api/content` — Обновить контент сайта (требует авторизацию админа).
- `GET /api/services` / `POST /api/services` / `PATCH /api/services/[id]` / `DELETE /api/services/[id]` — CRUD услуг (цены в `сум`).
- `GET /api/qa` / `POST /api/qa` / `PATCH /api/qa/[id]` / `DELETE /api/qa/[id]` — CRUD базы знаний Q&A.
- `GET /api/chat?sessionId=...` — Получить историю сообщений сессии (или все сообщения для админа).
- `POST /api/chat` — Отправить вопрос ассистенту:
  1. Сохранить сообщение пользователя в `chat_messages`.
  2. Найти совпадение в `qa_entries` (нормализация текста + токенизация/сходство).
  3. Если найдено — вернуть ответ из `qa_entries`, сохранить сообщение ассистента в `chat_messages` (`source = 'admin_kb'`).
  4. Если не найдено — вызвать AI-агент (Gemini 3.1 Flash Lite / Groq), сохранить новую запись в `qa_entries` (`source = 'ai_generated'`), сохранить сообщение ассистента в `chat_messages` (`source = 'ai'`).
- `PATCH /api/chat/[id]` — Редактировать текст сообщения (доступно пользователю для своей сессии и админу).
- `DELETE /api/chat/[id]` — Удалить сообщение (доступно пользователю для своей сессии и админу).
- `GET /api/feedback` / `POST /api/feedback` / `PATCH /api/feedback/[id]` / `DELETE /api/feedback/[id]` — Создание заявки (валидация `+998`), сохранение в БД и отправка уведомления в Telegram-бота.
- `POST /api/admin/login` / `POST /api/admin/logout` / `GET /api/admin/me` — Аутентификация админ-панели (HTTP-only signed cookie).
- `POST /api/telegram/webhook` — Опциональный webhook для ответа бота кнопкой открытия Mini App (`/start`).

## 3. Схема базы данных (Neon PostgreSQL / Drizzle)
1. **`site_content`**
   - `key` (text, PK) — ключ блока (`hero_title`, `hero_subtitle`, `phone`, `address`, `work_hours`, `promo_text`, `stats_json` и др.)
   - `value` (text, not null)
   - `updated_at` (timestamp)
2. **`services`**
   - `id` (serial, PK)
   - `title` (text, not null)
   - `category` (text, not null)
   - `description` (text, not null)
   - `price_uzs` (integer, not null)
   - `duration_min` (integer, not null)
   - `is_popular` (boolean, default false)
   - `sort_order` (integer, default 0)
   - `created_at` (timestamp)
3. **`qa_entries`**
   - `id` (serial, PK)
   - `question` (text, not null)
   - `normalized_question` (text, not null)
   - `answer` (text, not null)
   - `source` (text, not null — `'admin'` | `'ai'`)
   - `usage_count` (integer, default 0)
   - `created_at` (timestamp)
   - `updated_at` (timestamp)
4. **`chat_messages`**
   - `id` (serial, PK)
   - `session_id` (text, not null)
   - `role` (text, not null — `'user'` | `'assistant'`)
   - `content` (text, not null)
   - `source` (text — `'admin_kb'` | `'ai'` | `'user'`)
   - `qa_entry_id` (integer, nullable, FK -> `qa_entries.id` on delete set null)
   - `is_edited` (boolean, default false)
   - `created_at` (timestamp)
   - `updated_at` (timestamp)
5. **`feedback_requests`**
   - `id` (serial, PK)
   - `name` (text, not null)
   - `phone` (text, not null — формат `+998 XX XXX XX XX`)
   - `car_model` (text, not null)
   - `message` (text, not null)
   - `selected_services` (text, default `''`)
   - `estimated_uzs` (integer, default 0)
   - `source` (text, default `'website'` — `'website'` | `'telegram_mini_app'`)
   - `status` (text, default `'new'` — `'new'` | `'in_progress'` | `'done'`)
   - `telegram_sent` (boolean, default false)
   - `created_at` (timestamp)

## 4. Форматы данных (Узбекистан)
- **Валюта:** `Intl.NumberFormat('ru-RU').format(price) + ' сум'` (например, `350 000 сум`).
- **Телефон:** маска и валидация `^\+998 \d{2} \d{3} \d{2} \d{2}$`.

## 5. Переменные окружения (`.env.local`)
```env
DATABASE_URL=postgresql://...
AI_PROVIDER=gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.1-flash-lite-preview
GROQ_API_KEY=...
GROQ_MODEL=llama-3.3-70b-versatile
ADMIN_PASSWORD=apex-admin-2026
ADMIN_SESSION_SECRET=...
TELEGRAM_BOT_TOKEN=...
TELEGRAM_ADMIN_CHAT_ID=...
NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
*(В режиме без подключённой БД на этапе визуальной разработки предусмотрен безопасный fallback-слой, который полностью заменяется Neon PostgreSQL на этапе БД.)*
