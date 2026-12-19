"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatReply } from "@lessiap/shared";
import { api, ApiError } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { KecaMascot } from "@/components/characters/keca";
import { WhatsAppIcon } from "./whatsapp-icon";
import { whatsappHref } from "@/content/contact";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Harga paket online privat?",
  "Cara mulai latihan?",
  "Apa bedanya PK dan PM?",
  "Kapan kelas offline Jogja?",
];

const GREETING =
  "Halo, aku Keca. Tanya apa saja soal Les SIAP UTBK: paket, jadwal, cara mulai, atau subtes. Aku jawab dari materi dan modul Les SIAP.";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ id: "greeting", role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<Array<{ title: string; source: string }>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    const userMessage: Message = { id: `u-${Date.now()}`, role: "user", content: clean.slice(0, 1200) };
    const next = [...messages, userMessage];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError(null);
    try {
      const history = next
        .filter((m) => m.id !== "greeting")
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));
      const reply = await api.post<ChatReply>("/public/chat", { messages: history });
      setMessages((current) => [
        ...current,
        { id: `a-${Date.now()}`, role: "assistant", content: reply.reply },
      ]);
      setSources(reply.sources);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Keca belum bisa menjawab. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-4 z-50 sm:bottom-6 sm:right-6">
      {open ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Chat dengan Keca"
          className="mb-3 flex h-[min(32rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-lift"
        >
          <div className="flex items-center gap-3 border-b border-line bg-brand-deep px-4 py-3 text-paper">
            <div className="grid size-9 place-items-center rounded-full bg-lime/20">
              <KecaMascot size={30} mood="happy" trackPointer={false} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[1rem] font-semibold leading-tight">Keca</p>
              <p className="text-[0.66rem] text-lime">Asisten Les SIAP · online</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
              className="grid size-8 place-items-center rounded-full text-paper/70 hover:bg-paper/10 hover:text-paper"
            >
              <span aria-hidden="true" className="text-lg leading-none">×</span>
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-paper px-3.5 py-4" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.84rem] leading-relaxed",
                    message.role === "user"
                      ? "rounded-br-md bg-brand-deep text-paper"
                      : "rounded-bl-md border border-line bg-surface text-ink",
                  )}
                >
                  {message.content}
                </p>
              </div>
            ))}

            {busy ? (
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-3 w-fit" aria-label="Keca sedang menulis">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="size-1.5 rounded-full bg-ink-soft"
                    style={{ animation: `typing 1.2s ${dot * 0.15}s infinite` }}
                  />
                ))}
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-danger/30 bg-danger/8 px-3 py-2 text-[0.78rem] text-danger" role="alert">
                {error}
              </div>
            ) : null}

            {!busy && messages.length <= 1 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-left text-[0.72rem] text-ink-soft hover:border-brand/40 hover:text-ink"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : null}

            {sources.length > 0 ? (
              <div className="pt-1">
                <p className="font-mono text-[0.55rem] tracking-[0.14em] text-ink-soft">SUMBER</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {sources.map((source) => (
                    <span key={source.source} className="rounded-full bg-line/60 px-2 py-0.5 text-[0.62rem] text-ink-soft">
                      {source.title}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send(input);
            }}
            className="border-t border-line bg-surface p-2.5"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1200}
                placeholder="Tulis pertanyaanmu"
                aria-label="Pertanyaan untuk Keca"
                className="min-h-10 flex-1 rounded-full border border-line bg-paper px-3.5 text-[0.84rem] outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={busy || input.trim().length === 0}
                aria-label="Kirim pertanyaan"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-deep text-paper disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 12 20 4l-6 16-3-7-7-1Z" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-1.5 flex items-center justify-center gap-1.5 rounded-full py-1 text-[0.66rem] font-semibold text-ink-soft hover:text-brand-deep"
            >
              <WhatsAppIcon className="size-3" />
              Butuh admin? Chat Fikri di WhatsApp
            </a>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Tutup chat Keca" : "Buka chat Keca"}
        className="group ml-auto flex min-h-12 items-center gap-2 rounded-full bg-brand-deep py-2 pl-2 pr-4 text-paper shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <span className="relative grid size-9 place-items-center rounded-full bg-lime text-brand-deep">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" strokeLinejoin="round" />
            <path d="M8 10h8M8 14h5" strokeLinecap="round" />
          </svg>
          {!open ? <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-amber ring-2 ring-brand-deep" aria-hidden="true" /> : null}
        </span>
        <span className="text-[0.78rem] font-semibold">{open ? "Tutup" : "Tanya Keca"}</span>
      </button>
    </div>
  );
}
