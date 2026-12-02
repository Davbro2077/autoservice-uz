import { test, expect } from "@playwright/test";

test.describe("APEX GARAGE — Полный E2E сценарий", () => {
  const uniqueTag = `e2e-${Date.now()}`;
  const uniqueQuestion = `Сколько стоит полировка фар на Chevrolet Monza ${uniqueTag}?`;

  test("1. Главная страница: прайс в сумах, формат +998, фильтры и калькулятор ТО", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("APEX GARAGE").first()).toBeVisible();
    await expect(page.getByText("+998 71 200 45 90").first()).toBeVisible();

    // Проверка цен в узбекских сумах
    await expect(page.getByText("140 000 сум").first()).toBeVisible();
    await expect(page.getByText("360 000 сум").first()).toBeVisible();

    // Фильтр категорий
    await page.getByRole("button", { name: "Диагностика", exact: true }).click();
    await expect(
      page.getByText("Компьютерная диагностика OBD-II всех блоков").first()
    ).toBeVisible();

    // Вернуться ко всем услугам и проверить изменение калькулятора
    await page.getByRole("button", { name: "Все услуги", exact: true }).click();
    const totalBefore = await page
      .getByTestId("calculator-total")
      .textContent();
    await page.getByTestId("toggle-service-3").click();
    const totalAfter = await page.getByTestId("calculator-total").textContent();

    expect(totalAfter).toContain("сум");
    expect(totalAfter).not.toEqual(totalBefore);
  });

  test("2. Зафиксированный AI-ассистент: ответ из БД админки, новый вопрос AI + запись в БД, редактирование и удаление сообщений", async ({
    page,
  }) => {
    await page.goto("/");

    // Открыть плавающий виджет снизу справа
    await page.getByTestId("ai-assistant-toggle").click();
    const panel = page.getByTestId("ai-assistant-panel");
    await expect(panel).toBeVisible();

    // 2.1 Вопрос из базы знаний админки
    await page
      .getByTestId("ai-chat-input")
      .fill("Сколько стоит замена масла двигателя?");
    await page.getByTestId("ai-chat-send").click();

    await expect(panel.getByText("Ответ из базы админки")).toBeVisible();
    await expect(panel.getByText("140 000 сум")).toBeVisible();

    // 2.2 Новый вопрос -> уходит в AI-агент и записывается в БД
    await page.getByTestId("ai-chat-input").fill(uniqueQuestion);
    await page.getByTestId("ai-chat-send").click();

    await expect(panel.getByText("Ответ AI (сохранён в БД)")).toBeVisible();

    // 2.3 Редактирование сообщения
    const firstEditBtn = panel.locator('[data-testid^="edit-msg-"]').first();
    await firstEditBtn.click();
    await panel
      .getByTestId("chat-edit-input")
      .fill("Обновлённый вопрос по маслу двигателя");
    await panel.getByTestId("chat-edit-save").click();

    await expect(
      panel.getByText("Обновлённый вопрос по маслу двигателя")
    ).toBeVisible();
    await expect(panel.getByText("изменено").first()).toBeVisible();

    // 2.4 Удаление сообщения
    const messagesBefore = await panel
      .locator('[data-testid^="chat-message-"]')
      .count();
    await panel.locator('[data-testid^="delete-msg-"]').first().click();
    await expect(
      panel.locator('[data-testid^="chat-message-"]')
    ).toHaveCount(messagesBefore - 1);
  });

  test("3. Форма обратной связи с маской +998 XX XXX XX XX", async ({
    page,
  }) => {
    await page.goto("/");

    await page.locator("#booking-name").fill(`Тест Клиент ${uniqueTag}`);
    await page.locator("#booking-phone").fill("901234567");
    await expect(page.locator("#booking-phone")).toHaveValue(
      "+998 90 123 45 67"
    );

    await page.locator("#booking-car").fill("Chevrolet Cobalt 2024");
    await page
      .locator("#booking-message")
      .fill(`E2E проверка записи ${uniqueTag}`);

    await page
      .getByRole("button", { name: "Отправить заявку в сервис" })
      .click();

    await expect(page.getByTestId("feedback-success")).toBeVisible();
  });

  test("4. Админ-панель (/admin): вход, проверка автосохранённого AI Q&A, добавление Q&A и просмотр заявки", async ({
    page,
  }) => {
    await page.goto("/admin");

    await page.getByTestId("admin-password-input").fill("apex-admin-2026");
    await page.getByTestId("admin-login-btn").click();

    await expect(page.getByTestId("save-content-btn")).toBeVisible();

    // Переходим во вкладку База знаний AI (Q&A)
    await page.getByTestId("admin-tab-qa").click();
    // Проверяем, что новый вопрос, отвеченный AI в тесте #2, записался в Neon DB
    await expect(page.getByText(uniqueQuestion)).toBeVisible();

    // Добавляем новую запись Q&A вручную из админки
    const adminQaQuestion = `Есть ли у вас эвакуатор ${uniqueTag}?`;
    await page.getByTestId("admin-qa-question-input").fill(adminQaQuestion);
    await page
      .getByTestId("admin-qa-answer-input")
      .fill("Да, вызов эвакуатора по Ташкенту стоит 250 000 сум.");
    await page.getByTestId("admin-qa-add-btn").click();

    await expect(page.getByText(adminQaQuestion)).toBeVisible();

    // Удаляем созданные тестовые Q&A записи (чтобы держать БД чистой)
    const adminQaCard = page
      .locator('[data-testid^="admin-qa-item-"]')
      .filter({ hasText: adminQaQuestion })
      .first();
    await adminQaCard.getByRole("button", { name: "Удалить Q&A" }).click();
    await expect(page.getByText(adminQaQuestion)).not.toBeVisible();

    const aiQaCard = page
      .locator('[data-testid^="admin-qa-item-"]')
      .filter({ hasText: uniqueQuestion })
      .first();
    await aiQaCard.getByRole("button", { name: "Удалить Q&A" }).click();
    await expect(page.getByText(uniqueQuestion)).not.toBeVisible();

    // Переходим во вкладку Заявки и проверяем заявку из теста #3
    await page.getByTestId("admin-tab-feedback").click();
    const feedbackCard = page
      .locator('[data-testid^="admin-feedback-item-"]')
      .filter({ hasText: `Тест Клиент ${uniqueTag}` })
      .first();
    await expect(feedbackCard).toBeVisible();
    await expect(feedbackCard.getByText("+998 90 123 45 67")).toBeVisible();

    // Удаляем тестовую заявку
    await feedbackCard.getByRole("button", { name: "Удалить заявку" }).click();
    await expect(feedbackCard).not.toBeVisible();
  });

  test("5. Telegram Mini App (/tg): мобильный прайс в сумах, запись и AI-чат", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tg");

    await expect(page.getByTestId("tg-services-tab")).toBeVisible();
    await expect(page.getByText("140 000 сум").first()).toBeVisible();

    // Переходим на вкладку Запись
    await page.getByTestId("tg-nav-booking").click();
    await expect(page.getByTestId("tg-booking-tab")).toBeVisible();

    await page.getByTestId("tg-name-input").fill(`TG Клиент ${uniqueTag}`);
    await page.getByTestId("tg-phone-input").fill("935554433");
    await expect(page.getByTestId("tg-phone-input")).toHaveValue(
      "+998 93 555 44 33"
    );
    await page.getByTestId("tg-car-input").fill("BYD Song Plus");
    await page.getByTestId("tg-submit-btn").click();

    await expect(page.getByTestId("tg-booking-success")).toBeVisible();

    // Переходим во вкладку AI-мастер
    await page.getByTestId("tg-nav-ai").click();
    await expect(page.getByTestId("tg-ai-tab")).toBeVisible();

    // Очистим тестовую заявку из /admin
    await page.goto("/admin");
    await page.getByTestId("admin-password-input").fill("apex-admin-2026");
    await page.getByTestId("admin-login-btn").click();
    await page.getByTestId("admin-tab-feedback").click();
    const tgFeedbackCard = page
      .locator('[data-testid^="admin-feedback-item-"]')
      .filter({ hasText: `TG Клиент ${uniqueTag}` })
      .first();
    await expect(tgFeedbackCard).toBeVisible();
    await expect(
      tgFeedbackCard.getByText("Telegram Mini App", { exact: true })
    ).toBeVisible();
    await tgFeedbackCard
      .getByRole("button", { name: "Удалить заявку" })
      .click();
  });
});
