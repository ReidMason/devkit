import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@reidmason/ui": new URL("../ui/src/index.ts", import.meta.url).pathname,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    css: { include: [/theme\.css/] },
    setupFiles: ["./src/test-setup.ts"],
  },
});
