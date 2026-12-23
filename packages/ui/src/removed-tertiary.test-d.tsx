import { Badge, Button, Slider, StatusDot, Toggle } from "./index";

describe("the removed tertiary option", () => {
  it("is a type error on every component that had it", () => {
    // @ts-expect-error tertiary was removed
    <Button variant="tertiary" />;
    // @ts-expect-error tertiary was removed
    <Badge variant="tertiary" />;
    // @ts-expect-error tertiary was removed
    <Toggle color="tertiary" />;
    // @ts-expect-error tertiary was removed
    <Slider color="tertiary" />;
    // @ts-expect-error tertiary was removed
    <StatusDot variant="tertiary" />;
  });
});
