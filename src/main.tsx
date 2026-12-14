import { LucideProvider } from "lucide-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/global.css";
import App from "@/app/App";
import { LanguageProvider } from "@/i18n/LanguageProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LucideProvider size="1em" className="lucide">
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </LucideProvider>
  </StrictMode>
);
