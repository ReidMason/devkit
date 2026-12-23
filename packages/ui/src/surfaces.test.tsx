import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { Avatar, AvatarGroup, Card, CardRow, HoldToDelete, InlineCode, List, ListItem, Prose, Slider, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Toggle } from "./index";
import { applyStyles, outline, shadows } from "./test-styles";

async function renderIn(mode: "light" | "dark", ui: ReactNode) {
  render(<div className={mode === "dark" ? "dark" : undefined}>{ui}</div>);
  await applyStyles();
}

describe("Card surface", () => {
  it.each(["default", "muted", "interactive", "danger"] as const)("is a borderless 24px shape when %s", async (variant) => {
    await renderIn("light", <Card variant={variant} data-testid="s" />);
    const card = screen.getByTestId("s");
    expect(getComputedStyle(card).borderTopLeftRadius).toBe("24px");
    expect(getComputedStyle(card).borderBottomRightRadius).toBe("24px");
    expect(outline(card)).toEqual([]);
  });

  it("pads by 24px, or 16px when small", async () => {
    await renderIn("light", <><Card data-testid="md" /><Card size="sm" data-testid="sm" /></>);
    expect(getComputedStyle(screen.getByTestId("md")).paddingTop).toBe("24px");
    expect(getComputedStyle(screen.getByTestId("sm")).paddingTop).toBe("16px");
  });

  it("lifts in light mode only", async () => {
    await renderIn("light", <Card data-testid="light" />);
    await renderIn("dark", <Card data-testid="dark" />);
    expect(shadows(screen.getByTestId("light"))).toHaveLength(2);
    expect(shadows(screen.getByTestId("dark"))).toEqual([]);
  });
});

const fill = (el: Element) => getComputedStyle(el).backgroundColor;

describe("Card states", () => {
  it.each(["light", "dark"] as const)("tells a selected card apart by a 2px ring and a fill in %s mode", async (mode) => {
    await renderIn(
      mode,
      <>
        <Card data-testid="plain" variant="interactive" />
        <Card data-testid="selected" variant="selected" />
        <span data-testid="ink" className="bg-primary" />
      </>,
    );
    const ink = fill(screen.getByTestId("ink"));
    const ringOf = (id: string) => shadows(screen.getByTestId(id)).filter((layer) => layer.includes(ink) && /\b2px/.test(layer));
    expect(ringOf("selected")).toHaveLength(1);
    expect(ringOf("plain")).toEqual([]);
    expect(fill(screen.getByTestId("selected"))).not.toBe(fill(screen.getByTestId("plain")));
  });
});

describe("danger Card", () => {
  it.each(["light", "dark"] as const)("is told apart from a default card by its fill, even with one row, in %s mode", async (mode) => {
    await renderIn(
      mode,
      <>
        <Card data-testid="plain" />
        <Card data-testid="danger" variant="danger">
          <CardRow>
            <HoldToDelete onComplete={() => {}}>Delete</HoldToDelete>
          </CardRow>
        </Card>
      </>,
    );
    const danger = fill(screen.getByTestId("danger"));
    expect(danger).not.toBe(fill(screen.getByTestId("plain")));
    expect(fill(screen.getByRole("button", { name: "Delete" }))).toBe(fill(screen.getByTestId("plain")));
  });
});

describe("Card focus", () => {
  it.each(["interactive", "selected"] as const)("adds a ring outside a focused %s card", async (variant) => {
    await renderIn(
      "light",
      <Card asChild variant={variant}>
        <button type="button">Pick</button>
      </Card>,
    );
    const card = screen.getByRole("button", { name: "Pick" });
    const atRest = shadows(card);
    await userEvent.tab();
    expect(card).toHaveFocus();
    const added = shadows(card).filter((layer) => !atRest.includes(layer));
    expect(added.some((layer) => /\b4px/.test(layer) && !layer.includes("inset"))).toBe(true);
  });
});

const surfaces: [string, number, ReactNode, () => Element][] = [
  ["list", 2, <List key="l" aria-label="Changes"><ListItem>One</ListItem><ListItem>Two</ListItem></List>, () => screen.getByRole("list")],
  [
    "list with a header",
    2,
    <List key="h" header={<span>Head</span>}><ListItem>One</ListItem><ListItem>Two</ListItem></List>,
    () => screen.getByRole("list").parentElement!,
  ],
  [
    "table",
    0,
    <Table key="t" aria-label="Episodes">
      <TableHeader><TableRow><TableHead>Title</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow><TableCell>One</TableCell></TableRow>
        <TableRow><TableCell>Two</TableCell></TableRow>
      </TableBody>
    </Table>,
    () => screen.getByRole("region"),
  ],
];

describe.each(surfaces)("%s surface", (_name, lift, ui, surface) => {
  it("is a borderless 24px shape on the card fill", async () => {
    await renderIn("light", <>{ui}<Card data-testid="card" /></>);
    const el = surface();
    expect(getComputedStyle(el).borderTopLeftRadius).toBe("24px");
    expect(getComputedStyle(el).borderBottomRightRadius).toBe("24px");
    expect(outline(el)).toEqual([]);
    expect(fill(el)).toBe(fill(screen.getByTestId("card")));
  });

  it("never lifts in dark mode", async () => {
    await renderIn("dark", ui);
    expect(shadows(surface())).toEqual([]);
  });

  it(lift ? "lifts in light mode" : "stays flat in light mode", async () => {
    await renderIn("light", ui);
    expect(shadows(surface())).toHaveLength(lift);
  });
});

describe("nested surfaces", () => {
  it.each([["list", 0], ["list with a header", 1]] as const)("keeps a %s flat inside a card", async (_name, index) => {
    const [, , ui, surface] = surfaces[index];
    await renderIn("light", <Card>{ui}</Card>);
    expect(shadows(surface())).toEqual([]);
  });
});

describe("small parts", () => {
  it("have a fill and no outline", async () => {
    await renderIn(
      "light",
      <>
        <Avatar name="Ada Lovelace" />
        <InlineCode>PORT</InlineCode>
        <Prose><p><code>npm run dev</code></p></Prose>
        <Slider aria-label="Volume" defaultValue={[40]} showValue />
      </>,
    );
    for (const el of [screen.getByRole("img", { name: "Ada Lovelace" }), screen.getByText("PORT"), screen.getByText("npm run dev"), screen.getByTestId("slider-bubble")]) {
      expect(outline(el)).toEqual([]);
      expect(fill(el)).not.toBe("rgba(0, 0, 0, 0)");
    }
  });
});

describe("AvatarGroup", () => {
  it("hides the part of an avatar that the next one covers", async () => {
    await renderIn("light", <AvatarGroup>{["Ada", "Linus", "Alan", "Grace"].map((name) => <Avatar key={name} name={name} />)}</AvatarGroup>);
    for (const avatar of screen.getAllByRole("img")) expect(fill(avatar)).not.toMatch(/\/ 0?\.\d|rgba/);
  });
});

describe("control thumbs", () => {
  it.each(["light", "dark"] as const)("cast a dark shadow, never a light halo, in %s mode", async (mode) => {
    await renderIn(
      mode,
      <>
        <Slider aria-label="Volume" defaultValue={[40]} />
        <Toggle aria-label="Alerts" />
      </>,
    );
    for (const thumb of [screen.getByRole("slider"), screen.getByRole("switch").firstElementChild!])
      expect(shadows(thumb).filter((layer) => /\b3px/.test(layer))).toEqual([expect.stringMatching(/^(?:rgba\(0, 0, 0, |oklab\(0 ).*0\.4\d*\)/)]);
  });
});

describe("row hairlines", () => {
  it("divide list rows without closing off the last one", async () => {
    await renderIn("light", surfaces[0][2]);
    const [first, last] = screen.getAllByRole("listitem");
    expect(outline(first)).toEqual(["Bottom"]);
    expect(outline(last)).toEqual([]);
  });

  it("divide table rows without closing off the last one", async () => {
    await renderIn("light", surfaces[2][2]);
    const [first, last] = screen.getAllByRole("cell");
    expect(outline(first)).toEqual(["Bottom"]);
    expect(outline(last)).toEqual([]);
  });
});

describe("selected table row", () => {
  it("carries a bar at its leading edge as well as a tint", async () => {
    await renderIn(
      "light",
      <Table>
        <TableBody>
          <TableRow selected><TableCell>Picked</TableCell><TableCell>1</TableCell></TableRow>
          <TableRow><TableCell>Other</TableCell><TableCell>2</TableCell></TableRow>
        </TableBody>
      </Table>,
    );
    const bars = screen.getAllByRole("cell").map((cell) => shadows(cell).length);
    expect(bars).toEqual([1, 0, 0, 0]);
  });
});
