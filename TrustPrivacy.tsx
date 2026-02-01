import { motion } from "motion/react";

export function TrustPrivacy({
  onBack,
  isGuest,
  isSignedIn,
  onClearHistory,
  onExportData,
  onDeleteAllData,
}: {
  onBack: () => void;
  isGuest: boolean;
  isSignedIn: boolean;
  onClearHistory: () => void;
  onExportData: () => void;
  onDeleteAllData: () => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto bg-kai-bg">
      <div className="px-6 py-4 border-b border-kai-divider bg-kai-surface flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-[14px] text-kai-text-secondary hover:text-kai-text-primary transition-colors"
        >
          ← Back
        </button>
        <div className="text-[14px] text-kai-text-tertiary">Trust & Privacy</div>
        <div className="w-[52px]" />
      </div>

      <div className="px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight mb-2">
            Your data, your control.
          </h1>
          <p className="text-[15px] text-kai-text-secondary leading-[1.7]">
            Right now, this app stores your conversation on this device (when Memory is on). You can export or
            delete everything anytime.
          </p>
        </motion.div>

        <div className="space-y-4">
          <div className="bg-kai-surface border border-kai-divider rounded-[18px] p-5 shadow-xs">
            <div className="text-[15px] font-medium text-kai-text-primary mb-2">What’s saved</div>
            <div className="space-y-2">
              <p className="text-[14px] text-kai-text-secondary leading-[1.65]">
                • Messages (if Memory is on)
                <br />• Your settings (mode, auto-delete, lock)
              </p>
              <p className="text-[13px] text-kai-text-tertiary leading-[1.6]">
                Status: {isSignedIn ? "Signed in" : isGuest ? "Guest mode" : "Not signed in"}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-kai-accent-bg to-kai-accent-bg-2 rounded-[18px] p-5 border border-kai-accent-border">
            <p className="text-[13px] text-kai-text-primary leading-[1.7]">
              <strong className="text-kai-accent-primary">Guest mode</strong> keeps everything local to this
              device. If you clear site data or switch devices, it won’t carry over.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={onClearHistory}
              className="w-full py-[16px] px-6 bg-kai-surface border border-kai-divider rounded-[16px] text-center hover:bg-kai-surface-secondary transition-colors shadow-xs"
            >
              <span className="text-[15px] font-medium text-kai-text-primary">Clear chat history</span>
            </button>

            <button
              onClick={onExportData}
              className="w-full py-[16px] px-6 bg-kai-surface border border-kai-divider rounded-[16px] text-center hover:bg-kai-surface-secondary transition-colors shadow-xs"
            >
              <span className="text-[15px] font-medium text-kai-text-primary">Export my data</span>
            </button>

            <button
              onClick={onDeleteAllData}
              className="w-full py-[16px] px-6 bg-kai-surface border border-kai-divider rounded-[16px] text-center hover:bg-kai-surface-secondary transition-colors shadow-xs"
            >
              <span className="text-[15px] font-medium text-kai-accent-primary">Delete everything</span>
            </button>

            <p className="text-[12px] text-kai-text-tertiary leading-[1.6] text-center">
              “Delete everything” removes conversations + settings from this device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
