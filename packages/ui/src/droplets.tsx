import { useId, type ComponentProps } from "react";
import { cn } from "./cn";

export type DropletsProps = ComponentProps<"svg"> & { blur: number };

export function Droplets({ blur, className, children, ...props }: DropletsProps) {
  const id = useId();
  return (
    <svg aria-hidden focusable="false" fill="currentColor" className={cn("block size-full overflow-visible", className)} {...props}>
      <filter id={id} filterUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={blur} />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
}
