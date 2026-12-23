import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const isTokenName = (value: string) => /^[a-z][a-z-]*$/.test(value);

const twMerge = extendTailwindMerge<"scroll-fade-x">({
  extend: {
    theme: { ease: ["flow", "theme-change", "droplet-lead", "droplet-trail"], shadow: ["lift", "overlay", "thumb"] },
    classGroups: {
      duration: [{ duration: [isTokenName] }],
      delay: [{ delay: [isTokenName] }],
      "scroll-fade-x": ["scroll-fade-x"],
    },
    conflictingClassGroups: {
      "scroll-fade-x": ["overflow-x"],
      overflow: ["scroll-fade-x"],
      "overflow-x": ["scroll-fade-x"],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
