import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const isDurationName = (value: string) => /^[a-z][a-z-]*$/.test(value);

const twMerge = extendTailwindMerge({
  extend: {
    theme: { ease: ["flow", "theme-change", "droplet-lead", "droplet-trail"], shadow: ["lift", "overlay", "thumb"] },
    classGroups: { duration: [{ duration: [isDurationName] }] },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
