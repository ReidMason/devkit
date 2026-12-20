import { Button, HoldToDelete, Toggle } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Button";

const variants = ["primary", "secondary", "tertiary", "destructive", "outline", "ghost", "link"] as const;
const sizes = ["sm", "md", "lg", "icon"] as const;

function Matrix() {
  return (
    <div className="grid gap-4">
      {variants.map((variant) => (
        <div key={variant} className="grid gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <span className="text-sm text-muted-foreground sm:w-24">{variant}</span>
          <div className="flex flex-wrap items-center gap-3">
            {sizes.map((size) => (
              <Button key={size} variant={variant} size={size} aria-label={size === "icon" ? "Add" : undefined}>
                {size === "icon" ? "+" : size}
              </Button>
            ))}
            <Button variant={variant} disabled>
              disabled
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

const forcedFocus = "ring-2 ring-ring ring-offset-2 ring-offset-background";

const forcedHover: Record<(typeof variants)[number], string> = {
  primary: "!bg-primary/90",
  secondary: "!bg-secondary/80",
  tertiary: "!bg-tertiary/90",
  destructive: "!bg-destructive/90",
  outline: "!bg-accent !text-accent-foreground",
  ghost: "!bg-accent !text-accent-foreground",
  link: "underline",
};

const forcedPressed: Record<(typeof variants)[number], string> = {
  primary: "!bg-primary/80",
  secondary: "!bg-secondary/70",
  tertiary: "!bg-tertiary/80",
  destructive: "!bg-destructive/80",
  outline: "!bg-accent-foreground/15",
  ghost: "!bg-accent-foreground/15",
  link: "underline",
};

function StateMatrix() {
  const states = [
    { name: "hover", className: (v: (typeof variants)[number]) => forcedHover[v] },
    { name: "pressed", className: (v: (typeof variants)[number]) => forcedPressed[v] },
    { name: "focus", className: () => forcedFocus },
  ];
  return (
    <div className="grid gap-4">
      {variants.map((variant) => (
        <div key={variant} className="grid gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <span className="text-sm text-muted-foreground sm:w-24">{variant}</span>
          <div className="flex flex-wrap items-center gap-3">
            {states.map((state) => (
              <Button key={state.name} variant={variant} className={state.className(variant)}>
                {state.name}
              </Button>
            ))}
            <Button variant={variant} loading>
              loading
            </Button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-6">
        <Toggle aria-label="Focused toggle" defaultChecked className={forcedFocus} />
        <HoldToDelete className={forcedFocus} onComplete={() => {}}>
          Hold to delete
        </HoldToDelete>
      </div>
    </div>
  );
}

export default function ButtonDemo() {
  return (
    <>
      <Themed title="Button"><Matrix /></Themed>
      <Themed title="Button: hover, pressed, focus (forced) and loading"><StateMatrix /></Themed>
      <Themed title="Button: custom theme (tokens overridden in app CSS)" className="custom-theme"><Matrix /></Themed>
    </>
  );
}
