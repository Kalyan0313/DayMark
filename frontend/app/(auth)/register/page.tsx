"use client";

import * as React from "react";
import NextLink from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, UserRound } from "lucide-react";
import { z } from "zod";
import { AuthFieldWrap, AuthStudioInput, type AuthFocusKey } from "@/components/auth/AuthStudioInput";
import { AuthStudioShell } from "@/components/auth/AuthStudioShell";
import { LogoWordmark } from "@/components/LogoWordmark";
import { useAuth } from "@/contexts/auth-context";
import { safePostAuthRedirect } from "@/lib/auth-redirect";
import { PRODUCT_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function RegisterPage() {
  const { register } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [focusedInput, setFocusedInput] = React.useState<AuthFocusKey>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    const trimmedName = name.trim();
    try {
      setPending(true);
      const from =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("from")
          : null;
      await register(
        parsed.data.email,
        parsed.data.password,
        trimmedName ? trimmedName : undefined,
        safePostAuthRedirect(from)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthStudioShell>
      <div className="mb-5 space-y-3 text-center">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="flex justify-center"
        >
          <LogoWordmark size="xl" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-b from-white to-white/80 bg-clip-text text-xl font-bold text-transparent"
        >
          Create account
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="text-xs text-white/60">
          Join {PRODUCT_NAME} — goals, tasks, and daily reviews in one place
        </motion.p>
      </div>

      {error ? (
        <div className="mb-4 rounded-lg border border-red-500/35 bg-red-950/50 px-3 py-2 text-left text-xs text-red-100">{error}</div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
        <div className="space-y-3">
          <AuthFieldWrap focusKey="name" focusedInput={focusedInput} icon={UserRound}>
            <AuthStudioInput
              name="name"
              autoComplete="name"
              placeholder="Name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={() => setFocusedInput("name")}
              onBlur={() => setFocusedInput(null)}
            />
          </AuthFieldWrap>

          <AuthFieldWrap focusKey="email" focusedInput={focusedInput} icon={Mail}>
            <AuthStudioInput
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocusedInput("email")}
              onBlur={() => setFocusedInput(null)}
              required
            />
          </AuthFieldWrap>

          <AuthFieldWrap
            focusKey="password"
            focusedInput={focusedInput}
            icon={Lock}
            rightSlot={
              <button
                type="button"
                className="absolute right-3 z-10 text-white/40 transition-colors hover:text-white"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye className="h-4 w-4" strokeWidth={2} /> : <EyeOff className="h-4 w-4" strokeWidth={2} />}
              </button>
            }
          >
            <AuthStudioInput
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              placeholder="Password (8+ characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedInput("password")}
              onBlur={() => setFocusedInput(null)}
              className="pr-10"
              required
            />
          </AuthFieldWrap>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={pending}
          className="group/btn relative mt-2 w-full"
        >
          <div className="absolute inset-0 rounded-lg bg-white/10 opacity-0 blur-lg transition-opacity duration-300 group-hover/btn:opacity-70" />
          <div className="relative flex h-10 items-center justify-center overflow-hidden rounded-lg bg-white font-medium text-black transition-all duration-300">
            <motion.div
              className="absolute inset-0 -z-10 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
              animate={pending ? { x: ["-100%", "100%"] } : { x: "-100%" }}
              transition={{ duration: 1.5, ease: "easeInOut", repeat: pending ? Infinity : 0, repeatDelay: 0.5 }}
            />
            <AnimatePresence mode="wait">
              {pending ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center"
                >
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/70 border-t-transparent" />
                </motion.div>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1 text-sm font-medium"
                >
                  Create account
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.button>

        <motion.p
          className="mt-4 text-center text-xs text-white/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          Already have an account?{" "}
          <NextLink href="/login" className="font-medium text-white underline-offset-4 transition-colors hover:text-white/80">
            Sign in
          </NextLink>
        </motion.p>
        <p className="text-center">
          <NextLink
            href="/"
            className={cn("inline-flex items-center gap-1 text-xs text-white/50 transition-colors hover:text-white/80")}
          >
            <KeyRound className="h-3.5 w-3.5" strokeWidth={2} />
            Back to home
          </NextLink>
        </p>
      </form>
    </AuthStudioShell>
  );
}
