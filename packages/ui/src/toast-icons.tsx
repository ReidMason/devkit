import type { ComponentProps } from "react";
import { cn } from "./cn";

export function SpinnerIcon({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      aria-hidden
      className={cn("motion-safe:animate-spin", className)}
      {...props}
    >
      <circle cx="10" cy="10" r="7.5" className="opacity-25" />
      <path d="M17.5 10a7.5 7.5 0 0 0-7.5-7.5" />
    </svg>
  );
}
