import { render, screen } from "@testing-library/react";
import { DescriptionDetail, DescriptionList, DescriptionTerm } from "./index";

describe("DescriptionList", () => {
  it("renders terms and details as semantic dl/dt/dd", () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Status</DescriptionTerm>
        <DescriptionDetail>Airing</DescriptionDetail>
      </DescriptionList>,
    );
    expect(container.querySelector("dl")).toBeInTheDocument();
    expect(screen.getByText("Status").tagName).toBe("DT");
    expect(screen.getByText("Airing").tagName).toBe("DD");
  });

  it("mutes terms but not details", () => {
    render(
      <DescriptionList>
        <DescriptionTerm>Status</DescriptionTerm>
        <DescriptionDetail>Airing</DescriptionDetail>
      </DescriptionList>,
    );
    expect(screen.getByText("Status")).toHaveClass("text-muted-foreground");
    expect(screen.getByText("Airing")).not.toHaveClass("text-muted-foreground");
  });

  it("lays out one term/detail pair per row by default", () => {
    render(<DescriptionList aria-label="Info" />);
    expect(screen.getByLabelText("Info").style.gridTemplateColumns).toBe("auto 1fr");
  });

  it("lays out the requested number of pairs per row", () => {
    render(<DescriptionList aria-label="Info" columns={2} />);
    expect(screen.getByLabelText("Info").style.gridTemplateColumns).toBe("auto 1fr auto 1fr");
  });

  it("merges className and passes native props", () => {
    render(<DescriptionList aria-label="Info" className="mt-4" />);
    expect(screen.getByLabelText("Info")).toHaveClass("mt-4");
  });

  it.each([0, -2, Number.NaN, 2.7])("clamps columns=%s to a positive integer", (columns) => {
    render(<DescriptionList aria-label="Info" columns={columns} />);
    const expected = columns === 2.7 ? "auto 1fr auto 1fr" : "auto 1fr";
    expect(screen.getByLabelText("Info").style.gridTemplateColumns).toBe(expected);
  });
});
