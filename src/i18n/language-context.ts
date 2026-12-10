import { createContext, useContext } from "react";
import en from "./en.json";
import zh_tw from "./zh_tw.json";
import zh_cn from "./zh_cn.json";
import ja from "./ja.json";

export interface Language {
  code: string;
  bcp47: string;
  nativeName: string;
  loc: typeof en.loc;
}

// Order here is the order shown in the language select
export const languages: Record<string, Language> = { en, zh_tw, zh_cn, ja };

export interface LanguageContextValue {
  language: Language;
  loc: Language["loc"];
  languages: Record<string, Language>;
  changeLanguage: (languageCode: string) => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
