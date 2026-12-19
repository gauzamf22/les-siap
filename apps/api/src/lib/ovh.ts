interface StreamChunk {
  choices?: Array<{
    delta?: { content?: string };
    message?: { content?: string };
  }>;
  usage?: { total_tokens?: number };
}

const OVH_ENDPOINT =
  process.env.OVH_AI_ENDPOINT ?? "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions";

/**
 * Free anonymous OVHcloud AI Endpoints models. Each model has an independent
 * per-IP rate limit, so rotating the pool keeps multi-turn chat responsive
 * without an API key.
 */
export const OVH_FREE_MODELS = [
  "DeepSeek-V4.1-Flash-1017",
  "Meta-Llama-3_3-70B-Instruct",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "gpt-oss-120b",
  "gpt-oss-20b",
  "gemma-4-26b-a4b",
  "qwen3-vl-30b-a3b",
  "Qwen2.5-VL-72B-Instruct",
] as const;

const COOLDOWN_MS = 65_000;
const cooldownUntil = new Map<string, number>();
let cursor = 0;

function rotatedModels(): string[] {
  const start = cursor % OVH_FREE_MODELS.length;
  cursor = (cursor + 1) % OVH_FREE_MODELS.length;
  return OVH_FREE_MODELS.map((_, index) => OVH_FREE_MODELS[(start + index) % OVH_FREE_MODELS.length]!);
}

async function readStream(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const payload = (await response.json()) as StreamChunk;
    return payload.choices?.[0]?.message?.content?.trim() ?? "";
  }
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf("\n\n");
    while (boundary >= 0) {
      const frame = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf("\n\n");
      for (const rawLine of frame.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const chunk = JSON.parse(data) as StreamChunk;
          const delta = chunk.choices?.[0]?.delta?.content ?? chunk.choices?.[0]?.message?.content;
          if (delta) text += delta;
        } catch {
          // Keepalive or a partial frame.
        }
      }
    }
  }
  return text.trim();
}

export interface OvhReply {
  text: string;
  model: string;
}

export async function askOvh(
  system: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens = 420,
): Promise<OvhReply | null> {
  const now = Date.now();
  const ready = rotatedModels().filter((model) => (cooldownUntil.get(model) ?? 0) <= now);
  let attempts = 0;
  for (const model of ready.slice(0, 4)) {
    attempts += 1;
    try {
      const response = await fetch(OVH_ENDPOINT, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "text/event-stream, application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: system }, ...messages.slice(-6)],
          temperature: 0.3,
          max_tokens: maxTokens,
          stream: true,
        }),
        signal: AbortSignal.timeout(20_000),
      });

      if (response.status === 429 || response.status === 402) {
        cooldownUntil.set(model, Date.now() + COOLDOWN_MS);
        continue;
      }
      if (!response.ok) {
        if (response.status === 404) cooldownUntil.set(model, Date.now() + 10 * 60_000);
        continue;
      }

      const text = await readStream(response);
      if (text) return { text: text.slice(0, 4000), model };
      cooldownUntil.set(model, Date.now() + 5_000);
    } catch {
      // Timeout or network failure: try the next free model.
    }
    if (attempts >= 4) break;
  }
  return null;
}
