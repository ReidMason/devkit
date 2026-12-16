import js from "@eslint/js";
import tseslint from "typescript-eslint";

const noReexport = [
  {
    selector: "ExportNamedDeclaration[source]",
    message: "Don't re-export; import from the defining module.",
  },
  {
    selector: "ExportAllDeclaration",
    message: "Don't re-export; import from the defining module.",
  },
];

export default tseslint.config(
  { ignores: ["dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "no-inline-comments": "error",
      "no-warning-comments": ["error", { terms: ["todo", "fixme", "xxx", "hack"] }],
      "no-restricted-syntax": ["error", ...noReexport],
    },
  },
  { files: ["src/index.ts"], rules: { "no-restricted-syntax": "off" } },
);
