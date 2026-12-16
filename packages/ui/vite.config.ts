import { defineConfig } from "vitest/config";
import pkg from "./package.json" with { type: "json" };

const external = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];

export default defineConfig({
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    rollupOptions: {
      external: (id) => id === "react/jsx-runtime" || external.some((dep) => id === dep || id.startsWith(`${dep}/`)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    typecheck: { enabled: true, include: ["src/**/*.test-d.tsx"] },
    setupFiles: ["./src/test-setup.ts"],
  },
});
