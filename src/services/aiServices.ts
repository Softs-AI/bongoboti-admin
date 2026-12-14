import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/**
 * The admin panel's AI requests go through our backend (POST /admin/ai/chat),
 * which holds the OpenAI key — it is never part of this app's bundle. The
 * admin's own login (attached by the axios interceptors) authorises them.
 */

export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

/** Asks for a reply in a strict JSON schema and returns it parsed. */
export const requestAiJson = async <T>(
  messages: AiMessage[],
  {
    schemaName,
    schema,
    temperature,
    model = "gpt-4.1-mini",
  }: { schemaName: string; schema: object; temperature?: number; model?: string },
): Promise<T> => {
  try {
    const { data } = await axios.post(`${BASE_URL_ADMIN}/ai/chat`, {
      model,
      temperature,
      messages,
      response_format: {
        type: "json_schema",
        json_schema: { name: schemaName, strict: true, schema },
      },
    });
    const content = data?.result?.content;
    if (!content) throw new Error("The AI returned an empty response");
    return JSON.parse(content) as T;
  } catch (error: any) {
    throw new Error(
      error?.response?.data?.message ?? error?.message ?? "AI request failed",
    );
  }
};
