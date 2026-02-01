import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/cloudClient";

export type KaiMemoryType = "preference" | "boundary" | "context" | "fact" | "goal";

export type KaiMemory = {
  id: string;
  user_id?: string;
  type: KaiMemoryType;
  label: string;
  value: string;
  description?: string | null;
  editable: boolean;
  created_at?: string;
  updated_at?: string;
};

const LOCAL_KEY = "kai_memories_local_v1";

function safeParseLocal(): KaiMemory[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => m && typeof m === "object")
      .map((m: any) => ({
        id: String(m.id ?? crypto.randomUUID()),
        type: (m.type ?? "fact") as KaiMemoryType,
        label: String(m.label ?? ""),
        value: String(m.value ?? ""),
        description: m.description ?? null,
        editable: m.editable !== false,
      }))
      .filter((m) => m.label && m.value);
  } catch {
    return [];
  }
}

function writeLocal(list: KaiMemory[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function useKaiMemories({
  userId,
  isGuest,
}: {
  userId: string | null;
  isGuest: boolean;
}) {
  const storageMode = useMemo<"cloud" | "local" | "off">(() => {
    if (userId) return "cloud";
    if (isGuest) return "local";
    return "off";
  }, [userId, isGuest]);

  const [memories, setMemories] = useState<KaiMemory[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (storageMode === "off") {
      setMemories([]);
      return;
    }

    if (storageMode === "local") {
      setMemories(safeParseLocal());
      return;
    }

    // cloud
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("kai_memories")
        .select("id,type,label,value,description,editable,created_at,updated_at")
        .order("created_at", { ascending: true });

      if (error) throw error;

      setMemories(
        (data ?? []).map((r: any) => ({
          id: r.id,
          user_id: userId,
          type: r.type as KaiMemoryType,
          label: r.label,
          value: r.value,
          description: r.description,
          editable: r.editable,
          created_at: r.created_at,
          updated_at: r.updated_at,
        }))
      );
    } finally {
      setLoading(false);
    }
  }, [storageMode, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createMemory = useCallback(
    async (input: Omit<KaiMemory, "id" | "user_id" | "created_at" | "updated_at">) => {
      if (storageMode === "off") return;

      if (storageMode === "local") {
        const next: KaiMemory = { ...input, id: crypto.randomUUID() };
        setMemories((prev) => {
          const merged = [...prev, next];
          writeLocal(merged);
          return merged;
        });
        return;
      }

      if (!userId) return;
      const { data, error } = await supabase
        .from("kai_memories")
        .insert({
          user_id: userId,
          type: input.type,
          label: input.label,
          value: input.value,
          description: input.description ?? null,
          editable: input.editable,
        })
        .select("id,type,label,value,description,editable,created_at,updated_at")
        .maybeSingle();

      if (error) throw error;
      if (!data) return;

      setMemories((prev) => [
        ...prev,
        {
          id: data.id,
          user_id: userId,
          type: data.type as KaiMemoryType,
          label: data.label,
          value: data.value,
          description: data.description,
          editable: data.editable,
          created_at: data.created_at,
          updated_at: data.updated_at,
        },
      ]);
    },
    [storageMode, userId]
  );

  const updateMemory = useCallback(
    async (id: string, patch: Partial<Pick<KaiMemory, "type" | "label" | "value" | "description" | "editable">>) => {
      if (storageMode === "off") return;

      if (storageMode === "local") {
        setMemories((prev) => {
          const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
          writeLocal(next);
          return next;
        });
        return;
      }

      const { error } = await supabase
        .from("kai_memories")
        .update({
          type: patch.type,
          label: patch.label,
          value: patch.value,
          description: patch.description ?? undefined,
          editable: patch.editable,
        })
        .eq("id", id);

      if (error) throw error;
      setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    },
    [storageMode]
  );

  const deleteMemory = useCallback(
    async (id: string) => {
      if (storageMode === "off") return;

      if (storageMode === "local") {
        setMemories((prev) => {
          const next = prev.filter((m) => m.id !== id);
          writeLocal(next);
          return next;
        });
        return;
      }

      const { error } = await supabase.from("kai_memories").delete().eq("id", id);
      if (error) throw error;
      setMemories((prev) => prev.filter((m) => m.id !== id));
    },
    [storageMode]
  );

  const clearAll = useCallback(async () => {
    if (storageMode === "off") return;
    if (storageMode === "local") {
      writeLocal([]);
      setMemories([]);
      return;
    }

    // cloud: best-effort bulk delete (client-side)
    const ids = memories.map((m) => m.id);
    if (ids.length === 0) return;
    const { error } = await supabase.from("kai_memories").delete().in("id", ids);
    if (error) throw error;
    setMemories([]);
  }, [storageMode, memories]);

  return {
    storageMode,
    memories,
    loading,
    refresh,
    createMemory,
    updateMemory,
    deleteMemory,
    clearAll,
  };
}
