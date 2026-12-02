# Пошаговая настройка внешних сервисов (Telegram Mini App, AI API, Neon DB)

## 1. Настройка Telegram-бота и Telegram Mini App (единый бот для Mini App и заявок)

### Шаг 1. Создание бота в `@BotFather`
1. Откройте Telegram и найдите официального бота **`@BotFather`** (с синей галочкой).
2. Нажмите **Запустить (Start)** и отправьте команду `/newbot`.
3. Введите отображаемое имя бота, например: `APEX GARAGE Ташкент`.
4. Введите username бота (должен оканчиваться на `bot`), например: `apex_garage_uz_bot`.
5. `@BotFather` пришлёт сообщение с токеном вида `7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxx`. Скопируйте его и вставьте в `.env.local` в поле `TELEGRAM_BOT_TOKEN=...`.

### Шаг 2. Получение `TELEGRAM_ADMIN_CHAT_ID` (куда будут приходить заявки с сайта)
1. Найдите своего нового бота в Telegram по его username и нажмите **Start** (чтобы бот имел право писать вам).
2. Найдите бота **`@userinfobot`** и нажмите **Start** — он сразу покажет ваш `Id` (например, `123456789`).
3. Вставьте это число в `.env.local` в поле `TELEGRAM_ADMIN_CHAT_ID=123456789`.
   *(Если хотите получать заявки в общую группу мастеров — добавьте своего бота в группу, сделайте его администратором и укажите ID группы со знаком минус, например `-1001234567890`.)*

### Шаг 3. Подключение Mini App (`/tg`) к боту
1. Выложите проект на публичный HTTPS-домен (например, Vercel) и укажите URL в `.env.local` в `NEXT_PUBLIC_APP_URL=https://ваш-домен.vercel.app`.
2. В **`@BotFather`** отправьте `/mybots` → выберите вашего бота → **Bot Settings** → **Menu Button** → **Configure menu button**.
3. Вставьте URL: `https://ваш-домен.vercel.app/tg`.
4. Введите название кнопки: `Автосервис`.
5. (Опционально) Зарегистрируйте webhook, чтобы команда `/start` открывала кнопку Mini App:
   ```bash
   curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://ваш-домен.vercel.app/api/telegram/webhook"
   ```

---

## 2. Подключение AI-ассистента (Gemini 3.1 Flash Lite или Groq)

### Вариант A: Google Gemini (`gemini-3.1-flash-lite-preview`)
1. Откройте [Google AI Studio](https://aistudio.google.com/apikey) и войдите через Google-аккаунт.
2. Нажмите синюю кнопку **Create API key** → выберите проект (или создайте новый) → нажмите **Create API key in existing/new project**.
3. Скопируйте ключ и добавьте в `.env.local`:
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=ваш_ключ_gemini
   GEMINI_MODEL=gemini-3.1-flash-lite-preview
   ```

### Вариант B: Groq (`llama-3.3-70b-versatile`)
1. Откройте [Groq Console](https://console.groq.com/keys) и войдите через Google/GitHub.
2. В левом меню выберите **API Keys** → нажмите **Create API Key** → введите название `autoservice-uz` → нажмите **Submit**.
3. Скопируйте ключ и добавьте в `.env.local`:
   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=ваш_ключ_groq
   GROQ_MODEL=llama-3.3-70b-versatile
   ```

---

## 3. Сохранение созданной БД Neon в вашем аккаунте
База данных **Neon PostgreSQL** (`summer-bread-05159983`) уже создана через Neon CLI и полностью настроена. Чтобы закрепить её навсегда в вашем личном аккаунте Neon (вместо временного 72-часового режима):
1. Выполните в папке проекта команду:
   ```powershell
   npx.cmd neonctl auth
   ```
   и подтвердите вход в браузере, либо откройте [console.neon.tech](https://console.neon.tech) и перенесите проект через `neonctl claim`.
