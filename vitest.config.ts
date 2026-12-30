import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "lib/**/*.test.{ts,tsx}", "components/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/**/*.{ts,tsx}", "lib/**/*.ts", "components/**/*.tsx"],
      exclude: [
        "**/*.d.ts",
        "**/*.test.{ts,tsx}",
        "src/test/**",
        "**/config.ts",
        "next.config.ts",
        "tailwind.config.ts",
      ],
      thresholds: { statements: 75, branches: 75, functions: 75, lines: 75 },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
