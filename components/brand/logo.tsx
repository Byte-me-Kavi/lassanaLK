import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Kandyan Arts mark: a "K" crowned with a cobra hood (naga) and a Kandyan scroll.
 * Transparent PNG, so it sits on white or dark green alike.
 */
export function LogoMark({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <span className={cn("relative inline-block h-9 w-9 shrink-0", className)}>
      <Image
        src="/logo/kandyan-arts-k.png"
        alt=""
        fill
        sizes="96px"
        priority={priority}
        className="object-contain"
      />
    </span>
  );
}

/** Mark + wordmark. `tone="light"` for dark backgrounds. */
export function Logo({
  className,
  markClassName,
  tone = "dark",
  suffix,
  priority,
}: {
  className?: string;
  markClassName?: string;
  tone?: "dark" | "light";
  suffix?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2",
        tone === "light" ? "text-white" : "text-brand-ink",
        className
      )}
    >
      <LogoMark className={markClassName} priority={priority} />
      <span className="font-heading text-[1.2em] font-semibold leading-none tracking-[-0.02em]">
        Kandyan{" "}
        <span className={tone === "light" ? "text-brand-accent-light" : "text-brand-accent-deep"}>Arts</span>
        {suffix && <span className="ml-1.5 font-normal opacity-60">{suffix}</span>}
      </span>
    </span>
  );
}
