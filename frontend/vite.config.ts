import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const apiBaseUrl = env.VITE_API_BASE_URL ?? "";

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: apiBaseUrl
        ? undefined
        : {
            "/api": {
              target: "http://127.0.0.1:8000",
              changeOrigin: true,
            },
          },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      exclude: ["node_modules/**", "dist/**", "e2e/**"],
    },
  };
});
