"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/section";
import { cn } from "@/lib/cn";

interface ChapterOption {
  id: string;
  subtest: string;
  title: string;
}

interface Option {
  label: string;
  html: string;
}

interface QuestionDetail {
  id: string;
  chapterId: string;
  type: "multiple_choice" | "short_answer";
  promptHtml: string;
  stimulusHtml: string | null;
  options: Option[];
  answerIndex: number | null;
  answerText: string | null;
  answerUnit: string | null;
  explanationHtml: string | null;
  difficulty: "easy" | "medium" | "hard";
  isActive: boolean;
}

const toText = (html: string | null) =>
  (html ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
const toHtml = (text: string) => text.trim().split(/\n{2,}/).map((part) => `<p>${part.replace(/\n/g, "<br/>")}</p>`).join("");

const EMPTY: QuestionDetail = {
  id: "",
  chapterId: "",
  type: "multiple_choice",
  promptHtml: "",
  stimulusHtml: null,
  options: [
    { label: "A", html: "" },
    { label: "B", html: "" },
    { label: "C", html: "" },
    { label: "D", html: "" },
  ],
  answerIndex: 0,
  answerText: null,
  answerUnit: null,
  explanationHtml: null,
  difficulty: "medium",
  isActive: true,
};

export function QuestionEditor({ questionId }: { questionId?: string }) {
  const router = useRouter();
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [form, setForm] = useState<QuestionDetail>(EMPTY);
  const [prompt, setPrompt] = useState("");
  const [stimulus, setStimulus] = useState("");
  const [explanation, setExplanation] = useState("");
  const [options, setOptions] = useState<Option[]>(EMPTY.options);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const chapterList = await api.get<ChapterOption[]>("/admin/chapters");
        if (cancelled) return;
        setChapters(chapterList);
        if (questionId) {
          const detail = await api.get<QuestionDetail>(`/admin/questions/${questionId}`);
          if (cancelled) return;
          setForm(detail);
          setPrompt(toText(detail.promptHtml));
          setStimulus(toText(detail.stimulusHtml));
          setExplanation(toText(detail.explanationHtml));
          setOptions(detail.options.length ? detail.options : EMPTY.options);
        } else if (chapterList[0]) {
          setForm((current) => ({ ...current, chapterId: chapterList[0]!.id }));
        }
      } catch (caught) {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : "Data soal gagal dimuat.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [questionId]);

  function update<K extends keyof QuestionDetail>(key: K, value: QuestionDetail[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!form.chapterId) {
      setError("Pilih bab dulu.");
      return;
    }
    if (!prompt.trim()) {
      setError("Soal wajib diisi.");
      return;
    }
    if (form.type === "multiple_choice" && options.some((option) => !option.html.trim())) {
      setError("Semua opsi pilihan ganda wajib diisi.");
      return;
    }
    if (form.type === "short_answer" && !form.answerText?.trim()) {
      setError("Kunci jawaban isian wajib diisi.");
      return;
    }
    setBusy(true);
    try {
      const body = {
        chapterId: form.chapterId,
        type: form.type,
        promptHtml: toHtml(prompt),
        stimulusHtml: stimulus.trim() ? toHtml(stimulus) : null,
        options: form.type === "multiple_choice" ? options.map((option) => ({ label: option.label, html: toHtml(option.html) })) : [],
        answerIndex: form.type === "multiple_choice" ? form.answerIndex : null,
        answerText: form.type === "short_answer" ? form.answerText : null,
        answerUnit: form.answerUnit || null,
        explanationHtml: explanation.trim() ? toHtml(explanation) : null,
        difficulty: form.difficulty,
        isActive: form.isActive,
      };
      if (questionId) await api.patch(`/admin/questions/${questionId}`, body);
      else await api.post("/admin/questions", body);
      router.push("/dashboard/admin/soal");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Soal gagal disimpan.");
      setBusy(false);
    }
  }

  if (loading) return <div className="card p-8 text-center font-mono text-[0.7rem] text-ink-soft">MEMUAT SOAL</div>;

  return (
    <form onSubmit={save} className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-4">
        <div className="card space-y-3.5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{questionId ? "Ubah soal" : "Soal baru"}</h2>
            <Badge tone={form.isActive ? "lime" : "muted"}>{form.isActive ? "Aktif" : "Nonaktif"}</Badge>
          </div>
          {error ? <Alert tone="danger">{error}</Alert> : null}

          <div className="grid gap-3 sm:grid-cols-3">
            <FormField label="Bab" htmlFor="chapter">
              <Select id="chapter" value={form.chapterId} onChange={(event) => update("chapterId", event.target.value)} required>
                <option value="">Pilih bab</option>
                {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.id} · {chapter.title}</option>)}
              </Select>
            </FormField>
            <FormField label="Tipe" htmlFor="type">
              <Select id="type" value={form.type} onChange={(event) => update("type", event.target.value as QuestionDetail["type"])}>
                <option value="multiple_choice">Pilihan ganda</option>
                <option value="short_answer">Isian singkat</option>
              </Select>
            </FormField>
            <FormField label="Kesulitan" htmlFor="difficulty">
              <Select id="difficulty" value={form.difficulty} onChange={(event) => update("difficulty", event.target.value as QuestionDetail["difficulty"])}>
                <option value="easy">Mudah</option>
                <option value="medium">Sedang</option>
                <option value="hard">Sulit</option>
              </Select>
            </FormField>
          </div>

          <FormField label="Stimulus" htmlFor="stimulus" hint="Opsional. Tabel, teks panjang, atau konteks. Baris baru didukung.">
            <Textarea id="stimulus" value={stimulus} onChange={(event) => setStimulus(event.target.value)} className="min-h-24" />
          </FormField>

          <FormField label="Soal" htmlFor="prompt" hint="Tulis teks soal. Baris baru otomatis dipertahankan.">
            <Textarea id="prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} className="min-h-32" required />
          </FormField>

          {form.type === "multiple_choice" ? (
            <fieldset>
              <legend className="mono-label">Opsi dan kunci</legend>
              <div className="mt-2 space-y-2">
                {options.map((option, index) => (
                  <div key={option.label} className={cn("flex items-start gap-2 rounded-xl border p-2.5", form.answerIndex === index ? "border-brand bg-brand/5" : "border-line")}>
                    <label className="mt-1 inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="answer"
                        checked={form.answerIndex === index}
                        onChange={() => update("answerIndex", index)}
                        aria-label={`Jadikan ${option.label} kunci jawaban`}
                        className="size-4 accent-[#0B3D2E]"
                      />
                      <span className="grid size-6 place-items-center rounded-md border border-line bg-paper font-mono text-[0.66rem]">{option.label}</span>
                    </label>
                    <Textarea
                      value={option.html}
                      onChange={(event) => setOptions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, html: event.target.value } : item))}
                      aria-label={`Isi opsi ${option.label}`}
                      className="min-h-10 flex-1 py-2"
                      rows={2}
                    />
                    {options.length > 2 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOptions((current) => current.filter((_, itemIndex) => itemIndex !== index).map((item, itemIndex) => ({ ...item, label: String.fromCharCode(65 + itemIndex) })));
                          if (form.answerIndex !== null && form.answerIndex >= index) update("answerIndex", Math.max(0, form.answerIndex - 1));
                        }}
                        className="mt-1 rounded-full px-2 text-[0.7rem] text-ink-soft hover:text-danger"
                        aria-label={`Hapus opsi ${option.label}`}
                      >
                        ×
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
              {options.length < 5 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-2"
                  onClick={() => setOptions((current) => [...current, { label: String.fromCharCode(65 + current.length), html: "" }])}
                >
                  Tambah opsi
                </Button>
              ) : null}
            </fieldset>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
              <FormField label="Kunci jawaban" htmlFor="answerText">
                <Input id="answerText" value={form.answerText ?? ""} onChange={(event) => update("answerText", event.target.value)} placeholder="Contoh: 12 atau 3/4" />
              </FormField>
              <FormField label="Satuan" htmlFor="answerUnit" hint="Opsional">
                <Input id="answerUnit" value={form.answerUnit ?? ""} onChange={(event) => update("answerUnit", event.target.value)} placeholder="cm" />
              </FormField>
            </div>
          )}

          <FormField label="Pembahasan" htmlFor="explanation" hint="Tulis alasan jawaban, bukan cuma langkah. Baris baru didukung.">
            <Textarea id="explanation" value={explanation} onChange={(event) => setExplanation(event.target.value)} className="min-h-32" />
          </FormField>

          <label className="flex items-center gap-2 text-[0.84rem]">
            <input type="checkbox" checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} className="size-4 accent-[#0B3D2E]" />
            Tampilkan soal ini di latihan
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="md" loading={busy}>{busy ? "Menyimpan" : "Simpan soal"}</Button>
          <ButtonLink href="/dashboard/admin/soal" variant="secondary" size="md">Batal</ButtonLink>
        </div>
      </div>

      <aside className="card h-fit p-5">
        <p className="mono-label">Pratinjau soal</p>
        <div className="mt-3 rounded-xl border border-line bg-paper p-3">
          {stimulus.trim() ? <p className="mb-2 whitespace-pre-line text-[0.82rem] text-ink-soft">{stimulus}</p> : null}
          <p className="whitespace-pre-line text-[0.94rem] font-medium">{prompt || "Teks soal akan tampil di sini."}</p>
          {form.type === "multiple_choice" ? (
            <ul className="mt-3 space-y-1.5">
              {options.map((option, index) => (
                <li key={option.label} className={cn("flex gap-2 rounded-lg border px-2.5 py-1.5 text-[0.82rem]", form.answerIndex === index ? "border-brand/40 bg-lime/20" : "border-line bg-surface")}>
                  <span className="font-mono text-[0.68rem]">{option.label}</span>
                  <span className="whitespace-pre-line">{option.html || "—"}</span>
                  {form.answerIndex === index ? <span className="ml-auto text-[0.6rem] font-semibold text-brand-deep">KUNCI</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[0.82rem]">Kunci: <strong>{form.answerText || "—"}</strong> {form.answerUnit}</p>
          )}
        </div>
        <div className="mt-3 rounded-xl bg-brand-deep p-3 text-paper">
          <p className="font-mono text-[0.55rem] tracking-[0.14em] text-lime">PEMBAHASAN</p>
          <p className="mt-1 whitespace-pre-line text-[0.8rem] leading-relaxed text-paper/85">{explanation || "Pembahasan akan tampil di sini."}</p>
        </div>
        <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-soft">Server membersihkan HTML sebelum menyimpan. Pratinjau ini hanya teks, jadi tampilan akhir bisa sedikit berbeda.</p>
      </aside>
    </form>
  );
}
