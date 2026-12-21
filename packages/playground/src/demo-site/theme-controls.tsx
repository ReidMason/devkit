import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Slider,
  Toggle,
} from "@reidmason/ui";
import { useEffect, useState } from "react";

const accents = [
  { name: "Indigo", hue: 265 },
  { name: "Teal", hue: 190 },
  { name: "Orange", hue: 40 },
  { name: "Rose", hue: 5 },
];

const defaultRadius = 0.5;
const documentRoot = () => document.documentElement;

function setVars(vars: Record<string, string | null>) {
  for (const [name, value] of Object.entries(vars)) {
    if (value === null) documentRoot().style.removeProperty(name);
    else documentRoot().style.setProperty(name, value);
  }
}

export function ThemeControls() {
  const [dark, setDark] = useState(() =>
    documentRoot().classList.contains("dark"),
  );
  const [hue, setHue] = useState<number | null>(null);
  const [radius, setRadius] = useState(defaultRadius);

  useEffect(() => {
    documentRoot().classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    if (hue === null) return;
    // Deliberate retheming demo exception to Token Only: hard-coded oklch accents.
    const accent = dark ? `oklch(0.665 0.18 ${hue})` : `oklch(0.46 0.2 ${hue})`;
    const onAccent = dark ? "oklch(0 0 0)" : "oklch(0.985 0 0)";
    setVars({
      "--primary": accent,
      "--ring": accent,
      "--primary-foreground": onAccent,
    });
  }, [hue, dark]);

  const reset = () => {
    setHue(null);
    setRadius(defaultRadius);
    setVars({
      "--primary": null,
      "--ring": null,
      "--primary-foreground": null,
      "--radius": null,
    });
  };

  return (
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        Dark mode
        <Toggle
          checked={dark}
          onCheckedChange={setDark}
          aria-label="Dark mode"
        />
      </label>
      <Popover>
        <PopoverTrigger asChild>
          <Button size="sm" variant="secondary">
            Tweak theme
          </Button>
        </PopoverTrigger>
        <PopoverContent className="grid w-72 gap-4">
          <div className="grid gap-2">
            <span className="text-sm font-medium">Accent</span>
            <div className="flex flex-wrap gap-2">
              {accents.map((accent) => (
                <Button
                  key={accent.name}
                  size="sm"
                  variant={hue === accent.hue ? "secondary" : "ghost"}
                  aria-label={`Accent ${accent.name}`}
                  onClick={() => setHue(accent.hue)}
                >
                  {accent.name}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid gap-1">
            <span className="text-sm font-medium">Radius</span>
            <Slider
              aria-label="Radius"
              value={[radius]}
              min={0}
              max={1}
              step={0.125}
              formatValue={(v) => `${v}rem`}
              onValueChange={([v]) => {
                setRadius(v);
                setVars({ "--radius": `${v}rem` });
              }}
            />
          </div>
          <Button size="sm" variant="ghost" onClick={reset}>
            Reset tweaks
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
