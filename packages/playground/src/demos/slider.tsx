import { Button, Slider } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Slider";

const percent = (v: number) => `${v}%`;

function SingleDemo() {
  const [value, setValue] = useState([40]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 pt-8">
      <div className="flex justify-between text-sm">
        <span className="font-medium">Brightness</span>
        <span className="tabular-nums text-muted-foreground">{value[0]}%</span>
      </div>
      <Slider aria-label="Brightness" value={value} onValueChange={setValue} showValue formatValue={percent} />
    </div>
  );
}

function ColorsDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Slider aria-label="Primary" defaultValue={[60]} />
      <Slider aria-label="Secondary" color="secondary" defaultValue={[45]} />
      <Slider aria-label="Tertiary" color="tertiary" defaultValue={[30]} />
      <Slider aria-label="Destructive" color="destructive" defaultValue={[80]} />
    </div>
  );
}

function RangeDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 pt-8">
      <Slider
        defaultValue={[200, 800]}
        min={0}
        max={1000}
        step={50}
        showValue
        formatValue={(v) => `$${v}`}
        thumbLabels={["Minimum price", "Maximum price"]}
      />
    </div>
  );
}

function TicksDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 pt-8">
      <Slider aria-label="Quality" defaultValue={[3]} min={1} max={5} ticks showValue />
      <Slider aria-label="Opacity" defaultValue={[50]} ticks={[0, 25, 50, 75, 100]} step={5} showValue formatValue={percent} />
    </div>
  );
}

function StatesDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Slider aria-label="Disabled" defaultValue={[50]} disabled />
      <Slider aria-label="Disabled range" defaultValue={[20, 70]} disabled />
    </div>
  );
}

function FormDemo() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Slider aria-label="Volume" name="volume" defaultValue={[30]} />
      <div className="flex items-center gap-3">
        <Button type="submit">Submit</Button>
        <span className="font-mono text-xs text-muted-foreground">submitted: {submitted || "nothing"}</span>
      </div>
    </form>
  );
}

export default function SliderDemoPage() {
  return (
    <>
      <Themed title="Slider: single with value bubble"><SingleDemo /></Themed>
      <Themed title="Slider: colors"><ColorsDemo /></Themed>
      <Themed title="Slider: range"><RangeDemo /></Themed>
      <Themed title="Slider: ticks"><TicksDemo /></Themed>
      <Themed title="Slider: disabled"><StatesDemo /></Themed>
      <Themed title="Slider: native form"><FormDemo /></Themed>
    </>
  );
}
