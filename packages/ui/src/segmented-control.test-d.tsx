import { SegmentedControl, type SegmentedControlProps } from "./index";

describe("SegmentedControl types", () => {
  it("locks the size union", () => {
    expectTypeOf<SegmentedControlProps["size"]>().toEqualTypeOf<"sm" | "md" | "lg" | undefined>();
  });

  it("requires at least two options", () => {
    // @ts-expect-error a single option is not a choice
    <SegmentedControl options={[{ value: "a", label: "A" }]} />;
    <SegmentedControl
      options={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
    />;
  });

  it("types the change handler with a string value", () => {
    expectTypeOf<SegmentedControlProps["onValueChange"]>().toEqualTypeOf<((value: string) => void) | undefined>();
  });
});
