import type { FunctionComponent } from "react";

interface LanguageSelectProps {
  i18n: Record<string, any>;
  language: Record<string, any>;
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
