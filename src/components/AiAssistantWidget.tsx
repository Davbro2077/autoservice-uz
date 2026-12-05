"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  X,
  Send,
  Pencil,
  Trash2,
  Check,
  Database,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import type { ChatMessageItem } from "@/lib/types";

const QUICK_QUESTIONS = [
  "Сколько стоит замена масла двигателя?",
  "Где вы находитесь и какой график работы?",
  "Сколько стоит компьютерная диагностика?",
];

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  const key = "apex_garage_chat_session_v1";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const created = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  window.localStorage.setItem(key, created);
  return created;
}

interface AiAssistantWidgetProps {
  defaultOpen?: boolean;
  compact?: boolean;
}

export function AiAssistantWidget({
  defaultOpen = false,
  compact = false,
}: AiAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showHint, setShowHint] = useState(!defaultOpen);
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpenEvent = () => {
      setIsOpen(true);
      setShowHint(false);
    };
    window.addEventListener("apex:open-ai-chat", handleOpenEvent);
    return () => {
      window.removeEventListener("apex:open-ai-chat", handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    setSessionId(sid);

    let active = true;
    fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: ChatMessageItem[] } | null) => {
        if (active && data?.messages) {
          setMessages(data.messages);
        }
      })
      .catch(() => {
        // Игнорируем, если API ещё не подключено
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, loading]);

  const sendQuestion = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const sid = sessionId || getOrCreateSessionId();
    if (!sessionId) setSessionId(sid);

    setError(null);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          message: text,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Ошибка ответа ассистента");
      }

      const data = (await res.json()) as {
        userMessage: ChatMessageItem;
        assistantMessage: ChatMessageItem;
      };

      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось связаться с ассистентом"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const startEdit = (msg: ChatMessageItem) => {
    setEditingId(msg.id);
    setEditDraft(msg.content);
  };

  const saveEdit = async (id: number) => {
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    try {
      const res = await fetch(`/api/chat/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: trimmed,
          sessionId,
        }),
      });
      if (!res.ok) throw new Error("Не удалось обновить сообщение");
      const data = (await res.json()) as { message: ChatMessageItem };
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? data.message : m))
      );
      setEditingId(null);
      setEditDraft("");
    } catch {
      setError("Не удалось сохранить изменения сообщения");
    }
  };

  const deleteMessage = async (id: number) => {
    try {
      const res = await fetch(
        `/api/chat/${id}?sessionId=${encodeURIComponent(sessionId)}`,
        {
          method: "DELETE",
        }
      );
      if (!res.ok) throw new Error("Не удалось удалить сообщение");
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditDraft("");
      }
    } catch {
      setError("Не удалось удалить сообщение");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        right: compact ? 16 : 24,
        bottom: compact ? 16 : 24,
        zIndex: 9999,
      }}
      className="flex flex-col items-end"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            aria-label="Чат с AI-ассистентом автосервиса"
            data-testid="ai-assistant-panel"
            className="mb-3 flex h-[540px] max-h-[80vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#121519] text-[#F5F5F2] shadow-2xl sm:w-[400px]"
          >
            {/* Шапка чата */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#16191D] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#E85D04]/15 text-[#E85D04]">
                  <Bot className="h-5 w-5" />
                  <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#16191D] bg-[#2B9348]" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    Мастер-ассистент AI
                  </div>
                  <div className="font-mono text-[10px] text-[#8E959E]">
                    БАЗА ЗНАНИЙ + GEMINI / GROQ
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Закрыть чат"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9BA3AC] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Лента сообщений */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-[#16191D] p-3.5 text-xs leading-relaxed text-[#D5D8DC]">
                    Здравствуйте! Подскажу цены в узбекских сумах, график работы
                    и помогу подобрать ТО для вашего автомобиля. Сначала проверяю
                    проверенную базу автосервиса, а если вопрос новый — отвечаю
                    через AI и сохраняю ответ для будущих обращений.
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#8E959E]">
                      Популярные вопросы
                    </div>
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendQuestion(q)}
                        className="block w-full rounded-xl border border-white/10 bg-[#16191D]/70 px-3 py-2 text-left text-xs text-[#E2E6EA] transition-colors hover:border-[#E85D04]/60 hover:bg-[#1B1F25]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const isEditing = editingId === msg.id;

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      data-testid={`chat-message-${msg.id}`}
                      className={`group flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                          isUser
                            ? "bg-[#E85D04] text-white"
                            : "border border-white/10 bg-[#1B1F25] text-[#ECEEF0]"
                        }`}
                      >
                        {!isUser && (
                          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
                            {msg.source === "admin_kb" ? (
                              <span className="inline-flex items-center gap-1 text-[#52B788]">
                                <Database className="h-3 w-3" />
                                Ответ из базы админки
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#FF9F5A]">
                                <Sparkles className="h-3 w-3" />
                                Ответ AI (сохранён в БД)
                              </span>
                            )}
                          </div>
                        )}

                        {isEditing ? (
                          <div className="space-y-2">
                            <textarea
                              value={editDraft}
                              onChange={(e) => setEditDraft(e.target.value)}
                              rows={3}
                              data-testid="chat-edit-input"
                              className="w-full rounded-lg border border-white/20 bg-[#0E1012] p-2 text-xs text-white focus:border-[#E85D04] focus:outline-none"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] text-white hover:bg-white/20"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() => void saveEdit(msg.id)}
                                data-testid="chat-edit-save"
                                className="inline-flex items-center gap-1 rounded-md bg-[#2B9348] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#247E3D]"
                              >
                                <Check className="h-3 w-3" />
                                Сохранить
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>

                      {/* Панель действий: редактировать / удалить */}
                      <div className="mt-1 flex items-center gap-2 px-1 text-[10px] text-[#7D8590]">
                        {msg.isEdited && <span>изменено</span>}
                        {!isEditing && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(msg)}
                              aria-label="Редактировать сообщение"
                              data-testid={`edit-msg-${msg.id}`}
                              className="inline-flex items-center gap-0.5 hover:text-white"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Изм.</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteMessage(msg.id)}
                              aria-label="Удалить сообщение"
                              data-testid={`delete-msg-${msg.id}`}
                              className="inline-flex items-center gap-0.5 hover:text-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Удал.</span>
                            </button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#9BA3AC]">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#E85D04]" />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-[#E85D04]"
                    style={{ animationDelay: "120ms" }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-[#E85D04]"
                    style={{ animationDelay: "240ms" }}
                  />
                  <span className="ml-1">Проверяю базу и формирую ответ...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Поле ввода */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/10 bg-[#16191D] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос по ремонту или ценам..."
                  data-testid="ai-chat-input"
                  className="flex-1 rounded-xl border border-white/12 bg-[#0E1012] px-3.5 py-2.5 text-xs text-white placeholder:text-[#7D8590] focus:border-[#E85D04] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  data-testid="ai-chat-send"
                  aria-label="Отправить вопрос"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E85D04] text-white transition-colors hover:bg-[#F46B15] disabled:opacity-45"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Мини-подсказка над кнопкой, когда чат свернут */}
      {!isOpen && showHint && !compact && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2.5 flex items-center gap-2 rounded-xl border border-white/15 bg-[#16191D]/95 px-3.5 py-2 text-xs text-[#F5F5F2] shadow-xl backdrop-blur-md"
        >
          <span>Спросите цены в сумах у AI-мастера</span>
          <button
            type="button"
            onClick={() => setShowHint(false)}
            aria-label="Скрыть подсказку"
            className="text-[#8E959E] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}

      {/* Кнопка запуска чата снизу справа */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          setIsOpen((prev) => !prev);
          setShowHint(false);
        }}
        data-testid="ai-assistant-toggle"
        aria-label="Открыть AI-ассистента"
        className="ml-auto flex items-center gap-2.5 rounded-full border-2 border-white/25 bg-[#E85D04] px-5 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(232,93,4,0.45)] transition-colors hover:bg-[#F46B15]"
      >
        {isOpen ? (
          <>
            <X className="h-5 w-5" />
            <span className="hidden sm:inline">Свернуть</span>
          </>
        ) : (
          <>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            <MessageSquare className="h-4 w-4" />
            <span>AI-ассистент</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
