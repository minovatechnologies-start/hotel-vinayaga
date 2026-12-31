import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL("./index.html", import.meta.url)),
        order: fileURLToPath(new URL("./react.html", import.meta.url)),
        delivery: fileURLToPath(new URL("./react-delivery.html", import.meta.url)),
      },
    },
  },
  server: {
    open: "/react.html",
  },
});
