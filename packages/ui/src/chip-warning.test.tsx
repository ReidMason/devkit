import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Chip, ChipGroup } from "./chip";

// React reports an unknown prop once per test file, so this check can't share a file with other ChipGroup tests
it("renders single and multiple ChipGroups without a React warning", () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  render(
    <>
      <ChipGroup type="single" aria-label="Status" onValueChange={() => {}}>
        <Chip value="up">Up</Chip>
      </ChipGroup>
      <ChipGroup type="multiple" aria-label="Tags" onValueChange={() => {}}>
        <Chip value="new">New</Chip>
      </ChipGroup>
    </>,
  );
  expect(consoleError).not.toHaveBeenCalled();
});
