import type { ComponentProps } from "react";

function Svg(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

export const InfoIcon = (props: ComponentProps<"svg">) => (
  <Svg {...props}>
    <circle cx="10" cy="10" r="7.5" />
    <path d="M10 9v4.5M10 6.25v.01" />
  </Svg>
);

export const SuccessIcon = (props: ComponentProps<"svg">) => (
  <Svg {...props}>
    <circle cx="10" cy="10" r="7.5" />
    <path d="m6.75 10.25 2.25 2.25 4.25-4.5" />
  </Svg>
);

export const WarningIcon = (props: ComponentProps<"svg">) => (
  <Svg {...props}>
    <path d="M10 2.75 18 16.5H2L10 2.75Z" />
    <path d="M10 8.25v3.5M10 14v.01" />
  </Svg>
);

export const DestructiveIcon = (props: ComponentProps<"svg">) => (
  <Svg {...props}>
    <path d="M6.5 2.75h7l3.75 3.75v7L13.5 17.25h-7L2.75 13.5v-7L6.5 2.75Z" />
    <path d="M10 6.5v4.25M10 13.25v.01" />
  </Svg>
);

export const CloseIcon = (props: ComponentProps<"svg">) => (
  <Svg {...props}>
    <path d="m5.5 5.5 9 9M14.5 5.5l-9 9" />
  </Svg>
);
