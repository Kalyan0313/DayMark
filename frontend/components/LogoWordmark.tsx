import { cn } from "@/lib/utils";

const sizes = {
  sm: "text-sm font-semibold tracking-tight",
  md: "text-base font-semibold tracking-tight",
  lg: "text-xl font-bold tracking-tight sm:text-2xl",
  hero: "text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl",
} as const;

/**
 * Text-only logo: “Day” + gradient “mark” — matches indigo/teal theme.
 */
export function LogoWordmark({
  className,
  size = "md",
}: {
  className?: string;
  size?: keyof typeof sizes;
}) {
  return (
    <span className={cn("inline-flex select-none items-baseline", sizes[size], className)} aria-label="Daymark">
      <span className="text-zinc-100">Day</span>
      <span className="bg-gradient-to-r from-indigo-300 via-indigo-200 to-teal-300 bg-clip-text text-transparent">
        mark
      </span>
    </span>
  );
}
