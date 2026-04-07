"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Matches app theme: grey page base + soft indigo/teal glows (no purple). */
export function AuthStudioShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-transparent">
      {/* Soft wash — same family as --page-gradient (neutral, not purple) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-[#0a0b0d]/80" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-soft-light"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />
      <div className="absolute top-0 left-1/2 h-[55vh] w-[110vh] -translate-x-1/2 rounded-b-[50%] bg-indigo-500/[0.07] blur-[80px]" />
      <motion.div
        className="absolute top-0 left-1/2 h-[50vh] w-[90vh] -translate-x-1/2 rounded-b-full bg-indigo-400/[0.06] blur-[64px]"
        animate={{ opacity: [0.2, 0.38, 0.2], scale: [0.98, 1.02, 0.98] }}
        transition={{ duration: 8, repeat: Infinity, repeatType: "mirror" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/2 h-[70vh] w-[85vh] -translate-x-1/2 rounded-t-full bg-teal-500/[0.06] blur-[70px]"
        animate={{ opacity: [0.25, 0.42, 0.25], scale: [1, 1.06, 1] }}
        transition={{ duration: 6, repeat: Infinity, repeatType: "mirror", delay: 1 }}
      />
      <div className="animate-pulse absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-white/[0.04] opacity-50 blur-[100px]" />
      <div className="animate-pulse absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full bg-indigo-500/[0.06] opacity-60 blur-[100px] [animation-delay:1s]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className={cn("relative z-10 w-full max-w-md px-4", className)}
      >
        <div className="relative flex min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgba(18,20,24,0.78)] p-8 shadow-2xl backdrop-blur-xl sm:min-h-[34rem] sm:p-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(135deg, white 0.5px, transparent 0.5px), linear-gradient(45deg, white 0.5px, transparent 0.5px)",
              backgroundSize: "30px 30px",
            }}
          />
          <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}
