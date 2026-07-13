// @ts-check
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import tailwind from "@astrojs/tailwind";

// Disable WebAssembly in undici to prevent memory issues
process.env.WASM_BINARY_FILE = "";

// https://astro.build/config
export default defineConfig({
  site: "https://elmaslak.com",
  output: "server",
  adapter: node({
    mode: "middleware",
  }),
  integrations: [tailwind()],
  vite: {
    ssr: {
      external: ["mysql2", "dotenv", "express", "multer"],
      noExternal: ["@/lib/db"],
    },
    build: {
      cssMinify: 'esbuild'
    },
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    // Disable WebAssembly support to prevent memory issues
    optimizeDeps: {
      exclude: ["undici"],
    },
  },
});
