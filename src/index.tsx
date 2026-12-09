import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./components/App";

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

window.dataLayer = window.dataLayer || [];
function gtag(..._arg: unknown[]) {
  window.dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-EW9CVRRCX4");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
