import { resolve } from "node:path";
import { defineConfig } from "vite";

// Keep the site's existing URLs and support serving the build from a subdirectory.
export default defineConfig({
  base: "./",
  build: {
    rolldownOptions: {
      input: [
        "index.html",
        "thesis/index.html",
        "chatbot/index.html",
        "IBM/index.html",
        "networking/main.html",
      ].map((page) => resolve(import.meta.dirname, page)),
    },
  },
});
