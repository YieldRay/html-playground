import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { chiiAssets } from "./plugins/chii-assets.ts";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), chiiAssets()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  optimizeDeps: {
    entries: ["index.html"],
  },
});
