import { type ReactNode, useEffect, useState } from "react";
import { LanguageContext, languages } from "./language-context";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState(detectLanguage);
  const language = languages[code];

  useEffect(() => {
    document.documentElement.lang = language.bcp47;
    document.title = language.loc.app.title;
  }, [language]);

  function changeLanguage(languageCode: string) {
    if (!languages[languageCode]) {
      languageCode = "en";
    }
    localStorage.setItem("pageLanguage", languageCode);
    setCode(languageCode);
  }

  return (
    <LanguageContext.Provider
      value={{ language, loc: language.loc, languages, changeLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * Pick the initial language: saved choice, then exact navigator match,
 * then same base language, then English
 */
function detectLanguage(): string {
  const savedLang = localStorage.getItem("pageLanguage");
  if (savedLang && languages[savedLang]) {
    return savedLang;
  }

  const navLang = navigator.language.toLowerCase();
  const codes = Object.keys(languages);
  const bcp47 = (k: string) => languages[k].bcp47.toLowerCase();

  return (
    codes.find((k) => bcp47(k) === navLang) ??
    codes.find((k) => bcp47(k).split("-")[0] === navLang.split("-")[0]) ??
    "en"
  );
}
