import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Eyebrow,
  Heading,
  PageHeader,
  Prose,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "./index";
import { applyStyles } from "./test-styles";

const h1 = { size: 28, line: 36, tracking: -0.035 };
const h2 = { size: 20, line: 28, tracking: -0.025 };
const h3 = { size: 16, line: 24, tracking: -0.015 };
const h4 = { size: 14, line: 20, tracking: 0 };

async function scaleOf(ui: ReactNode) {
  render(ui);
  await applyStyles();
  const style = getComputedStyle(screen.getByText("Title"));
  const size = parseFloat(style.fontSize);
  return {
    weight: style.fontWeight,
    size,
    line: parseFloat(style.lineHeight),
    tracking: Number(((parseFloat(style.letterSpacing) || 0) / size).toFixed(4)),
  };
}

describe("type scale", () => {
  it.each<[string, ReactNode, typeof h1]>([
    ["Heading 1", <Heading key="1" level={1}>Title</Heading>, h1],
    ["Heading 2", <Heading key="2" level={2}>Title</Heading>, h2],
    ["Heading 3", <Heading key="3" level={3}>Title</Heading>, h3],
    ["Heading 4", <Heading key="4" level={4}>Title</Heading>, h4],
    ["PageHeader", <PageHeader key="p" title="Title" />, h1],
    ["Card title", <CardTitle key="c">Title</CardTitle>, h3],
    ["Dialog title", <Dialog key="d" open><DialogContent><DialogTitle>Title</DialogTitle><DialogDescription>d</DialogDescription></DialogContent></Dialog>, h3],
    ["Sheet title", <Sheet key="s" open><SheetContent><SheetTitle>Title</SheetTitle><SheetDescription>d</SheetDescription></SheetContent></Sheet>, h3],
    ["Prose h1", <Prose key="q1"><h1>Title</h1></Prose>, h1],
    ["Prose h2", <Prose key="q2"><h2>Title</h2></Prose>, h2],
    ["Prose h3", <Prose key="q3"><h3>Title</h3></Prose>, h3],
    ["Prose h4", <Prose key="q4"><h4>Title</h4></Prose>, h4],
  ])("%s", async (_name, ui, expected) => {
    expect(await scaleOf(ui)).toEqual({ weight: "600", ...expected });
  });

  it("sizes display text larger than a page title, whatever its level", async () => {
    render(<Heading level={2} size="display">Title</Heading>);
    await applyStyles();
    const heading = screen.getByRole("heading", { level: 2 });
    expect(getComputedStyle(heading).fontWeight).toBe("600");
    expect(parseFloat(getComputedStyle(heading).fontSize)).toBeGreaterThan(h1.size);
  });

  it("sets eyebrows in small spaced capitals", async () => {
    render(<Eyebrow>Title</Eyebrow>);
    await applyStyles();
    const style = getComputedStyle(screen.getByText("Title"));
    expect(style.textTransform).toBe("uppercase");
    expect(style.fontWeight).toBe("600");
    expect(parseFloat(style.letterSpacing)).toBeGreaterThan(0);
  });
});
