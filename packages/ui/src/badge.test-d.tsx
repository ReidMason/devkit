import { describe, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("no longer accepts icon", () => {
    // @ts-expect-error icon was removed
    void (<Badge icon={<svg />}>Synced</Badge>);
  });
});
