import styles from "./LanguageSelect.module.css";

import type { FunctionComponent } from "react";
import type { Language } from "@/i18n/language-context";

interface LanguageSelectProps {
  i18n: Record<string, Language>;
  language: Language;
  changeLanguage: (language: string) => void;
}

export const LanguageSelect: FunctionComponent<LanguageSelectProps> = ({
  i18n,
  language,
  changeLanguage,
}) => {
  return (
    <select
      onChange={(e) => changeLanguage(e.target.value)}
      value={language ? language.code : ""}
      className={styles.languageSelect}
      aria-label="language select"
    >
      {Object.keys(i18n).map((k) => (
        <option value={k} key={`option-${k}`}>
          {i18n[k].nativeName}
        </option>
      ))}
    </select>
  );
};
