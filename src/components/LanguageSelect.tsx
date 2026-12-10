import styles from "./LanguageSelect.module.css";

import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";

export const LanguageSelect: FunctionComponent = () => {
  const { language, languages, changeLanguage } = useLanguage();

  return (
    <select
      onChange={(e) => changeLanguage(e.target.value)}
      value={language.code}
      className={styles.languageSelect}
      aria-label="language select"
    >
      {Object.keys(languages).map((k) => (
        <option value={k} key={`option-${k}`}>
          {languages[k].nativeName}
        </option>
      ))}
    </select>
  );
};
