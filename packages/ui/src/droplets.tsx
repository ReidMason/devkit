import { useId, type ComponentProps } from "react";
import { cn } from "./cn";

export type DropletsProps = ComponentProps<"svg"> & { blur: number };

// Where the blurred edge is cut. A steeper cut than this looks jagged on 1x screens, a gentler one looks soft.
const edge = 0.43;
const steepness = (blur: number) => Math.min(12, 5 * blur);

export function Droplets({ blur, className, children, ...props }: DropletsProps) {
  const id = useId();
  const slope = steepness(blur);
  return (
    <svg aria-hidden focusable="false" fill="currentColor" className={cn("block size-full overflow-visible", className)} {...props}>
      <filter id={id} filterUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={blur} />
        <feColorMatrix values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${slope} ${0.5 - edge * slope}`} />
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
}
