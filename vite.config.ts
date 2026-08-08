import { defineConfig } from "vite";

export default defineConfig({
  base: "/fangzi/",
  build: {
    outDir: "docs",
    emptyOutDir: false,
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
  },
});
