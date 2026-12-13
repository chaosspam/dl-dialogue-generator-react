import styles from "./LanguageSelect.module.css";

import { faGlobe } from "@fortawesome/free-solid-svg-icons";
import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { Select } from "./ui/Select";

export const LanguageSelect: FunctionComponent = () => {
  const { language, languages, changeLanguage, loc } = useLanguage();

  return (
    <Select
      icon={faGlobe}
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
    </Select>
  );
};
