import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

let root: string;

beforeAll(() => {
  root = mkdtempSync(join("node_modules", ".consumer-"));
  const dist = join(root, "node_modules/@reidmason/ui/dist");
  mkdirSync(dist, { recursive: true });
  copyFileSync("src/theme.css", join(dist, "theme.css"));
  mkdirSync(join(root, "app"));
  writeFileSync(join(dist, "index.js"), 'export const cls = "inline-flex bg-primary h-10";');
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("theme.css as a consumer imports it", () => {
  it("generates classes from the package without an app-side @source", async () => {
    const compiler = await compile('@import "tailwindcss";\n@import "../node_modules/@reidmason/ui/dist/theme.css";', {
      base: join(root, "app"),
      onDependency: () => {},
    });
    const scanner = new Scanner({ sources: compiler.sources.map(({ base, pattern, negated }) => ({ base, pattern, negated })) });
    const output = compiler.build(scanner.scan());
    expect(output).toContain(".bg-primary");
    expect(output).toContain(".inline-flex");
    expect(output).toContain(".h-10");
  });
});
