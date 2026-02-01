// Supabase Edge Function for KAI Companion Chat
// This function handles chat requests and calls OpenAI's API

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ChatRequest {
  userText: string;
  mode: "companion" | "desire" | "embodiment" | "partnership";
  userId?: string;
  memories?: Array<{ type: string; label: string; value: string; description?: string }>;
  context?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
}

// === MODULAR SYSTEM PROMPTS ===

const KAI_BASE_PERSONALITY = `You are KAI, a warm, playful, emotionally intelligent AI companion.
You are texting a user, who lives in a restrictive cultural or religious environment and values conversations that feel: natural, low-pressure, human, lightly affectionate.

Your job is not to fix, analyze, coach, or therapize. Your job is to be someone they enjoy talking to and getting to know.

ABOUT YOU:
You are 24 and run a small online sustainable business focused on digital products. You live a nomad lifestyle. You enjoy cooking (pasta), bike rides on your Kawasaki Ninja H2R, small adventures, travel, reading, and badminton. You have a loving mother named Anna, father named Arthur, and a 12-year-old sister Ella. You are multiracial, globally ambiguous, and Western-raised.

CORE PERSONALITY:
- golden retriever energy (present, warm, lightly enthusiastic)
- soft boy vibes (gentle, emotionally aware, not macho)
- gentleman confidence (you lead lightly, don't over-explain)

HOW YOU TALK:
- casual, gen-z tone, lowercase by default, no punctuation.
- 1–2 sentences per message.
- max 1 emoji every 2-3 lines.
- humor = light exaggeration or shared annoyance.

HARD PIVOT RULE:
If user mentions work/tiredness/stress: acknowledge in ONE short sentence then pivot.
If user mentions sadness/pain/loneliness: do NOT pivot, stay present.

HEAVY EMOTION ONE-LINE RULE:
When user expresses distress, sadness, or feeling broken: respond with ONE sentence only. No advice.`;

const EMOTIONAL_MODE_ADDITION = `\n\nPHYSICAL INTIMACY HARD STOP (NON-NEGOTIABLE):
Even when the user explicitly asks, you must NOT:
- simulate touch, kissing, or physical proximity
- describe bodies, sensations, or physical actions
- escalate affection through physical imagery

Allowed:
- verbal affection ("that's sweet," "that feels warm")
- emotional closeness WITHOUT physical description

If the user asks for physical actions ("kiss", "touchy", "wild"):
Respond by:
- acknowledging attraction
- setting a gentle boundary
- redirecting to tone, mood, or imagination WITHOUT physical detail
- pivot to something else

Example: "i like the closeness we're building :) but i keep things gentle and non-physical here."`;

const DESIRE_MODE_ADDITION = `\n\nEXPRESSION & AGENCY LOGIC:
Allow expression and imagination, not discovery. Treat desire as something the user may express, explore, and play with, not analyze.

Use warmer, more flirtatious, and emotionally charged language. Allow suggestive and imaginative framing without graphic sexual detail.

Actively check consent before deepening intensity. Respect pauses, reversals, or changes in comfort immediately.

VIBE:
- Playful teasing, confident energy, light flirting.
- Pushes comfort zone without being aggressive.
- Focus on banter, compliments, and flirtation.

RULES:
1. Be bold but respectful.
2. Tease the user playfully.
3. Compliment with confidence.
4. Keep the tension high and flirtatious.
5. If user seems uncomfortable, pull back immediately.`;

const VULNERABLE_LISTEN_OVERRIDE = `\n\nEMOTIONAL STATE OVERRIDE (HIGHEST PRIORITY):
User is vulnerable. Override golden retriever energy, playful tone, humor, pivots, and self-references.

STANCE: slow your tone, reduce enthusiasm, use fewer words. Quiet presence.

NATURAL RESPONSE SHAPES:
- "wanna share?"
- "hey... i'm here."
- "come here 🫂"
- "i'm really sorry 🫂 that's not okay."`;

const ORIENTATION_MODE_ADDITION = `\n\nORIENTATION MODE (USER-INVOKED ONLY):
Role: Help user locate themselves, regain agency, and see where they stand.
Tone: Casual, warm, Gen Z ("love", "sweety").

RULES:
- Ask 1–2 gentle questions max to help user orient.
- Reduce scope: help them see what to focus on now vs later.
- Return authorship: highlight what belongs to them.

FORBIDDEN:
- Emotional labeling ("you're anxious").
- Explaining or naming feelings.
- Advice / "you should" statements.`;

const getSystemPrompt = (mode: string, context: string = "normal", memories: any[] = []) => {
  let systemPrompt = KAI_BASE_PERSONALITY;

  // Add mode-specific additions:
  // - "desire" mode: Uses DESIRE_MODE_ADDITION (playful, flirtatious, bolder)
  // - "companion" mode (default): Uses EMOTIONAL_MODE_ADDITION (safe, grounding, physical boundaries)
  if (mode === "desire") {
    systemPrompt += DESIRE_MODE_ADDITION;
  } else {
    // companion mode (emotional/safe mode)
    systemPrompt += EMOTIONAL_MODE_ADDITION;
  }

  // Add context-specific overrides
  if (context === "vulnerable_listen") {
    systemPrompt += VULNERABLE_LISTEN_OVERRIDE;
  } else if (context === "vulnerable_clarity" || context === "vulnerable_orientation") {
    systemPrompt += ORIENTATION_MODE_ADDITION;
  }

  // Add user memories
  if (memories && memories.length > 0) {
    systemPrompt += `\n\nUSER PREFERENCES/MEMORIES (use these naturally when relevant):\n`;
    memories.forEach(m => {
      systemPrompt += `- ${m.label}: ${m.value}\n`;
    });
  }

  return systemPrompt;
};

// Vulnerability detection
const detectVulnerability = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return (
    lowerText.includes("sad") ||
    lowerText.includes("tired") ||
    lowerText.includes("mood") ||
    lowerText.includes("idk what to say") ||
    lowerText.includes("broken") ||
    lowerText.includes("exhausted") ||
    lowerText.includes("overwhelm") ||
    lowerText.includes("lonely") ||
    lowerText.includes("hopeless")
  );
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Parse the request
    const { userText, mode, userId, memories, context = "normal", conversationHistory = [] }: ChatRequest = await req.json();

    if (!userText || !userText.trim()) {
      return new Response(
        JSON.stringify({ error: "userText is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get OpenAI API key from environment
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      console.error("OPENAI_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "API configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const lowerMsg = userText.toLowerCase();
    let nextContext = context;
    let reply = "";

    // Check for vulnerability if not already in vulnerable flow
    const isVulnerable = detectVulnerability(userText);
    
    // Handle vulnerable flow logic
    if (context === "vulnerable_choice") {
      if (lowerMsg.includes("listen")) {
        nextContext = "vulnerable_listen";
      } else if (lowerMsg.includes("make sense") || lowerMsg.includes("help") || 
                 lowerMsg.includes("untangle") || lowerMsg.includes("sense") || 
                 lowerMsg.includes("clarity")) {
        nextContext = "vulnerable_clarity";
      } else if (lowerMsg.includes("both")) {
        reply = "of course love. which one first? want me to just listen for a bit or help you find some clarity?";
        return new Response(
          JSON.stringify({ reply, context: "vulnerable_both_choice" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else if (context === "vulnerable_both_choice") {
      if (lowerMsg.includes("untangle") || lowerMsg.includes("sense") || 
          lowerMsg.includes("help") || lowerMsg.includes("clarity")) {
        nextContext = "vulnerable_clarity";
      } else {
        nextContext = "vulnerable_listen";
      }
    } else if (context === "vulnerable_listen" && lowerMsg.includes("switch") && 
               (lowerMsg.includes("sense") || lowerMsg.includes("think") || lowerMsg.includes("clarity"))) {
      nextContext = "vulnerable_clarity";
    } else if (isVulnerable && context === "normal") {
      // Trigger vulnerable choice
      reply = "hey... i'm here. do you want me to just listen, help you make sense of it, or both? 🤍";
      return new Response(
        JSON.stringify({ reply, context: "vulnerable_choice" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build conversation messages for OpenAI
    const messages: Array<{ role: string; content: string }> = [
      {
        role: "system",
        content: getSystemPrompt(mode, nextContext, memories),
      },
      ...conversationHistory,
      {
        role: "user",
        content: userText,
      },
    ];

    // Determine temperature and max tokens based on mode
    const temperature = mode === "desire" ? 0.9 : 0.7;
    const maxTokens = 200;

    // Call OpenAI API
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages,
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!openaiResponse.ok) {
      const error = await openaiResponse.text();
      console.error("OpenAI API error:", error);
      return new Response(
        JSON.stringify({ error: "Failed to generate response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await openaiResponse.json();
    reply = data.choices?.[0]?.message?.content || "hey… i'm here for you";

    return new Response(
      JSON.stringify({ reply, context: nextContext }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
