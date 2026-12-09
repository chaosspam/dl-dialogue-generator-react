import type { FunctionComponent } from "react";
import type { Language } from "../context/language-context";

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
      className="language-select"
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
