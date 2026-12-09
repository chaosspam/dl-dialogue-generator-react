import React from "react";
import ReactDOM from "react-dom";
import "./index.css";
import App from "./components/App";

declare global {
  interface Window {
    dataLayer: any;
  }
}

window.dataLayer = window.dataLayer || [];
function gtag(..._arg: any) {
  window.dataLayer.push(arguments);
}
gtag("js", new Date());
gtag("config", "G-EW9CVRRCX4");

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById("root")
);
