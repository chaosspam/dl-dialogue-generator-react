import react from "@vitejs/plugin-react";
import pkg from "./package.json" with { type: "json" };
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
});
