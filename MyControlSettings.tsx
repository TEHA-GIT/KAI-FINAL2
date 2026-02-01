import { ChevronLeft, ChevronRight, Crown, Lock, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { KaiMemory, KaiMemoryType } from "@/kai/hooks/useKaiMemories";

export type KaiMode = "companion" | "desire" | "embodiment" | "partnership";

export interface MyControlSettingsProps {
  // Existing data actions
  onClearSession?: () => void;
  onDeleteAllData?: () => void;
  onClearHistory?: () => void;
  onExportData?: () => void;

  // Navigation
  onExit?: () => void;

  // App settings (local)
  memoryEnabled: boolean;
  onMemoryEnabledChange: (next: boolean) => void;

  autoDeleteDays: 0 | 15 | 30 | 60;
  onAutoDeleteDaysChange: (next: 0 | 15 | 30 | 60) => void;

  kaiMode: KaiMode;
  onKaiModeChange: (next: KaiMode) => void;

  appLockEnabled: boolean;
  onAppLockEnabledChange: (next: boolean) => void;
  onSetAppLockPin: (pin: string) => void;
  hasAppLockPin: boolean;

  // Consent-based memories
  memories: KaiMemory[];
  memoriesLoading?: boolean;
  memoriesStorageMode: "cloud" | "local" | "off";
  onCreateMemory: (
    input: Omit<KaiMemory, "id" | "user_id" | "created_at" | "updated_at">
  ) => void | Promise<void>;
  onUpdateMemory: (
    id: string,
    patch: Partial<Pick<KaiMemory, "type" | "label" | "value" | "description" | "editable">>
  ) => void | Promise<void>;
  onDeleteMemory: (id: string) => void | Promise<void>;

  // Placeholders
  notificationsEnabled?: boolean;
  onNotificationsEnabledChange?: (next: boolean) => void;

  // Auth / sync prompt
  signedIn?: boolean;
  onRequestSignInToSync?: () => void;
}

type SettingsView =
  | "main"
  | "safety"
  | "kai-mode"
  | "memories"
  | "memory-add"
  | "memory-edit"
  | "account"
  | "behavior"
  | "lock-setup"
  | "lock-change"
  | "clear-history-confirm"
  | "clear-session-confirm"
  | "delete-data-confirm";

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-[17px] font-semibold text-kai-text-primary mb-2">{title}</h2>
      {subtitle ? (
        <p className="text-[14px] text-kai-text-secondary leading-[1.65]">{subtitle}</p>
      ) : null}
    </div>
  );
}

function RowButton({
  label,
  right,
  onClick,
  tone = "normal",
  disabled,
}: {
  label: string;
  right?: React.ReactNode;
  onClick?: () => void;
  tone?: "normal" | "danger";
  disabled?: boolean;
}) {
  const base =
    "w-full bg-kai-surface border border-kai-divider rounded-[16px] px-5 py-4 flex items-center justify-between transition-all duration-200 shadow-xs";
  const interactive =
    disabled ? "opacity-40 pointer-events-none" : "hover:bg-kai-surface-secondary hover:border-kai-accent-primary/30 active:bg-kai-surface-tertiary";
  const text = tone === "danger" ? "text-kai-accent-primary" : "text-kai-text-primary";

  return (
    <button onClick={onClick} className={`${base} ${interactive}`}>
      <span className={`text-[15px] font-medium ${text}`}>{label}</span>
      {right ?? <ChevronRight size={18} className="text-kai-text-tertiary" />}
    </button>
  );
}

function ToggleRow({
  label,
  description,
  value,
  onChange,
  disabled,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={`w-full bg-kai-surface border border-kai-divider rounded-[16px] px-5 py-4 flex items-center justify-between shadow-xs ${
        disabled ? "opacity-40" : ""
      }`}
    >
      <div className="pr-4">
        <div className="text-[15px] text-kai-text-primary font-medium">{label}</div>
        {description ? (
          <div className="text-[13px] text-kai-text-tertiary mt-1 leading-[1.5]">
            {description}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(!value)}
        className={`h-8 w-[54px] rounded-full border transition-colors duration-200 relative ${
          value
            ? "bg-kai-accent-primary border-kai-accent-primary"
            : "bg-kai-surface-secondary border-kai-divider"
        } ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
        aria-pressed={value}
      >
        <span
          className={`absolute left-1 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-kai-surface shadow-sm transition-transform duration-200 ${
            value ? "translate-x-[22px]" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function BackHeader({
  onBack,
  title,
  rightAction,
}: {
  onBack: () => void;
  title: string;
  rightAction?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 px-6 h-12 border-b border-kai-divider bg-kai-bg/80 backdrop-blur-md supports-[backdrop-filter]:bg-kai-bg/70 flex items-center shadow-xs">
      <div className="w-full grid grid-cols-[44px_1fr_44px] items-center">
        <button
          onClick={onBack}
          className="h-10 w-10 -ml-2 grid place-items-center hover:bg-kai-surface-tertiary rounded-full transition-colors"
          aria-label="Back"
        >
          <ChevronLeft size={20} className="text-kai-text-primary" />
        </button>

        <div className="min-w-0 text-center">
          <span className="text-[15px] font-semibold text-kai-text-primary truncate">
            {title}
          </span>
        </div>

        <div className="h-10 w-10 flex items-center justify-end">
          {rightAction ?? null}
        </div>
      </div>
    </header>
  );
}

function PinInput({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className="w-full">
      <label className="block text-[13px] text-kai-text-tertiary mb-2">{label}</label>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[16px] tracking-[0.25em] text-kai-text-primary placeholder:text-kai-text-tertiary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200"
        placeholder="••••"
      />
    </div>
  );
}

export function MyControlSettings({
  onClearSession,
  onDeleteAllData,
  onClearHistory,
  onExportData,
  onExit,
  memoryEnabled,
  onMemoryEnabledChange,
  autoDeleteDays,
  onAutoDeleteDaysChange,
  kaiMode,
  onKaiModeChange,
  appLockEnabled,
  onAppLockEnabledChange,
  onSetAppLockPin,
  hasAppLockPin,
  memories,
  memoriesLoading,
  memoriesStorageMode,
  onCreateMemory,
  onUpdateMemory,
  onDeleteMemory,
  signedIn,
  onRequestSignInToSync,
}: MyControlSettingsProps) {
  const [currentView, setCurrentView] = useState<SettingsView>("main");
  const [pinDraft, setPinDraft] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [memoryDraft, setMemoryDraft] = useState<{
    id?: string;
    type: KaiMemoryType;
    label: string;
    value: string;
    description: string;
    editable: boolean;
  }>({
    type: "fact",
    label: "",
    value: "",
    description: "",
    editable: true,
  });
  const [memoryFormError, setMemoryFormError] = useState<string | null>(null);

  const modeLabel = useMemo(() => {
    if (kaiMode === "companion") return "Companion";
    if (kaiMode === "desire") return "Desire";
    if (kaiMode === "embodiment") return "Embodiment";
    return "Partnership";
  }, [kaiMode]);

  // MVP: only Companion mode is available.
  useEffect(() => {
    if (kaiMode !== "companion") onKaiModeChange("companion");
  }, [kaiMode, onKaiModeChange]);

  if (currentView === "main") {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-10 bg-kai-bg">
        {onExit ? (
          <div className="mb-6">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 text-[14px] text-kai-text-secondary hover:text-kai-text-primary transition-colors"
            >
              <ChevronLeft size={18} className="text-kai-text-secondary" />
              Back
            </button>
          </div>
        ) : null}

        <div className="mb-10">
          <h1 className="text-[36px] font-semibold text-kai-text-primary leading-[1.15] tracking-[-0.01em]">
            My Control
          </h1>
        </div>

        <div className="mb-12">
          <SectionHeader title="1. Safety & Privacy" subtitle="Privacy-first controls for your device." />
          <div className="space-y-2.5">
            <RowButton
              label="App lock"
              onClick={() => setCurrentView("safety")}
              right={
                <span className="flex items-center gap-2">
                  <span className="text-[13px] text-kai-text-tertiary">
                    {appLockEnabled ? "On" : "Off"}
                  </span>
                  <ChevronRight size={18} className="text-kai-text-tertiary" />
                </span>
              }
            />
            <RowButton label="Clear history" onClick={() => setCurrentView("clear-history-confirm")} />
            <RowButton
              label="Memories"
              onClick={() => setCurrentView("memories")}
              right={
                <span className="flex items-center gap-2">
                  <span className="text-[13px] text-kai-text-tertiary">
                    {memoriesLoading ? "Loading…" : `${memories.length}`}
                    {memoriesStorageMode === "local"
                      ? " · Device"
                      : memoriesStorageMode === "cloud"
                        ? " · Account"
                        : ""}
                  </span>
                  <ChevronRight size={18} className="text-kai-text-tertiary" />
                </span>
              }
            />

            {/* 2) Chat History Toggle */}
            <ToggleRow
              label="Chat history"
              description="When off, chat history won’t be saved to this device."
              value={memoryEnabled}
              onChange={onMemoryEnabledChange}
            />

            {/* 3) Auto-delete messages Toggle */}
            <ToggleRow
              label="Auto-delete messages"
              description="Best-effort cleanup based on message timestamps."
              value={autoDeleteDays !== 0}
              onChange={(enabled) => {
                if (enabled) onAutoDeleteDaysChange(15);
                else onAutoDeleteDaysChange(0);
              }}
            />

            {autoDeleteDays !== 0 ? (
              <div className="w-full bg-kai-surface border border-kai-divider rounded-[16px] px-5 py-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[15px] text-kai-text-primary font-medium">Delete after</div>
                    <div className="text-[13px] text-kai-text-tertiary mt-1">Choose a retention window.</div>
                  </div>
                  <select
                    value={String(autoDeleteDays)}
                    onChange={(e) =>
                      onAutoDeleteDaysChange(Number(e.target.value) as 0 | 15 | 30 | 60)
                    }
                    className="h-9 px-3 rounded-[12px] bg-kai-surface-secondary border border-kai-divider text-[14px] text-kai-text-primary focus:outline-none focus:border-kai-accent-primary"
                  >
                    <option value="15">15 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                  </select>
                </div>
              </div>
            ) : null}

            {/* 5) Screenshot blocking */}
            <RowButton
              label="Screenshot blocking"
              disabled
              right={<span className="text-[13px] text-kai-text-tertiary">Not available on web</span>}
            />
          </div>
        </div>

        <div className="mb-12">
          <SectionHeader title="2. Mode" subtitle="How KAI shows up for you." />
          <div className="space-y-2.5">
            <RowButton
              label="KAI Mode Select"
              onClick={() => setCurrentView("kai-mode")}
              right={
                <span className="flex items-center gap-2">
                  <span className="text-[13px] text-kai-text-tertiary">{modeLabel}</span>
                  <ChevronRight size={18} className="text-kai-text-tertiary" />
                </span>
              }
            />
          </div>
        </div>

        <div className="mb-12">
          <SectionHeader title="2. Account & Access" subtitle="Local-only for now." />
          <div className="space-y-2.5">
            {!signedIn ? (
              <RowButton
                label="Sign in to sync"
                onClick={onRequestSignInToSync}
                right={<span className="text-[13px] text-kai-text-tertiary">Email link</span>}
              />
            ) : (
              <RowButton
                label="Sync"
                disabled
                right={<span className="text-[13px] text-kai-text-tertiary">Enabled</span>}
              />
            )}
            <RowButton
              label="Subscription"
              disabled
              right={
                <span className="inline-flex items-center gap-2 text-[13px] text-kai-text-tertiary">
                  <Crown size={14} /> Coming soon
                </span>
              }
            />
            <RowButton label="Export data" onClick={onExportData} right={<ChevronRight size={18} className="text-kai-text-tertiary" />} />
            <RowButton label="Delete data" onClick={() => setCurrentView("delete-data-confirm")} />
            <RowButton label="Log out" onClick={() => setCurrentView("clear-session-confirm")} />
          </div>
        </div>

        <div className="mb-10">
          <SectionHeader title="3. App Behavior" subtitle="Cosmetic controls (more soon)." />
          <div className="space-y-2.5">
            <RowButton label="Notifications" disabled right={<span className="text-[13px] text-kai-text-tertiary">Coming soon</span>} />
            <RowButton label="Font size" disabled right={<span className="text-[13px] text-kai-text-tertiary">Coming soon</span>} />
          </div>
        </div>

        <div className="mt-10">
          <div className="bg-gradient-to-br from-kai-accent-bg to-kai-accent-bg-2 rounded-[16px] p-5 border border-kai-accent-border">
            <p className="text-[13px] text-kai-text-primary leading-[1.7]">
              <strong className="text-kai-accent-primary">Privacy note:</strong> right now, your data is stored locally on this device. You can clear history, export, or delete everything anytime.
            </p>
          </div>

          <button
            onClick={() => setCurrentView("delete-data-confirm")}
            className="mt-4 w-full bg-kai-surface border border-kai-divider rounded-[16px] px-5 py-4 flex items-center justify-between hover:bg-kai-surface-secondary active:bg-kai-surface-tertiary transition-all duration-200 shadow-xs"
          >
            <span className="text-[15px] font-medium text-kai-accent-primary">Delete account</span>
            <ShieldAlert size={18} className="text-kai-accent-primary" />
          </button>
        </div>
      </div>
    );
  }

  if (currentView === "safety") {
    return (
      <div className="flex-1 overflow-y-auto bg-kai-bg">
        <BackHeader onBack={() => setCurrentView("main")} title="Safety & Privacy" />

        <div className="px-6 py-7 space-y-7 animate-fade-in">
          <div className="space-y-2.5">
            <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight">
              Safety & Privacy
            </h1>
            <p className="text-[15px] text-kai-text-secondary leading-[1.7]">
              These controls affect this device only.
            </p>
          </div>

          <div className="space-y-3">
            <ToggleRow
              label="App lock"
              description="Adds a PIN gate when opening the app (best-effort on web)."
              value={appLockEnabled}
              onChange={(next) => {
                if (next && !hasAppLockPin) {
                  onAppLockEnabledChange(true);
                  setPinDraft("");
                  setPinError(null);
                  setCurrentView("lock-setup");
                  return;
                }
                onAppLockEnabledChange(next);
              }}
            />

            {appLockEnabled ? (
              <RowButton
                label={hasAppLockPin ? "Reset PIN" : "Set PIN"}
                onClick={() => {
                  setPinDraft("");
                  setPinError(null);
                  setCurrentView(hasAppLockPin ? "lock-change" : "lock-setup");
                }}
                right={<Lock size={18} className="text-kai-text-tertiary" />}
              />
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (currentView === "lock-setup" || currentView === "lock-change") {
    const isChange = currentView === "lock-change";
    return (
      <div className="flex-1 overflow-y-auto bg-kai-bg">
        <BackHeader onBack={() => setCurrentView("safety")} title={isChange ? "Change PIN" : "Set PIN"} />

        <div className="px-6 py-7 animate-fade-in">
          <h1 className="text-[28px] font-semibold text-kai-text-primary mb-3 leading-tight">
            {isChange ? "Change your PIN" : "Set your PIN"}
          </h1>
          <p className="text-[15px] text-kai-text-secondary mb-8 leading-[1.7]">
            This is a best-effort lock on web. Don’t use a PIN you reuse elsewhere.
          </p>

          <div className="space-y-4">
            <PinInput value={pinDraft} onChange={setPinDraft} label="PIN (4–6 digits)" />
            {pinError ? <p className="text-[13px] text-kai-accent-primary">{pinError}</p> : null}

            <button
              onClick={() => {
                if (pinDraft.length < 4) {
                  setPinError("PIN must be at least 4 digits.");
                  return;
                }
                onSetAppLockPin(pinDraft);
                setPinDraft("");
                setPinError(null);
                setCurrentView("safety");
              }}
              className="w-full py-[15px] px-6 bg-kai-text-primary text-kai-inverse rounded-[12px] font-medium text-[15px]"
            >
              Save PIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === "kai-mode") {
    return (
      <div className="flex-1 overflow-y-auto bg-kai-bg">
        <BackHeader onBack={() => setCurrentView("main")} title="KAI Mode Select" />

        <div className="px-6 py-7 animate-fade-in">
          <h1 className="text-[28px] font-semibold text-kai-text-primary mb-2 leading-tight">
            Mode Selection
          </h1>
          <p className="text-[15px] text-kai-text-secondary mb-6 leading-[1.7]">
            Choose how KAI shows up for you. You can change this anytime.
          </p>

          <div className="-mx-6 px-6 overflow-x-auto flex gap-4 snap-x snap-mandatory pb-3">
            <ModeCard
              title="Companion Mode"
              tag="Default"
              description={
                "A calm, emotionally safe space.\nKAI focuses on grounding, reflection, and gentle connection — without pressure."
              }
              bestFor={["emotional safety", "learning personal limits", "soft companionship", "low-pressure closeness"]}
              presence="Emotional"
              selected={kaiMode === "companion"}
              onSelect={() => onKaiModeChange("companion")}
              enabled
              features={["Learning Paths", "Text chat"]}
              note="No urgency. No expectations. You stay in control."
            />
            <ModeCard
              title="Desire Mode"
              tag="Available"
              description={
                "Explore attraction, confidence, and desire in a self-directed, shame-free way."
              }
              bestFor={["understanding desire", "building confidence", "safe exploration", "feeling desired without risk"]}
              presence="Romantic"
              selected={kaiMode === "desire"}
              onSelect={() => onKaiModeChange("desire")}
              enabled={true}
              features={["Advanced Learning Paths (Pro)", "Voice calls", "Comfort gifts & experiences"]}
              note="Always paced by you."
            />
            <ModeCard
              title="Embodiment Mode"
              tag="Coming soon"
              description={
                "Reconnect with your body, notice internal signals, and build comfort with sensation."
              }
              bestFor={["body awareness", "nervous system safety", "presence and grounding"]}
              presence="Embodied"
              selected={false}
              onSelect={() => {}}
              enabled={false}
              features={[
                "Biofeedback-guided Hardware Integration",
                "Voice Command Control",
                "Spice Toggle (adjust flirtation level)",
                "Cool-Down Mode (regulate intensity)",
                "Breakup / Detachment Support",
              ]}
              note="Always slow. Always consent-based."
            />
            <ModeCard
              title="Partner Mode"
              tag="Coming soon"
              description={
                "Support for real-world relationships.\nKAI shifts into a reflective guide to help you stay grounded while connecting with a partner."
              }
              bestFor={["healthy relationship patterns", "emotional clarity", "mutual respect", "shared growth"]}
              presence="Supportive"
              selected={false}
              onSelect={() => {}}
              enabled={false}
              features={[
                "Body- & Biofeedback-Informed Self-Understanding",
                "Partner Education Scaffolding",
              ]}
              note="KAI supports you — it does not replace people."
            />
          </div>

          <div className="mt-6 bg-kai-surface border border-kai-divider rounded-[16px] p-5 shadow-xs">
            <div className="text-[14px] text-kai-text-secondary leading-[1.7]">
              Current mode: <span className="text-kai-text-primary font-medium">{modeLabel}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === "memories") {
    return (
      <div className="flex-1 overflow-y-auto bg-kai-bg">
        <BackHeader onBack={() => setCurrentView("main")} title="Memories" />

        <div className="px-6 py-7 animate-fade-in">
          <h1 className="text-[28px] font-semibold text-kai-text-primary mb-2 leading-tight">
            What KAI remembers
          </h1>
          <p className="text-[15px] text-kai-text-secondary mb-6 leading-[1.7]">
            Only things you explicitly approved. You can edit or delete anything instantly.
          </p>

          <button
            type="button"
            onClick={() => {
              setMemoryFormError(null);
              setMemoryDraft({ type: "fact", label: "", value: "", description: "", editable: true });
              setCurrentView("memory-add");
            }}
            className="w-full py-[15px] px-6 rounded-[12px] font-medium text-[15px] bg-kai-text-primary text-kai-inverse"
          >
            Add a memory
          </button>

          <div className="mt-6 space-y-3">
            {memoriesLoading ? (
              <div className="text-[14px] text-kai-text-tertiary">Loading…</div>
            ) : memories.length === 0 ? (
              <div className="text-[14px] text-kai-text-tertiary">No memories saved yet.</div>
            ) : (
              memories.map((m) => (
                <div key={m.id} className="bg-kai-surface border border-kai-divider rounded-[16px] p-5 shadow-xs">
                  <div className="text-[13px] text-kai-text-tertiary mb-1">{m.label}</div>
                  <div className="text-[15px] text-kai-text-primary leading-[1.6]">{m.value}</div>
                  {m.description ? (
                    <div className="text-[13px] text-kai-text-secondary mt-2 leading-[1.6]">{m.description}</div>
                  ) : null}

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMemoryFormError(null);
                        setMemoryDraft({
                          id: m.id,
                          type: m.type,
                          label: m.label,
                          value: m.value,
                          description: String(m.description ?? ""),
                          editable: m.editable,
                        });
                        setCurrentView("memory-edit");
                      }}
                      className="px-3 py-2 rounded-[12px] text-[13px] font-medium bg-kai-surface-secondary border border-kai-divider text-kai-text-primary"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteMemory(m.id)}
                      className="px-3 py-2 rounded-[12px] text-[13px] font-medium bg-kai-accent-bg border border-kai-accent-border text-kai-accent-primary"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8 bg-kai-surface border border-kai-divider rounded-[16px] p-5 shadow-xs">
            <div className="text-[13px] text-kai-text-tertiary leading-[1.7]">
              Storage: {memoriesStorageMode === "cloud" ? "Saved to your account" : memoriesStorageMode === "local" ? "Saved on this device" : "Off"}.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === "memory-add" || currentView === "memory-edit") {
    const isEdit = currentView === "memory-edit";

    return (
      <div className="flex-1 overflow-y-auto bg-kai-bg">
        <BackHeader onBack={() => setCurrentView("memories")} title={isEdit ? "Edit memory" : "Add memory"} />

        <div className="px-6 py-7 animate-fade-in space-y-6">
          <div className="space-y-2">
            <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight">
              {isEdit ? "Edit" : "Add"} a memory
            </h1>
            <p className="text-[15px] text-kai-text-secondary leading-[1.7]">
              Keep it factual and user-defined — no inferred traits.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-[13px] text-kai-text-tertiary">Type</label>
            <select
              value={memoryDraft.type}
              onChange={(e) => setMemoryDraft((p) => ({ ...p, type: e.target.value as KaiMemoryType }))}
              className="h-10 w-full px-3 rounded-[12px] bg-kai-surface-secondary border border-kai-divider text-[14px] text-kai-text-primary focus:outline-none focus:border-kai-accent-primary"
            >
              <option value="preference">Preference</option>
              <option value="boundary">Boundary</option>
              <option value="context">Context</option>
              <option value="fact">Fact</option>
              <option value="goal">Goal</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] text-kai-text-tertiary">Label</label>
            <input
              value={memoryDraft.label}
              onChange={(e) => setMemoryDraft((p) => ({ ...p, label: e.target.value }))}
              className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[15px] text-kai-text-primary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200"
              placeholder="e.g., How Kai should address me"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] text-kai-text-tertiary">What KAI remembers</label>
            <textarea
              value={memoryDraft.value}
              onChange={(e) => setMemoryDraft((p) => ({ ...p, value: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[15px] text-kai-text-primary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200"
              placeholder="Keep it simple and specific"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] text-kai-text-tertiary">How it’s used (optional)</label>
            <textarea
              value={memoryDraft.description}
              onChange={(e) => setMemoryDraft((p) => ({ ...p, description: e.target.value }))}
              rows={2}
              className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[15px] text-kai-text-primary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200"
              placeholder="Shown to you for transparency"
            />
          </div>

          {memoryFormError ? <div className="text-[13px] text-kai-accent-primary">{memoryFormError}</div> : null}

          <button
            type="button"
            onClick={async () => {
              setMemoryFormError(null);
              const label = memoryDraft.label.trim();
              const value = memoryDraft.value.trim();
              if (!label || !value) {
                setMemoryFormError("Label and value are required.");
                return;
              }

              try {
                if (isEdit && memoryDraft.id) {
                  await onUpdateMemory(memoryDraft.id, {
                    type: memoryDraft.type,
                    label,
                    value,
                    description: memoryDraft.description.trim() || null,
                    editable: true,
                  });
                } else {
                  await onCreateMemory({
                    type: memoryDraft.type,
                    label,
                    value,
                    description: memoryDraft.description.trim() || null,
                    editable: true,
                  });
                }
                setCurrentView("memories");
              } catch {
                setMemoryFormError("Couldn’t save. Please try again.");
              }
            }}
            className="w-full py-[15px] px-6 rounded-[12px] font-medium text-[15px] bg-kai-text-primary text-kai-inverse"
          >
            Save
          </button>

          {isEdit && memoryDraft.id ? (
            <button
              type="button"
              onClick={async () => {
                await onDeleteMemory(memoryDraft.id!);
                setCurrentView("memories");
              }}
              className="w-full py-[15px] px-6 rounded-[12px] font-medium text-[15px] bg-kai-accent-bg border border-kai-accent-border text-kai-accent-primary"
            >
              Delete memory
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (currentView === "clear-history-confirm") {
    return (
      <Confirm
        title="Clear history?"
        body="This will remove your saved conversation history on this device."
        confirmLabel="Clear history"
        onConfirm={() => {
          onClearHistory?.();
          setCurrentView("main");
        }}
        onCancel={() => setCurrentView("main")}
      />
    );
  }

  if (currentView === "clear-session-confirm") {
    return (
      <Confirm
        title="Log out?"
        body="This clears your current session on this device."
        confirmLabel="Log out"
        onConfirm={() => {
          onClearSession?.();
          setCurrentView("main");
        }}
        onCancel={() => setCurrentView("main")}
      />
    );
  }

  if (currentView === "delete-data-confirm") {
    return (
      <Confirm
        title="Delete all data?"
        body="This will permanently delete all your conversations and settings on this device. This cannot be undone."
        confirmLabel="Delete everything"
        danger
        onConfirm={() => {
          onDeleteAllData?.();
          setCurrentView("main");
        }}
        onCancel={() => setCurrentView("main")}
      />
    );
  }

  if (currentView === "account") {
    return null;
  }

  if (currentView === "behavior") {
    return null;
  }

  return null;
}

function ModeCard({
  title,
  tag,
  description,
  bestFor,
  presence,
  features,
  note,
  selected,
  enabled,
  onSelect,
}: {
  title: string;
  tag: string;
  description: string;
  bestFor?: string[];
  presence?: string;
  features: string[];
  note?: string;
  selected: boolean;
  enabled: boolean;
  onSelect: () => void;
}) {
  return (
    <div
      className={`min-w-[280px] snap-start bg-kai-surface border rounded-[20px] p-5 shadow-xs ${
        selected ? "border-kai-accent-primary" : "border-kai-divider"
      } ${enabled ? "" : "opacity-70"}`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="text-[16px] font-semibold text-kai-text-primary leading-tight">
            {title}
          </div>
          <div className="text-[13px] text-kai-text-tertiary mt-1">{tag}</div>
        </div>
        <button
          type="button"
          disabled={!enabled}
          onClick={onSelect}
          className={`px-3 py-1.5 rounded-[12px] text-[13px] font-medium border transition-colors ${
            selected
              ? "bg-kai-accent-primary text-kai-inverse border-kai-accent-primary"
              : "bg-kai-surface-secondary text-kai-text-primary border-kai-divider"
          } ${enabled ? "" : "cursor-not-allowed opacity-60"}`}
        >
          {selected ? "Selected" : enabled ? "Select" : "Locked"}
        </button>
      </div>

      <p className="text-[14px] text-kai-text-secondary leading-[1.7] mb-4 whitespace-pre-line">
        {description}
      </p>

      {bestFor?.length ? (
        <div className="mb-4">
          <div className="text-[13px] text-kai-text-tertiary mb-2">Best for:</div>
          <div className="space-y-2">
            {bestFor.map((b) => (
              <div
                key={b}
                className="text-[14px] text-kai-text-secondary leading-[1.6] pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-kai-accent-primary"
              >
                {b}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {presence ? (
        <div className="text-[14px] text-kai-text-secondary leading-[1.6] mb-4">
          <span className="text-kai-text-tertiary">KAI presence:</span> {presence}
        </div>
      ) : null}

      <div className="space-y-2">
        {features.map((f) => (
          <div
            key={f}
            className="text-[14px] text-kai-text-secondary leading-[1.6] pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-kai-accent-primary"
          >
            {f}
          </div>
        ))}
      </div>

      {note ? (
        <div className="mt-4 text-[14px] text-kai-text-secondary leading-[1.7]">{note}</div>
      ) : null}
    </div>
  );
}

function Confirm({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  danger,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <div className="flex-1 overflow-y-auto bg-kai-bg flex flex-col items-center justify-center px-6">
      <div className="max-w-[340px] w-full text-center">
        <h2 className="text-[24px] font-semibold text-kai-text-primary mb-4 leading-tight">
          {title}
        </h2>
        <p className="text-[15px] text-kai-text-secondary mb-8 leading-[1.7]">
          {body}
        </p>
        <div className="space-y-3">
          <button
            onClick={onConfirm}
            className={`w-full py-[15px] px-6 rounded-[12px] font-medium text-[15px] ${
              danger
                ? "bg-kai-accent-primary text-kai-inverse"
                : "bg-kai-text-primary text-kai-inverse"
            }`}
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            className="w-full py-3 text-[14px] text-kai-text-disabled"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
