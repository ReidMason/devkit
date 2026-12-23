import type { ComponentProps, ElementType } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./cn";

export const titleType = "text-base leading-6 font-semibold tracking-[-0.015em]";

const headingVariants = cva("font-semibold text-foreground text-balance break-words", {
  variants: {
    size: {
      display: "text-[clamp(2rem,5vw,3rem)] leading-[1.05] tracking-[-0.045em]",
      1: "text-[1.75rem] leading-9 tracking-[-0.035em]",
      2: "text-xl leading-7 tracking-[-0.025em]",
      3: titleType,
      4: "text-sm leading-5",
    },
  },
  defaultVariants: { size: 2 },
});

type HeadingSize = NonNullable<VariantProps<typeof headingVariants>["size"]>;
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const levelSize: Record<HeadingLevel, HeadingSize> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 6: 4 };

export type HeadingProps = Omit<ComponentProps<"h2">, "size"> & {
  /** Document outline level; sets the element and the default size. */
  level?: HeadingLevel;
  /** Visual size, decoupled from `level` so the outline stays correct. */
  size?: HeadingSize;
};

export function Heading({ level = 2, size, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as ElementType;
  return <Tag data-slot="heading" className={cn(headingVariants({ size: size ?? levelSize[level] }), className)} {...props} />;
}

const textVariants = cva("", {
  variants: {
    size: {
      lead: "text-lg leading-7",
      base: "text-base leading-6",
      sm: "text-sm leading-5",
      xs: "text-xs leading-4",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      destructive: "text-destructive",
    },
    measure: {
      none: "",
      prose: "max-w-prose text-pretty",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
    },
  },
  defaultVariants: { size: "sm", tone: "default", measure: "none", weight: "normal" },
});

export type TextProps = Omit<ComponentProps<"p">, "color"> &
  VariantProps<typeof textVariants> & {
    as?: "p" | "span" | "div";
  };

export function Text({ as: Tag = "p", size, tone, measure, weight, className, ...props }: TextProps) {
  return <Tag data-slot="text" className={cn(textVariants({ size, tone, measure, weight }), className)} {...props} />;
}

export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="eyebrow"
      className={cn("text-xs leading-4 font-semibold tracking-wide text-muted-foreground uppercase", className)}
      {...props}
    />
  );
}

export function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      data-slot="inline-code"
      className={cn("rounded-sm bg-foreground/7 px-1.5 py-0.5 font-mono text-[0.875em] text-foreground", className)}
      {...props}
    />
  );
}

export function TextLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      data-slot="text-link"
      className={cn(
        "rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 outline-none motion-safe:transition-colors motion-safe:duration-press motion-safe:ease-flow hover:decoration-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      {...props}
    />
  );
}

const proseClasses = [
  "max-w-prose text-sm leading-6 text-foreground text-pretty",
  "[&>*+*]:mt-4",
  "[&_h1]:text-[1.75rem] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.035em]",
  "[&_h2]:text-xl [&_h2]:leading-7 [&_h2]:font-semibold [&_h2]:tracking-[-0.025em] [&_h2]:mt-8",
  "[&_h3]:text-base [&_h3]:leading-6 [&_h3]:font-semibold [&_h3]:tracking-[-0.015em] [&_h3]:mt-6",
  "[&_h4]:text-sm [&_h4]:leading-5 [&_h4]:font-semibold [&_h4]:mt-6",
  "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/40 [&_a]:underline-offset-4 hover:[&_a]:decoration-primary",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li+li]:mt-1.5 [&_li]:marker:text-muted-foreground",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground",
  "[&_code]:rounded-sm [&_code]:bg-foreground/7 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
  "[&_hr]:border-border",
].join(" ");

/** Applies the type scale to plain HTML children, e.g. rendered markdown. */
export function Prose({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="prose" className={cn(proseClasses, className)} {...props} />;
}
