import { createContext, useContext } from "react";
import i18nData from "./i18n.json";

export interface Language {
  code: string;
  bcp47: string;
  nativeName: string;
  loc: typeof i18nData.en.loc;
}

export const languages: Record<string, Language> = i18nData;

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
