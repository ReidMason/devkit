import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";

const shimmer =
  "relative overflow-hidden bg-muted before:absolute before:inset-0 before:bg-[linear-gradient(90deg,transparent,color-mix(in_oklab,var(--foreground)_7%,transparent),transparent)] before:content-[''] before:opacity-0 motion-safe:before:opacity-100 motion-safe:before:animate-[skeleton-shimmer_var(--transition-duration-shimmer)_ease-in-out_infinite]";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden data-skeleton className={cn("h-4 w-full rounded-md", shimmer, className)} {...props} />;
}

export type SkeletonTextProps = ComponentProps<"div"> & { lines?: number };

export function SkeletonText({ lines = 3, className, ...props }: SkeletonTextProps) {
  return (
    <div aria-hidden className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn("h-3.5", lines > 1 && index === lines - 1 && "w-3/5")} />
      ))}
    </div>
  );
}

const avatarVariants = cva("shrink-0 rounded-full", {
  variants: { size: { sm: "size-8", md: "size-10", lg: "size-14" } },
  defaultVariants: { size: "md" },
});

export type SkeletonAvatarProps = ComponentProps<"div"> & VariantProps<typeof avatarVariants>;

export function SkeletonAvatar({ size, className, ...props }: SkeletonAvatarProps) {
  return <Skeleton className={cn(avatarVariants({ size }), className)} {...props} />;
}
