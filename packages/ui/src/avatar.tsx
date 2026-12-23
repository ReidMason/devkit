import { cva, type VariantProps } from "class-variance-authority";
import { Children, useState, type ComponentProps } from "react";
import { cn } from "./cn";

const tones = [
  "bg-[color-mix(in_oklab,var(--primary)_15%,var(--card))] text-[color-mix(in_oklab,var(--primary)_55%,var(--foreground))]",
  "bg-[color-mix(in_oklab,var(--success)_18%,var(--card))] text-[color-mix(in_oklab,var(--success)_45%,var(--foreground))]",
  "bg-[color-mix(in_oklab,var(--info)_15%,var(--card))] text-[color-mix(in_oklab,var(--info)_55%,var(--foreground))]",
  "bg-[color-mix(in_oklab,var(--warning)_22%,var(--card))] text-[color-mix(in_oklab,var(--warning)_35%,var(--foreground))]",
  "bg-[color-mix(in_oklab,var(--destructive)_14%,var(--card))] text-[color-mix(in_oklab,var(--destructive)_55%,var(--foreground))]",
];

function toneFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return tones[hash % tones.length];
}

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const letters = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return letters.map((word) => Array.from(word)[0]?.toUpperCase()).join("");
}

export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium select-none",
  {
    variants: {
      size: { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg" },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof avatarVariants> & {
    name: string;
    src?: string;
  };

export function Avatar({ name, src, size, className, ...props }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const showImage = Boolean(src) && failedSrc !== src;
  const loaded = Boolean(src) && loadedSrc === src;
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(avatarVariants({ size }), toneFor(name), className)}
      {...props}
    >
      {!loaded && <span aria-hidden>{initialsOf(name)}</span>}
      {showImage && (
        <img
          src={src}
          alt=""
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={cn("absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-reveal-fade motion-safe:ease-flow", loaded ? "opacity-100" : "opacity-0")}
        />
      )}
    </span>
  );
}

export type AvatarGroupProps = ComponentProps<"div"> & VariantProps<typeof avatarVariants> & { max?: number };

export function AvatarGroup({ max = 4, size, className, children, ...props }: AvatarGroupProps) {
  const items = Children.toArray(children);
  const visible = items.slice(0, max);
  const hidden = items.length - visible.length;
  return (
    <div role="group" className={cn("flex items-center -space-x-2 *:ring-2 *:ring-background", className)} {...props}>
      {visible}
      {hidden > 0 && (
        <span
          role="img"
          aria-label={`${hidden} more`}
          className={cn(avatarVariants({ size }), "bg-muted font-mono text-muted-foreground")}
        >
          <span aria-hidden>+{hidden}</span>
        </span>
      )}
    </div>
  );
}
