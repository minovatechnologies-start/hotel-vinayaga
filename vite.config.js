import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: {
        order: fileURLToPath(new URL("./react.html", import.meta.url)),
        delivery: fileURLToPath(new URL("./react-delivery.html", import.meta.url)),
      },
    },
  },
  server: {
    open: "/react.html",
  },
});
