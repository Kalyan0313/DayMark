import Image from "next/image";
import { cn } from "@/lib/utils";

const LOGO_SRC = "/brand/daymark-logo.png";
const INTRINSIC_W = 559;
const INTRINSIC_H = 446;

const sizeClasses = {
  sm: "h-9 w-auto sm:h-10",
  md: "h-11 w-auto sm:h-12",
  lg: "h-14 w-auto sm:h-16",
  /** Auth screens (login / register) — slightly larger than `lg`. */
  xl: "h-32 w-auto sm:h-36",
  hero: "h-16 w-auto sm:h-24 md:h-[6.5rem]",
} as const;

/**
 * Daymark brand lockup (PNG). Sizes scale height; width follows aspect ratio.
 */
export function LogoWordmark({
  className,
  size = "md",
}: {
  className?: string;
  size?: keyof typeof sizeClasses;
}) {
  return (
    <span
      className={cn("inline-flex select-none items-center", className)}
      aria-label="Daymark"
    >
      <Image
        src={LOGO_SRC}
        alt=""
        width={INTRINSIC_W}
        height={INTRINSIC_H}
        sizes="(max-width: 768px) 180px, 260px"
        className={cn("object-contain object-left", sizeClasses[size])}
        priority={size === "hero"}
      />
    </span>
  );
}
