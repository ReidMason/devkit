import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Slider,
  Toggle,
  changeThemeFrom,
} from "@reidmason/ui";
import { useEffect, useRef, useState } from "react";

const hues = [
  { name: "Plum", hue: 325 },
  { name: "Indigo", hue: 265 },
  { name: "Teal", hue: 190 },
  { name: "Orange", hue: 40 },
  { name: "Rose", hue: 5 },
];

const defaultHue = hues[0].hue;

const documentRoot = () => document.documentElement;
const themeNumber = (name: string) =>
  parseFloat(getComputedStyle(documentRoot()).getPropertyValue(name));

function setVars(vars: Record<string, string | null>) {
  for (const [name, value] of Object.entries(vars)) {
    if (value === null) documentRoot().style.removeProperty(name);
    else documentRoot().style.setProperty(name, value);
  }
}

export function ThemeControls() {
  const darkToggle = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(() =>
    documentRoot().classList.contains("dark"),
  );
  const [hue, setHue] = useState(() => themeNumber("--theme-hue") % 360);
  const [radius, setRadius] = useState(() => themeNumber("--radius"));

  useEffect(() => {
    documentRoot().classList.toggle("dark", dark);
  }, [dark]);

  const chooseHue = (next: number) => {
    setHue(next);
    const current = themeNumber("--theme-hue");
    const shortWayRound = next + 360 * Math.round((current - next) / 360);
    setVars({ "--theme-hue": String(shortWayRound) });
  };

  const reset = () => {
    setVars({ "--theme-hue": null, "--radius": null });
    setHue(defaultHue);
    setRadius(themeNumber("--radius"));
  };

  return (
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        Dark mode
        <Toggle
          ref={darkToggle}
          checked={dark}
          onCheckedChange={() =>
            changeThemeFrom(darkToggle.current, () =>
              setDark((current) => !current),
            )
          }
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
            <span className="text-sm font-medium">Hue</span>
            <div className="flex flex-wrap gap-2">
              {hues.map((option) => (
                <Button
                  key={option.name}
                  size="sm"
                  variant={hue === option.hue ? "secondary" : "ghost"}
                  aria-label={`Hue ${option.name}`}
                  aria-pressed={hue === option.hue}
                  onClick={() => chooseHue(option.hue)}
                >
                  {option.name}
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
              max={1.5}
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
