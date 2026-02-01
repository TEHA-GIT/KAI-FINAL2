import { useState } from "react";
import { motion } from "motion/react";
import { supabase } from "@/lib/cloudClient";
import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email({ message: "Please enter a valid email." })
  .max(255, { message: "Email is too long." });

export function AuthEmailScreen({
  onDone,
  onBack,
}: {
  onDone: () => void;
  onBack: () => void;
}) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSentLink, setHasSentLink] = useState(false);

  const submit = async () => {
    setError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please enter a valid email.");
      return;
    }
    const e = parsed.data;

    setIsSubmitting(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: e,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      if (otpError) throw otpError;

      setHasSentLink(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-kai-bg flex items-center justify-center px-6">
      <div className="max-w-[390px] w-full">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="text-[14px] text-kai-text-secondary hover:text-kai-text-primary transition-colors"
          >
            ← Back
          </button>
          <div className="text-[13px] text-kai-text-tertiary">Email link</div>
        </div>

        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-[28px] font-semibold text-kai-text-primary leading-tight tracking-tight mb-2">
            Continue with email
          </h1>
          <p className="text-[15px] text-kai-text-secondary leading-[1.65]">
            We’ll send you a sign-in link.
          </p>
        </motion.div>

        {hasSentLink ? (
          <div className="rounded-[16px] border border-kai-divider bg-kai-surface px-5 py-6">
            <p className="text-[15px] text-kai-text-primary leading-[1.6] font-medium">Check your email</p>
            <p className="mt-2 text-[14px] text-kai-text-secondary leading-[1.6]">
              We sent a sign-in link to <span className="font-medium">{email.trim()}</span>.
            </p>

            <div className="mt-5 space-y-2">
              <motion.button
                onClick={onDone}
                className="w-full py-[14px] px-6 bg-kai-surface-secondary border border-kai-divider text-kai-text-primary rounded-[14px] font-medium text-[15px]"
                whileTap={{ scale: 0.98 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                Back
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              disabled={isSubmitting}
              className="w-full px-4 py-3.5 bg-kai-surface-secondary border border-kai-divider rounded-[14px] text-[15px] text-kai-text-primary placeholder:text-kai-text-tertiary focus:outline-none focus:border-kai-accent-primary focus:bg-kai-surface transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            />

            {error ? <div className="text-[13px] text-kai-accent-primary leading-[1.6]">{error}</div> : null}

            <motion.button
              onClick={() => void submit()}
              disabled={isSubmitting}
              className="w-full py-[16px] px-6 bg-gradient-to-r from-kai-accent-primary to-kai-accent-secondary text-kai-inverse rounded-[14px] font-medium text-[16px] shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
              transition={{ duration: 0.2 }}
            >
              {isSubmitting ? "Sending…" : "Send sign-in link"}
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
