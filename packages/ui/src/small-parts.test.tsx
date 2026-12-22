import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup, Kbd, KbdGroup, Separator } from "./index";

describe("Kbd", () => {
  it("renders a kbd element and groups combos", () => {
    const { container } = render(
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );
    expect(container.querySelectorAll("kbd")).toHaveLength(2);
    expect(screen.getByText("Ctrl")).toHaveClass("border-b-2");
  });
});

describe("Separator", () => {
  it("is decorative by default", () => {
    render(<Separator data-testid="s" />);
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("is semantic when not decorative, with orientation", () => {
    render(<Separator decorative={false} orientation="vertical" />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("shows a centred label", () => {
    render(<Separator label="or" decorative={false} />);
    expect(screen.getByText("or")).toBeVisible();
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });
});

describe("Avatar", () => {
  it("shows initials with an accessible name when there is no image", () => {
    render(<Avatar name="Ada Lovelace" />);
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
  });

  it("uses a single initial for one word", () => {
    render(<Avatar name="plex" />);
    expect(screen.getByRole("img", { name: "plex" })).toHaveTextContent("P");
  });

  it("swaps initials for the image once loaded", () => {
    const { container } = render(<Avatar name="Ada Lovelace" src="/a.png" />);
    const img = container.querySelector("img")!;
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
    fireEvent.load(img);
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).not.toHaveTextContent("AL");
  });

  it("falls back to initials when the image fails", () => {
    const { container } = render(<Avatar name="Ada Lovelace" src="/broken.png" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
  });

  it("applies size classes", () => {
    render(<Avatar name="A B" size="lg" />);
    expect(screen.getByRole("img")).toHaveClass("size-14");
  });

  it("spreads names over five backgrounds and keeps each name on its own", () => {
    const look = (name: string) => {
      const { getByRole, unmount } = render(<Avatar name={name} />);
      const { className } = getByRole("img");
      unmount();
      return className;
    };
    const names = Array.from({ length: 100 }, (_, i) => `Person ${i}`);
    expect(new Set(names.map(look)).size).toBe(5);
    expect(look("Ada Lovelace")).toBe(look("Ada Lovelace"));
  });
});

describe("AvatarGroup", () => {
  it("collapses overflow into a +N avatar", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Linus Torvalds" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "2 more" })).toHaveTextContent("+2");
    expect(screen.queryByRole("img", { name: "Alan Turing" })).not.toBeInTheDocument();
  });

  it("shows no overflow when everything fits", () => {
    render(
      <AvatarGroup>
        <Avatar name="Ada Lovelace" />
      </AvatarGroup>,
    );
    expect(screen.queryByText(/more/)).not.toBeInTheDocument();
  });
});
