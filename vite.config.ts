import react from "@vitejs/plugin-react";
import pkg from "./package.json" with { type: "json" };
import { defineConfig, type Plugin } from "vite";
import { fileURLToPath } from "node:url";

const GA_ID = "G-EW9CVRRCX4";

// Inject Google Analytics into index.html for production builds only
function analytics(): Plugin {
  return {
    name: "analytics",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "script",
        attrs: {
          async: true,
          src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`,
        },
        injectTo: "head",
      },
      {
        tag: "script",
        children: `
      window.dataLayer = window.dataLayer || [];
      function gtag() {
        dataLayer.push(arguments);
      }
      gtag("js", new Date());
      gtag("config", "${GA_ID}");
    `,
        injectTo: "head",
      },
    ],
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), analytics()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
});
