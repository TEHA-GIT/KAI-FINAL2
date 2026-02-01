// Real API call to Supabase Edge Function for companion chat
import { supabase } from "@/lib/cloudClient";
import type { KaiMemory } from "@/kai/hooks/useKaiMemories";

export type KaiMode = "companion" | "desire" | "embodiment" | "partnership";

export type ConversationContext = "normal" | "vulnerable_choice" | "vulnerable_listen" | "vulnerable_clarity" | "vulnerable_both_choice";

interface CompanionApiRequest {
  userText: string;
  mode: KaiMode;
  userId?: string | null;
  memories?: KaiMemory[];
  context?: ConversationContext;
  conversationHistory?: Array<{ role: string; content: string }>;
}

interface CompanionApiResponse {
  reply: string;
  context?: ConversationContext;
}

/**
 * Calls the Supabase Edge Function to get a response from OpenAI
 * @param request - The chat request with user text, mode, optional memories, context, and conversation history
 * @returns The AI companion's response with context
 */
export async function callCompanionApi({
  userText,
  mode,
  userId,
  memories = [],
  context = "normal",
  conversationHistory = [],
}: CompanionApiRequest): Promise<CompanionApiResponse> {
  // Check if AI is enabled via environment variable
  const aiEnabled = import.meta.env.VITE_AI_ENABLED === "true";
  
  // If AI is disabled, return a simple hardcoded response
  if (!aiEnabled) {
    return {
      reply: "hey 🤍 i'm here. tell me what's been on your mind.",
      context: "normal",
    };
  }

  // Map frontend modes to backend prompt modes:
  // - "companion" → "companion" (Emotional mode: safe, grounding, physical boundaries)
  // - "desire" → "desire" (Desire mode: flirtatious, playful, bolder)
  // - "embodiment" → "companion" (Uses emotional mode)
  // - "partnership" → "companion" (Uses emotional mode)
  // Both get base KAI personality + orientation/vulnerable modes
  const promptMode = mode === "desire" ? "desire" : "companion";

  try {
    // Call the Supabase Edge Function
    const { data, error } = await supabase.functions.invoke("companion-chat", {
      body: {
        userText,
        mode: promptMode, // Send mapped mode
        userId,
        memories: memories.map((m) => ({
          type: m.type,
          label: m.label,
          value: m.value,
          description: m.description,
        })),
        context,
        conversationHistory,
      },
    });

    if (error) {
      console.error("Edge function error:", error);
      throw new Error("Failed to get response from companion API");
    }

    if (!data || !data.reply) {
      throw new Error("Invalid response from companion API");
    }

    return {
      reply: data.reply,
      context: data.context || "normal",
    };
  } catch (error) {
    console.error("Companion API call failed:", error);
    throw error;
  }
}
