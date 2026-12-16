import { env } from "../env";
import { ApiError } from "./errors";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OpenRouterResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

/**
 * Calls OpenRouter's OpenAI-compatible chat completions endpoint.
 * OpenRouter is only used on the server so the API key never reaches the client.
 */
export async function generateText(
  messages: ChatMessage[],
  options: { maxTokens?: number; temperature?: number } = {},
): Promise<string> {
  if (!env.OPENROUTER_API_KEY) {
    throw new ApiError(503, "AI generation is not configured on the server");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": env.CLIENT_URL.split(",")[0].trim(),
      "X-Title": "MG World Resume Builder",
    },
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 400,
    }),
  });

  const data = (await response.json().catch(() => null)) as OpenRouterResponse | null;

  if (!response.ok) {
    throw new ApiError(
      502,
      data?.error?.message ?? "The AI provider request failed",
    );
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new ApiError(502, "The AI provider returned an empty response");
  }

  return text;
}
