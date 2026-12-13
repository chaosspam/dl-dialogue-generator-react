import styles from "./LanguageSelect.module.css";

import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";

export const LanguageSelect: FunctionComponent = () => {
  const { language, languages, changeLanguage, loc } = useLanguage();

  return (
    <span className={styles.wrapper}>
      <FontAwesomeIcon icon={faGlobe} className={styles.icon} aria-hidden />
      <select
        onChange={(e) => changeLanguage(e.target.value)}
        value={language.code}
        className={styles.languageSelect}
        aria-label={loc.footer.languageSelect}
      >
        {Object.keys(languages).map((k) => (
          <option value={k} key={`option-${k}`}>
            {languages[k].nativeName}
          </option>
        ))}
      </select>
    </span>
  );
};
