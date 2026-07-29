import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Set to "/<repo-name>/" if deploying to GitHub Pages at a subpath.
  base: process.env.VITE_BASE_PATH || "/",
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
