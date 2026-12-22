import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Eyebrow, Heading, InlineCode, Prose, Text, TextLink } from "./typography";

describe("Heading", () => {
  it("renders the element for its level", () => {
    render(<Heading level={3}>Title</Heading>);
    expect(screen.getByRole("heading", { level: 3, name: "Title" })).toBeInTheDocument();
  });

  it("keeps the outline level when size is overridden", () => {
    render(
      <Heading level={2} size="display">
        Big
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveClass("text-4xl");
  });

  it("derives the default size from level", () => {
    render(<Heading level={1}>One</Heading>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-2xl");
  });

  it("merges a custom className last", () => {
    render(<Heading className="text-primary">x</Heading>);
    expect(screen.getByRole("heading")).toHaveClass("text-primary");
  });
});

describe("Text", () => {
  it("renders a paragraph by default and a span on request", () => {
    const { rerender, container } = render(<Text>hi</Text>);
    expect(container.querySelector("p")).not.toBeNull();
    rerender(<Text as="span">hi</Text>);
    expect(container.querySelector("span")).not.toBeNull();
  });

  it("applies tone and measure", () => {
    render(
      <Text tone="muted" measure="prose" size="lead">
        copy
      </Text>,
    );
    expect(screen.getByText("copy")).toHaveClass("text-muted-foreground", "max-w-prose", "text-lg");
  });
});

describe("Text weight", () => {
  it("is normal by default so nested text resets an emphasised parent", () => {
    render(
      <Text as="div" weight="medium" data-testid="parent">
        <Text as="span">child</Text>
      </Text>,
    );
    expect(screen.getByTestId("parent")).toHaveClass("font-medium");
    expect(screen.getByText("child")).toHaveClass("font-normal");
  });
});

describe("small parts", () => {
  it("renders eyebrow, code, link and prose", () => {
    render(
      <Prose data-testid="prose">
        <Eyebrow>Label</Eyebrow>
        <InlineCode>pnpm i</InlineCode>
        <TextLink href="/x">Go</TextLink>
      </Prose>,
    );
    expect(screen.getByTestId("prose")).toBeInTheDocument();
    expect(screen.getByText("pnpm i").tagName).toBe("CODE");
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/x");
  });
});
