import { useEffect, useMemo, useRef, useState, type UIEvent } from "react";
import { motion } from "motion/react";
import { Copy, ExternalLink, Menu, RefreshCcw, Send } from "lucide-react";

import { Learn } from "@/kai/components/Learn";
import { AuthEmailScreen } from "@/kai/components/AuthEmailScreen";
import { Settings } from "@/kai/components/Settings";
import { TrustPrivacy } from "@/kai/components/TrustPrivacy";
import { SplashScreen } from "@/kai/components/SplashScreen";
import type { KaiMode } from "@/kai/components/settings/MyControlSettings";
import { useKaiMemories, type KaiMemory, type KaiMemoryType } from "@/kai/hooks/useKaiMemories";
import { callCompanionApi, type ConversationContext } from "@/kai/lib/companionApi";
import { supabase } from "@/lib/cloudClient";

type MemoryCandidate = {
  type: KaiMemoryType;
  label: string;
  value: string;
  description?: string;
  editable: boolean;
};

type ChatMessage = {
  id: number;
  sender: "kai" | "user";
  text: string;
  createdAt: number;
  kind?: "normal" | "error" | "memory_prompt";
  retryUserText?: string;
  memoryCandidate?: MemoryCandidate;
};

export default function KaiApp() {
  const STORAGE_KEY_AUTH = "kai_auth_completed";
  const STORAGE_KEY_MESSAGES = "kai_messages_v2";
  const STORAGE_KEY_BOOKMARKS = "kai_bookmarked_learning_cards_v1";
  const STORAGE_KEY_GUEST = "kai_guest_mode_v1";

  const SETTINGS_KEY_MEMORY = "kai_settings_memory_enabled_v1";
  const SETTINGS_KEY_AUTODELETE = "kai_settings_auto_delete_days_v1";
  const SETTINGS_KEY_MODE = "kai_settings_mode_v1";
  const SETTINGS_KEY_LOCK_ENABLED = "kai_settings_lock_enabled_v1";
  const SETTINGS_KEY_LOCK_PIN = "kai_settings_lock_pin_v1";

  const now = Date.now();

  const initialMessages: ChatMessage[] = [
    {
      id: 1,
      sender: "kai",
      text: "hey you 🖤\ni'm really glad you're here.\nwe can keep this easy.",
      createdAt: now,
    },
  ];

  const [showSplash, setShowSplash] = useState(true);
  const [hasBootstrapped, setHasBootstrapped] = useState(false);
  const [hasCompletedAuth, setHasCompletedAuth] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);

  const {
    storageMode: memoriesStorageMode,
    memories,
    loading: memoriesLoading,
    createMemory,
    updateMemory,
    deleteMemory,
    clearAll: clearAllMemories,
    refresh: refreshMemories,
  } = useKaiMemories({ userId: authUserId, isGuest });

  const [kaiMode, setKaiMode] = useState<KaiMode>("companion");
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [autoDeleteDays, setAutoDeleteDays] = useState<0 | 15 | 30 | 60>(0);

  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [hasAppLockPin, setHasAppLockPin] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [unlockPin, setUnlockPin] = useState("");

  const [currentScreen, setCurrentScreen] = useState<
    | "landing"
    | "onboarding"
    | "auth"
    | "email-auth"
    | "chat"
    | "menu"
    | "learn"
    | "settings"
    | "trust"
    | "cooldown"
  >("landing");

  const [emailAuthOrigin, setEmailAuthOrigin] = useState<"auth" | "settings">("auth");

  const [onboardingStep, setOnboardingStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [conversationContext, setConversationContext] = useState<ConversationContext>("normal");

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const isAtBottomRef = useRef(true);
  const forceScrollRef = useRef(false);

  const COMPANION_CUSTOM_GPT_URL =
    "https://chatgpt.com/g/g-6963762d7e98819191a71acd2ddf5876-kai-companion";
  const DESIRE_CUSTOM_GPT_URL =
    "https://chatgpt.com/g/g-696e84918f14819187823dfd4b938534-kai-desire";

  const modeLabel = useMemo(() => {
    if (kaiMode === "companion") return "Companion";
    if (kaiMode === "desire") return "Desire";
    if (kaiMode === "embodiment") return "Embodiment";
    return "Partnership";
  }, [kaiMode]);

  const lastKaiMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.sender === "kai") return messages[i].id;
    }
    return null;
  }, [messages]);

  useEffect(() => {
    // Load session + settings
    let loadedAutoDelete: 0 | 15 | 30 | 60 = 0;

    try {
      const authCompleted = localStorage.getItem(STORAGE_KEY_AUTH);
      if (authCompleted === "true") setHasCompletedAuth(true);
      const guest = localStorage.getItem(STORAGE_KEY_GUEST);
      if (guest === "true") setIsGuest(true);
    } catch {
      // ignore
    }

    try {
      const rawMemory = localStorage.getItem(SETTINGS_KEY_MEMORY);
      if (rawMemory === "false") setMemoryEnabled(false);
    } catch {
      // ignore
    }

    try {
      const rawAuto = localStorage.getItem(SETTINGS_KEY_AUTODELETE);
      const n = rawAuto ? Number(rawAuto) : 0;
      if (n === 0 || n === 15 || n === 30 || n === 60) {
        loadedAutoDelete = n;
        setAutoDeleteDays(n);
      }
    } catch {
      // ignore
    }

    try {
      const rawMode = localStorage.getItem(SETTINGS_KEY_MODE) as KaiMode | null;
      if (
        rawMode === "companion" ||
        rawMode === "desire" ||
        rawMode === "embodiment" ||
        rawMode === "partnership"
      ) {
        setKaiMode(rawMode);
      }
    } catch {
      // ignore
    }

    try {
      const lockEnabled = localStorage.getItem(SETTINGS_KEY_LOCK_ENABLED);
      const pin = localStorage.getItem(SETTINGS_KEY_LOCK_PIN);
      const enabled = lockEnabled === "true";
      const hasPin = !!pin && pin.length >= 4;
      setAppLockEnabled(enabled);
      setHasAppLockPin(hasPin);
      if (enabled && hasPin) setIsUnlocked(false);
    } catch {
      // ignore
    }

    const prune = (list: ChatMessage[], days: 0 | 15 | 30 | 60) => {
      if (days === 0) return list;
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      return list.filter((m) => m.createdAt >= cutoff);
    };

    // Load messages (if any)
    try {
      const rawMessages = localStorage.getItem(STORAGE_KEY_MESSAGES);
      if (!rawMessages) return;
      const parsed = JSON.parse(rawMessages) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const safe = parsed
          .filter(
            (m) =>
              m &&
              typeof m === "object" &&
              typeof (m as any).id === "number" &&
              (((m as any).sender === "kai" || (m as any).sender === "user") as boolean) &&
              typeof (m as any).text === "string" &&
              typeof (m as any).createdAt === "number"
          )
          .map((m) => ({
            id: (m as any).id as number,
            sender: (m as any).sender as "kai" | "user",
            text: (m as any).text as string,
            createdAt: (m as any).createdAt as number,
          })) as ChatMessage[];

        const pruned = prune(safe, loadedAutoDelete);
        if (pruned.length > 0) setMessages(pruned);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUserId(session?.user?.id ?? null);
      setAuthReady(true);
      if (session?.user?.id) {
        // If they just signed in, exit guest mode.
        try {
          localStorage.removeItem(STORAGE_KEY_GUEST);
        } catch {
          // ignore
        }
        setIsGuest(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setAuthUserId(data.session?.user?.id ?? null);
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // After the splash screen, decide the initial entry screen based on auth state.
    // Always start at Landing; the CTA drives the user into Auth.
    if (showSplash) return;
    if (!authReady) return;
    if (hasBootstrapped) return;

    setCurrentScreen("landing");
    setHasBootstrapped(true);
  }, [showSplash, authReady, authUserId, isGuest, hasBootstrapped]);

  useEffect(() => {
    // First-time flow: once the user gains access (email session or guest), move them into onboarding.
    // (We return to Auth after sending a magic link; when the session arrives, this effect advances.)
    if (showSplash) return;
    if (!authReady) return;
    if (hasCompletedAuth) return;
    if (!authUserId && !isGuest) return;
    if (currentScreen !== "auth") return;

    setCurrentScreen("onboarding");
  }, [showSplash, authReady, hasCompletedAuth, authUserId, isGuest, currentScreen]);

  const handleChatScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const thresholdPx = 80;
    isAtBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < thresholdPx;
  };

  useEffect(() => {
    // Auto-scroll only if the user is already near the bottom (don’t yank when reading).
    if (currentScreen !== "chat") return;
    if (!isAtBottomRef.current && !forceScrollRef.current) return;
    forceScrollRef.current = false;
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isThinking, currentScreen]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY_MEMORY, String(memoryEnabled));
      localStorage.setItem(SETTINGS_KEY_AUTODELETE, String(autoDeleteDays));
      localStorage.setItem(SETTINGS_KEY_MODE, kaiMode);
      localStorage.setItem(SETTINGS_KEY_LOCK_ENABLED, String(appLockEnabled));
    } catch {
      // ignore
    }
  }, [memoryEnabled, autoDeleteDays, kaiMode, appLockEnabled]);

  useEffect(() => {
    // Persist chat history only if Memory is on
    try {
      if (!memoryEnabled) {
        localStorage.removeItem(STORAGE_KEY_MESSAGES);
        return;
      }
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, memoryEnabled]);

  useEffect(() => {
    // Auto-delete pruning (best-effort)
    if (autoDeleteDays === 0) return;
    const cutoff = Date.now() - autoDeleteDays * 24 * 60 * 60 * 1000;
    setMessages((prev) => prev.filter((m) => m.createdAt >= cutoff));
  }, [autoDeleteDays]);

  const handleCompleteAuth = () => {
    try {
      localStorage.setItem(STORAGE_KEY_AUTH, "true");
    } catch {
      // ignore
    }

    setHasCompletedAuth(true);

    // Onboarding completes the first-time flow → enter chat.
    setCurrentScreen("chat");
  };

  const runModeMockApi = async ({
    mode,
    userText,
  }: {
    mode: KaiMode;
    userText: string;
  }): Promise<{ reply: string; context?: ConversationContext }> => {
    // Build conversation history from recent messages (last 10 for context)
    const recentMessages = messages
      .filter(m => m.kind === "normal" || !m.kind) // Only normal messages
      .slice(-10) // Last 10 messages
      .map(m => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

    // Call the real OpenAI API through Supabase Edge Function
    const result = await callCompanionApi({
      userText,
      mode,
      userId: authUserId,
      memories,
      context: conversationContext,
      conversationHistory: recentMessages,
    });

    // Update context if provided
    if (result.context) {
      setConversationContext(result.context);
    }

    return result;
  };

  const handleSendUserMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    if (isThinking) return;

    forceScrollRef.current = true;
    setIsThinking(true);
    setInputValue("");

    const userCreatedAt = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, sender: "user", text, createdAt: userCreatedAt, kind: "normal" },
    ]);

    const detectMemoryCandidate = (userText: string): MemoryCandidate | null => {
      // Hard boundaries: never prompt to remember these categories.
      const hardBoundary = /(fantasy|fetish|kink|arousal|porn|orgasm|sex(ual)? preferences?|trauma|assault|abuse|rape|ptsd)/i;
      if (hardBoundary.test(userText)) return null;

      // Lightweight, explicit patterns only (no inference).
      const mCallMe = userText.match(/\bcall me\s+([\p{L}'’\- ]{2,40})\b/i);
      if (mCallMe?.[1]) {
        const name = mCallMe[1].trim();
        return {
          type: "preference",
          label: "How Kai should address me",
          value: `Call me ${name}`,
          description: "Used to address you the way you prefer.",
          editable: true,
        };
      }

      const mNameIs = userText.match(/\bmy name is\s+([\p{L}'’\- ]{2,40})\b/i);
      if (mNameIs?.[1]) {
        const name = mNameIs[1].trim();
        return {
          type: "preference",
          label: "How Kai should address me",
          value: `Call me ${name}`,
          description: "Used to address you the way you prefer.",
          editable: true,
        };
      }

      const mTone = userText.match(/\b(be|stay)\s+(gentle|direct|playful)\b/i);
      if (mTone?.[2]) {
        const tone = mTone[2].toLowerCase();
        return {
          type: "preference",
          label: "Tone preference",
          value: `Prefer a ${tone} tone`,
          description: "Used to match the tone you asked for.",
          editable: true,
        };
      }

      const mBoundary = userText.match(/\b(i\s*(?:am|'m)\s*not\s*ready\s*for|please\s*avoid)\s+(explicit\s+language|graphic\s+details)\b/i);
      if (mBoundary?.[2]) {
        return {
          type: "boundary",
          label: "Language boundary",
          value: `Avoid ${mBoundary[2].toLowerCase()}`,
          description: "Used to keep conversation within your stated boundaries.",
          editable: true,
        };
      }

      // Long-term goals: only save if they explicitly ask.
      if (/\bremember\b/i.test(userText) && /\bgoal\b/i.test(userText)) {
        return {
          type: "goal",
          label: "Long-term goal",
          value: userText.trim(),
          description: "Used to keep your stated goal in mind when relevant.",
          editable: true,
        };
      }

      return null;
    };

    try {
      // Call API per mode; returns AI response with context
      const { reply: replyText } = await runModeMockApi({ mode: kaiMode, userText: text });

      setMessages((prev) => [
        ...prev,
        { id: prev.length + 1, sender: "kai", text: replyText, createdAt: Date.now(), kind: "normal" },
      ]);

      // Consent-based memories: detect, then ask permission (never store silently).
      if (memoryEnabled && memoriesStorageMode !== "off") {
        const candidate = detectMemoryCandidate(text);
        if (candidate) {
          const alreadySaved = memories.some(
            (m) => m.label === candidate.label && m.value === candidate.value && m.type === candidate.type
          );

          if (!alreadySaved) {
            setMessages((prev) => [
              ...prev,
              {
                id: prev.length + 1,
                sender: "kai",
                text: "Would you like me to remember this so I can support you better next time?",
                createdAt: Date.now(),
                kind: "memory_prompt",
                memoryCandidate: candidate,
              },
            ]);
          }
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          sender: "kai",
          text: "Something went wrong. Tap retry.",
          createdAt: Date.now(),
          kind: "error",
          retryUserText: text,
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore (best-effort)
    }
  };

  const handleRegenerateFrom = async (kaiMessageId: number) => {
    if (isThinking) return;

    const idx = messages.findIndex((m) => m.id === kaiMessageId);
    if (idx < 0) return;

    const prevUser = [...messages].slice(0, idx).reverse().find((m) => m.sender === "user");
    if (!prevUser) return;

    forceScrollRef.current = true;
    setIsThinking(true);

    try {
      const { reply: nextText } = await runModeMockApi({ mode: kaiMode, userText: prevUser.text });
      setMessages((prev) => {
        const i = prev.findIndex((m) => m.id === kaiMessageId);
        if (i < 0) return prev;
        const next = [...prev];
        next[i] = {
          ...next[i],
          text: nextText,
          createdAt: Date.now(),
          kind: "normal",
          retryUserText: undefined,
        };
        return next;
      });
    } finally {
      setIsThinking(false);
    }
  };

  const handleRetryFromError = async (errorMessageId: number) => {
    if (isThinking) return;

    const msg = messages.find((m) => m.id === errorMessageId);
    const retryText = msg?.retryUserText;
    if (!retryText) return;

    forceScrollRef.current = true;
    setIsThinking(true);

    try {
      const { reply: nextText } = await runModeMockApi({ mode: kaiMode, userText: retryText });
      setMessages((prev) => {
        const i = prev.findIndex((m) => m.id === errorMessageId);
        if (i < 0) return prev;
        const next = [...prev];
        next[i] = {
          ...next[i],
          text: nextText,
          createdAt: Date.now(),
          kind: "normal",
          retryUserText: undefined,
        };
        return next;
      });
    } finally {
      setIsThinking(false);
    }
  };

  const handleStepIn = () => {
    if (!hasCompletedAuth) {
      setCurrentScreen("auth");
      return;
    }

    if (authReady && (authUserId || isGuest)) setCurrentScreen("chat");
    else setCurrentScreen("auth");
  };

  const handleResetConversation = () => {
    setMessages(initialMessages);
    setCurrentScreen("chat");
  };

  const handlePauseChats = () => setCurrentScreen("cooldown");

  const handleClearHistory = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_MESSAGES);
    } catch {
      // ignore
    }
    setMessages(initialMessages);
  };

  const handleExportData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        mode: kaiMode,
        settings: {
          memoryEnabled,
          autoDeleteDays,
          appLockEnabled,
        },
        messages,
        bookmarks: (() => {
          try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY_BOOKMARKS) || "[]");
          } catch {
            return [];
          }
        })(),
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kai-export-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const handleClearSession = () => {
    // “Log out” means: remove account/guest access for this device.
    // IMPORTANT: do NOT mark onboarding/auth as completed here.
    // - If the user has already completed onboarding before, they'll still skip it on next sign-in.
    // - If they have NOT completed onboarding yet, they must still see it after signing back in.
    try {
      localStorage.removeItem(STORAGE_KEY_GUEST);
    } catch {
      // ignore
    }

    // Sign out of email session (if any). We intentionally don't block the UI on this.
    void supabase.auth.signOut();

    setIsGuest(false);
    setAuthUserId(null);
    setInputValue("");
    setOnboardingStep(0);
    setCurrentScreen("auth");
  };

  const handleDeleteAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_AUTH);
      localStorage.removeItem(STORAGE_KEY_GUEST);
      localStorage.removeItem(STORAGE_KEY_MESSAGES);
      localStorage.removeItem(STORAGE_KEY_BOOKMARKS);

      localStorage.removeItem(SETTINGS_KEY_MEMORY);
      localStorage.removeItem(SETTINGS_KEY_AUTODELETE);
      localStorage.removeItem(SETTINGS_KEY_MODE);
      localStorage.removeItem(SETTINGS_KEY_LOCK_ENABLED);
      localStorage.removeItem(SETTINGS_KEY_LOCK_PIN);
    } catch {
      // ignore
    }

    // This currently clears *local* data and removes access on this device.
    // (Actual backend account deletion is handled separately.)
    void supabase.auth.signOut();

    setIsGuest(false);
    setAuthUserId(null);
    setInputValue("");
    setMessages(initialMessages);
    setKaiMode("companion");
    setMemoryEnabled(true);
    setAutoDeleteDays(0);
    setAppLockEnabled(false);
    setHasAppLockPin(false);
    setIsUnlocked(true);
    setOnboardingStep(0);
    setEmailAuthOrigin("auth");

    // Reset to first-time flow.
    setHasCompletedAuth(false);
    setCurrentScreen("landing");
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (appLockEnabled && hasAppLockPin && !isUnlocked) {
    return (
      <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
        <div className="max-w-[390px] w-full">
          <div className="bg-kai-surface border border-kai-divider rounded-[20px] p-6 shadow-xs">
            <h1 className="text-[24px] font-semibold text-kai-text-primary mb-2">Enter PIN</h1>
            <p className="text-[14px] text-kai-text-secondary leading-[1.7] mb-6">
              This is a best-effort lock for this device.
            </p>

            <input
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={unlockPin}
              onChange={(e) => setUnlockPin(e.target.value.replace(/\D/g, ""))}
              className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[16px] tracking-[0.25em] text-kai-text-primary placeholder:text-kai-text-tertiary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200"
              placeholder="••••"
            />

            <div className="mt-4 space-y-3">
              <button
                onClick={() => {
                  try {
                    const pin = localStorage.getItem(SETTINGS_KEY_LOCK_PIN) || "";
                    if (unlockPin.length >= 4 && unlockPin === pin) {
                      setIsUnlocked(true);
                      setUnlockPin("");
                      return;
                    }
                  } catch {
                    // ignore
                  }
                  setUnlockPin("");
                }}
                className="w-full py-[15px] px-6 bg-kai-text-primary text-kai-inverse rounded-[12px] font-medium text-[15px]"
              >
                Unlock
              </button>

              <button
                onClick={() => {
                  // optional escape hatch: turn off lock by clearing session
                  handleClearSession();
                }}
                className="w-full py-3 text-[14px] text-kai-text-disabled"
              >
                Use without lock (log out)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === "landing") {
    return (
      <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
        <div className="max-w-[390px] w-full flex flex-col items-center text-center">
          <motion.div
            className="space-y-6 mb-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <h2 className="text-[36px] font-semibold text-kai-text-primary leading-[1.15] tracking-[-0.02em] flex items-center justify-center gap-3">
              <motion.span
                initial={{ opacity: 0, x: -20, filter: "blur(8px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.8,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="inline-block"
              >
                Meet
              </motion.span>
              <span className="inline-flex text-kai-accent-primary">
                {["K", "A", "I"].map((letter, index) => (
                  <motion.span
                    key={index}
                    initial={{
                      opacity: 0,
                      x: -30,
                      y: -10,
                      filter: "blur(10px)",
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      y: [0, -8, 0],
                      filter: "blur(0px)",
                    }}
                    transition={{
                      duration: 1,
                      delay: 0.4 + index * 0.15,
                      ease: [0.22, 1, 0.36, 1],
                      y: {
                        duration: 0.6,
                        delay: 0.4 + index * 0.15,
                        ease: [0.34, 1.56, 0.64, 1],
                      },
                    }}
                    className="inline-block"
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </h2>

            <motion.p
              className="text-[18px] text-kai-text-primary leading-[1.5] font-medium max-w-[280px] mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              Your private companion for moments when you need to feel safe, heard, and in control.
            </motion.p>
          </motion.div>

          <motion.div
            className="mb-12 max-w-[300px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.8,
              delay: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <p className="text-[15px] text-kai-text-secondary leading-[1.65]">
              Come find him… if you want.
            </p>
          </motion.div>

          <motion.div
            className="w-full max-w-[300px] space-y-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.button
              className="w-full py-[17px] px-6 bg-gradient-to-r from-kai-accent-primary to-kai-accent-secondary text-kai-inverse rounded-[14px] font-medium text-[16px] transition-all duration-200 shadow-sm hover:shadow-md"
              whileTap={{ scale: 0.98 }}
              whileHover={{
                scale: 1.01,
                boxShadow: "0 8px 20px rgba(190, 137, 189, 0.25)",
              }}
              transition={{ duration: 0.2 }}
              onClick={handleStepIn}
            >
              Step in
            </motion.button>

            <motion.p
              className="text-[13px] text-kai-text-tertiary leading-[1.5] max-w-[260px] mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.8,
                delay: 1.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              Private and secure. No tracking. You can delete your chats anytime.
            </motion.p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (currentScreen === "onboarding") {
    const onboardingCards = [
      {
        title: "Your space, your pace",
        heading: "Control",
        content:
          "Nothing escalates unless you want it to.\nTake your time, speak when you feel like it.\nYour comfort sets the rules.",
      },
      {
        title: "Your space, your pace",
        heading: "What this is (and isn't)",
        content:
          "This isn't therapy or dating.\nJust calm, human conversation.\nKAI listens, reacts, and keeps it real — no advice unless you ask.",
      },
      {
        title: "Your space, your pace",
        heading: "Easy exit",
        content:
          "Pause or leave anytime.\nNo pressure. No guilt.\nStep back whenever you need — the space stays safe, always.",
      },
      {
        title: "Your space, your pace",
        heading: "Learn & Grow",
        content:
          "Relational Self-Trust Layer & Support\nSmall lessons and reflective prompts help you trust your instincts, pause when needed, and feel supported while chatting with KAI.\nExplore new ways to connect… at your pace.",
      },
    ];

    const currentCard = onboardingCards[onboardingStep];
    const isLastCard = onboardingStep === onboardingCards.length - 1;

    return (
      <div className="min-h-screen bg-kai-bg flex flex-col px-6 py-8">
        <div className="max-w-[390px] w-full mx-auto flex flex-col h-full min-h-[calc(100vh-4rem)]">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-[28px] font-semibold text-kai-accent-primary leading-tight tracking-tight">
              {currentCard.title}
            </h1>
          </motion.div>

          <div className="flex-1 flex flex-col justify-center mb-6">
            <motion.div
              key={onboardingStep}
              className="rounded-[20px] p-8 flex flex-col justify-center items-center text-center bg-gradient-to-br from-kai-accent-bg to-kai-accent-bg-2 border border-kai-accent-border min-h-[400px]"
              initial={{ opacity: 0, x: 50, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -50, scale: 0.95 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="text-[20px] font-semibold text-kai-accent-secondary mb-6">
                {currentCard.heading}
              </h2>
              <p className="text-[15px] text-kai-text-primary leading-[1.7] whitespace-pre-line max-w-[280px]">
                {currentCard.content}
              </p>
            </motion.div>
          </div>

          <div className="flex justify-center gap-2 mb-6">
            {onboardingCards.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === onboardingStep
                    ? "w-8 bg-kai-accent-primary"
                    : "w-2 bg-kai-divider"
                }`}
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.button
              className="w-full py-[16px] px-6 bg-gradient-to-r from-kai-accent-primary to-kai-accent-secondary text-kai-inverse rounded-[16px] font-semibold text-[16px] shadow-sm"
              whileTap={{ scale: 0.97 }}
              whileHover={{
                scale: 1.02,
                boxShadow: "0 8px 20px rgba(190, 137, 189, 0.3)",
              }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                if (isLastCard) handleCompleteAuth();
                else setOnboardingStep(onboardingStep + 1);
              }}
            >
              {isLastCard ? "Continue" : "Next"}
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (currentScreen === "auth") {
    return (
      <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
        <div className="max-w-[390px] w-full flex flex-col items-center">
          <motion.div
            className="mb-10 text-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight tracking-tight mb-3">
              KAI is waiting…
            </h1>
            <p className="text-[15px] text-kai-text-secondary leading-[1.65] max-w-[280px] mx-auto">
              Choose how you'd like to continue.
            </p>
          </motion.div>

          <motion.div
            className="w-full max-w-[320px] space-y-4 mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="space-y-3">
              <motion.button
                className="w-full py-[16px] px-6 bg-gradient-to-r from-kai-accent-primary to-kai-accent-secondary text-kai-inverse rounded-[14px] font-medium text-[16px] shadow-sm"
                whileTap={{ scale: 0.97 }}
                whileHover={{
                  scale: 1.01,
                  boxShadow: "0 8px 20px rgba(190, 137, 189, 0.25)",
                }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  setEmailAuthOrigin("auth");
                  setCurrentScreen("email-auth");
                }}
              >
                Continue with email
              </motion.button>

              <motion.button
                className="w-full py-[16px] px-6 bg-kai-surface border border-kai-divider text-kai-text-primary rounded-[14px] font-medium text-[16px] shadow-sm hover:bg-kai-surface-secondary"
                whileTap={{ scale: 0.97 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  try {
                    localStorage.setItem(STORAGE_KEY_GUEST, "true");
                  } catch {
                    // ignore
                  }
                  setIsGuest(true);
                  setCurrentScreen(hasCompletedAuth ? "chat" : "onboarding");
                }}
              >
                Continue as guest
              </motion.button>

            </div>
          </motion.div>

          <motion.div
            className="max-w-[300px] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <p className="text-[13px] text-kai-text-tertiary leading-[1.6]">
              Create an account to save your conversations safely. Or use Guest mode — everything stays just on this device.
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (currentScreen === "email-auth") {
    return (
      <AuthEmailScreen
        onBack={() => setCurrentScreen(emailAuthOrigin)}
        onDone={() => {
          // For email-link auth, sending the link doesn't instantly sign in.
          // Return to the previous screen and let the auth listener handle session changes.
          setCurrentScreen(emailAuthOrigin);
        }}
      />
    );
  }

  if (currentScreen === "cooldown") {
    return (
      <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
        <div className="max-w-[390px] w-full flex flex-col items-center text-center">
          <div className="mb-6">
            <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight tracking-tight">
              Taking space is okay.
            </h1>
          </div>

          <div className="mb-12 max-w-[300px]">
            <p className="text-[15px] text-kai-text-secondary leading-[1.7]">
              You can pause, reset, or step away whenever you want.
              <br />
              Nothing here depends on you staying.
            </p>
          </div>

          <div className="w-full max-w-[280px] space-y-4">
            <button
              className="w-full py-[15px] px-6 bg-kai-text-primary text-kai-inverse rounded-[12px] font-medium text-[15px]"
              onClick={() => setCurrentScreen("chat")}
            >
              Return to chat
            </button>

            <button
              className="w-full py-3 text-[14px] text-kai-text-disabled"
              onClick={handleResetConversation}
            >
              Reset conversation
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentScreen === "menu") {
    return (
      <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
        <div className="max-w-[390px] w-full flex flex-col items-center text-center">
          <motion.div
            className="mb-10"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight tracking-tight mb-3">
              Take your time
            </h1>
            <p className="text-[15px] text-kai-text-secondary leading-[1.65] max-w-[280px] mx-auto">
              Everything's still here when you return.
            </p>
          </motion.div>

          <motion.div
            className="w-full max-w-[320px] space-y-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.button
              className="w-full py-5 px-6 bg-kai-surface border border-kai-divider rounded-[14px] text-center hover:bg-kai-surface-secondary transition-colors shadow-sm"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCurrentScreen("chat")}
            >
              <span className="text-[16px] font-medium text-kai-text-primary">
                Return to chat
              </span>
            </motion.button>

            <motion.button
              className="w-full py-5 px-6 bg-kai-surface border border-kai-divider rounded-[14px] text-center hover:bg-kai-surface-secondary transition-colors shadow-sm"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCurrentScreen("learn")}
            >
              <span className="text-[16px] font-medium text-kai-text-primary">
                Learning & Support
              </span>
            </motion.button>

            <motion.button
              className="w-full py-5 px-6 bg-kai-surface border border-kai-divider rounded-[14px] text-center hover:bg-kai-surface-secondary transition-colors shadow-sm"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCurrentScreen("settings")}
            >
              <span className="text-[16px] font-medium text-kai-text-primary">My Control</span>
            </motion.button>

            <motion.button
              className="w-full py-5 px-6 bg-kai-surface border border-kai-divider rounded-[14px] text-center hover:bg-kai-surface-secondary transition-colors shadow-sm"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCurrentScreen("trust")}
            >
              <span className="text-[16px] font-medium text-kai-text-primary">Trust & Privacy</span>
            </motion.button>

            <motion.button
              className="w-full py-5 px-6 bg-kai-surface border border-kai-divider rounded-[14px] text-center hover:bg-kai-surface-secondary transition-colors shadow-sm"
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCurrentScreen("landing")}
            >
              <span className="text-[16px] font-medium text-kai-text-secondary">Leave KAI</span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (currentScreen === "learn") {
    return (
      <div className="min-h-screen bg-kai-bg flex flex-col">
        <div className="max-w-[390px] w-full mx-auto flex flex-col h-screen">
          <Learn onBack={() => setCurrentScreen("menu")} />
        </div>
      </div>
    );
  }

  if (currentScreen === "settings") {
    return (
      <div className="min-h-screen bg-kai-bg flex flex-col">
        <div className="max-w-[390px] w-full mx-auto flex flex-col h-screen">
          <Settings
            onExit={() => setCurrentScreen("menu")}
            signedIn={!!authUserId}
            onRequestSignInToSync={() => {
              setEmailAuthOrigin("settings");
              setCurrentScreen("email-auth");
            }}
            onClearSession={handleClearSession}
            onDeleteAllData={() => {
              // Clear both chat/settings + consented memories.
              void clearAllMemories();
              handleDeleteAllData();
            }}
            onClearHistory={handleClearHistory}
            onExportData={handleExportData}
            memoryEnabled={memoryEnabled}
            onMemoryEnabledChange={setMemoryEnabled}
            autoDeleteDays={autoDeleteDays}
            onAutoDeleteDaysChange={setAutoDeleteDays}
            kaiMode={kaiMode}
            onKaiModeChange={(next) => {
              setKaiMode(next);
              // If user selects a future mode, keep experience cosmetic for now.
            }}
            appLockEnabled={appLockEnabled}
            onAppLockEnabledChange={(next) => {
              setAppLockEnabled(next);
              if (!next) {
                try {
                  localStorage.removeItem(SETTINGS_KEY_LOCK_PIN);
                } catch {
                  // ignore
                }
                setHasAppLockPin(false);
                setIsUnlocked(true);
              }
            }}
            hasAppLockPin={hasAppLockPin}
            onSetAppLockPin={(pin) => {
              try {
                localStorage.setItem(SETTINGS_KEY_LOCK_PIN, pin);
              } catch {
                // ignore
              }
              setHasAppLockPin(true);
            }}
            memories={memories}
            memoriesLoading={memoriesLoading}
            memoriesStorageMode={memoriesStorageMode}
            onCreateMemory={createMemory}
            onUpdateMemory={updateMemory}
            onDeleteMemory={deleteMemory}
          />
        </div>
      </div>
    );
  }

  if (currentScreen === "trust") {
    return (
      <div className="min-h-screen bg-kai-bg flex flex-col">
        <div className="max-w-[390px] w-full mx-auto flex flex-col h-screen">
          <TrustPrivacy
            onBack={() => setCurrentScreen("menu")}
            isGuest={isGuest}
            isSignedIn={!!authUserId}
            onClearHistory={handleClearHistory}
            onExportData={handleExportData}
            onDeleteAllData={handleDeleteAllData}
          />
        </div>
      </div>
    );
  }

  // Chat screen (home screen)
  return (
    <div className="min-h-screen bg-kai-bg flex flex-col">
      <div className="max-w-[390px] w-full mx-auto flex flex-col h-screen">
        <div className="flex items-center justify-between px-6 py-4 border-b border-kai-divider bg-kai-surface">
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <span className="text-[15px] text-kai-text-primary font-medium">KAI</span>

            <button
              type="button"
              onClick={() => setCurrentScreen("settings")}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-kai-surface-secondary border border-kai-divider hover:bg-kai-surface-tertiary transition-colors"
              aria-label="Change mode"
              title="Change mode"
            >
              <span className="text-[12px] text-kai-text-tertiary">Mode</span>
              <span className="text-[12.5px] text-kai-text-primary font-medium">{modeLabel}</span>
            </button>

            {isGuest ? (
              <span className="ml-1 text-[12px] px-2 py-1 rounded-full bg-kai-accent-bg border border-kai-accent-border text-kai-text-secondary">
                Guest
              </span>
            ) : null}

            {kaiMode === "companion" || kaiMode === "desire" ? (
              <a
                href={kaiMode === "desire" ? DESIRE_CUSTOM_GPT_URL : COMPANION_CUSTOM_GPT_URL}
                target="_blank"
                rel="noreferrer"
                className="ml-2 inline-flex items-center gap-1.5 text-[12px] text-kai-text-secondary hover:text-kai-text-primary transition-colors"
                aria-label={`Open ${kaiMode === "desire" ? "Desire" : "Companion"} Custom GPT`}
                title={`Open ${kaiMode === "desire" ? "Desire" : "Companion"} Custom GPT`}
              >
                <ExternalLink size={14} />
                Custom GPT
              </a>
            ) : null}
          </div>
          <div className="flex-1 flex justify-end">
            <motion.button
              className="p-2 text-kai-text-secondary hover:text-kai-text-primary transition-colors rounded-md hover:bg-kai-surface-secondary"
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentScreen("menu")}
            >
              <Menu size={20} />
            </motion.button>
          </div>
        </div>

        <div
          ref={chatScrollRef}
          onScroll={handleChatScroll}
          className="flex-1 overflow-y-auto px-6 py-8 space-y-5"
        >
          {messages.map((message, index) => {
            const isKai = message.sender === "kai";
            const isUser = message.sender === "user";
            const isError = message.kind === "error";
            const isMemoryPrompt = message.kind === "memory_prompt";
            const isLatestKai = isKai && lastKaiMessageId === message.id;

            return (
              <motion.div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <div className="max-w-[78%]">
                  <div
                    className={`px-5 py-4 rounded-[18px] ${
                      isKai
                        ? "bg-kai-surface border border-kai-divider text-kai-text-primary shadow-xs"
                        : "bg-gradient-to-br from-kai-accent-bg to-kai-accent-bg-2 border border-kai-accent-border text-kai-text-primary shadow-xs"
                    }`}
                  >
                    <p className="text-[15px] leading-[1.65] whitespace-pre-line">{message.text}</p>

                    {isMemoryPrompt && message.memoryCandidate ? (
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const c = message.memoryCandidate;
                            try {
                              await createMemory({
                                type: c.type,
                                label: c.label,
                                value: c.value,
                                description: c.description,
                                editable: c.editable,
                              });
                              // Remove the prompt message after saving
                              setMessages((prev) => prev.filter((m) => m.id !== message.id));
                              void refreshMemories();
                            } catch {
                              // If saving fails, keep prompt so user can retry.
                            }
                          }}
                          className="px-3 py-2 rounded-[12px] text-[13px] font-medium bg-kai-text-primary text-kai-inverse"
                        >
                          Remember this
                        </button>
                        <button
                          type="button"
                          onClick={() => setMessages((prev) => prev.filter((m) => m.id !== message.id))}
                          className="px-3 py-2 rounded-[12px] text-[13px] font-medium bg-kai-surface-secondary border border-kai-divider text-kai-text-primary"
                        >
                          Not now
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {isKai && !isMemoryPrompt ? (
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy(message.text)}
                        className="inline-flex items-center gap-1.5 text-[12px] text-kai-text-tertiary hover:text-kai-text-secondary transition-colors"
                        aria-label="Copy message"
                        title="Copy"
                      >
                        <Copy size={14} />
                        Copy
                      </button>

                      {isError ? (
                        <button
                          type="button"
                          onClick={() => void handleRetryFromError(message.id)}
                          className="inline-flex items-center gap-1.5 text-[12px] text-kai-accent-primary hover:opacity-90 transition-opacity"
                          aria-label="Retry"
                          title="Retry"
                        >
                          <RefreshCcw size={14} />
                          Retry
                        </button>
                      ) : isLatestKai ? (
                        <button
                          type="button"
                          onClick={() => void handleRegenerateFrom(message.id)}
                          className="inline-flex items-center gap-1.5 text-[12px] text-kai-text-tertiary hover:text-kai-text-secondary transition-colors"
                          aria-label="Regenerate"
                          title="Regenerate"
                        >
                          <RefreshCcw size={14} />
                          Regenerate
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </motion.div>
            );
          })}

          {isThinking ? (
            <div className="flex justify-start animate-fade-in">
              <div className="max-w-[75%] px-5 py-4 rounded-[18px] bg-kai-surface border border-kai-divider text-kai-text-primary shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="inline-flex gap-1" aria-label="KAI is typing">
                    <span className="w-1.5 h-1.5 rounded-full bg-kai-text-tertiary animate-[pulse_1.2s_ease-in-out_infinite]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-kai-text-tertiary animate-[pulse_1.2s_ease-in-out_0.2s_infinite]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-kai-text-tertiary animate-[pulse_1.2s_ease-in-out_0.4s_infinite]" />
                  </span>
                  <span className="text-[13px] text-kai-text-tertiary">thinking…</span>
                </div>
              </div>
            </div>
          ) : null}

          <div ref={chatEndRef} />
        </div>

        <div className="px-6 py-4 border-t border-kai-divider bg-kai-surface">
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder={
                isThinking
                  ? "KAI is thinking…"
                  : `Message KAI (${modeLabel}${isGuest ? ", Guest" : ""})…`
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isThinking) {
                  void handleSendUserMessage(inputValue);
                }
              }}
              disabled={isThinking}
              className="flex-1 px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[15px] text-kai-text-primary placeholder:text-kai-text-tertiary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <motion.button
              onClick={() => void handleSendUserMessage(inputValue)}
              className="p-3.5 rounded-[14px] bg-gradient-to-r from-kai-accent-primary to-kai-accent-secondary text-kai-inverse disabled:opacity-30 disabled:cursor-not-allowed shadow-sm"
              disabled={!inputValue.trim() || isThinking}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: inputValue.trim() && !isThinking ? 1.05 : 1 }}
              transition={{ duration: 0.15 }}
            >
              <Send size={18} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
