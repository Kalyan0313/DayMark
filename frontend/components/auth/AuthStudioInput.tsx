"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function AuthStudioInput({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-lg border border-transparent bg-white/5 px-3 py-2 pl-10 pr-3 text-sm text-white shadow-sm transition-[color,box-shadow,background-color] outline-none",
        "placeholder:text-white/30 selection:bg-indigo-500/35 selection:text-white",
        "focus:border-white/20 focus:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-white/15",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "md:text-sm",
        className
      )}
      {...props}
    />
  );
}

export type AuthFocusKey = "email" | "password" | "name" | null;

export function AuthFieldWrap({
  focusKey,
  focusedInput,
  icon: Icon,
  rightSlot,
  children,
}: {
  focusKey: Exclude<AuthFocusKey, null>;
  focusedInput: AuthFocusKey;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const active = focusedInput === focusKey;

  return (
    <motion.div
      className={cn("relative", active && "z-10")}
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
    >
      <div className="absolute -inset-[0.5px] rounded-lg bg-gradient-to-r from-white/10 via-white/5 to-white/10 opacity-0 transition-all duration-300 group-hover/card:opacity-100" />
      <div className="relative flex items-center overflow-hidden rounded-lg">
        <Icon
          className={cn(
            "pointer-events-none absolute left-3 h-4 w-4 transition-all duration-300",
            active ? "text-white" : "text-white/40"
          )}
          strokeWidth={2}
        />
        {children}
        {rightSlot}
        {active ? (
          <motion.div
            layoutId={`auth-highlight-${focusKey}`}
            className="pointer-events-none absolute inset-0 -z-10 bg-white/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          />
        ) : null}
      </div>
    </motion.div>
  );
}
