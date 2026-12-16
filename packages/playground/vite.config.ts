import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { "@reidmason/ui": new URL("../ui/src/index.ts", import.meta.url).pathname } },
});
