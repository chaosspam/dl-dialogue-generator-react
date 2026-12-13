import styles from "./ThemeSelect.module.css";

import { faCircleHalfStroke } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type FunctionComponent, useState } from "react";
import { useLanguage } from "@/i18n/language-context";

type Theme = "system" | "light" | "dark";

// The initial data-theme is applied by an inline script in index.html,
// before first paint, so the page never flashes the wrong theme
export const ThemeSelect: FunctionComponent = () => {
  const { loc } = useLanguage();
  const [theme, setTheme] = useState<Theme>(
    () => (document.documentElement.dataset.theme as Theme) ?? "system"
  );

  function changeTheme(value: Theme) {
    if (value === "system") {
      delete document.documentElement.dataset.theme;
      localStorage.removeItem("theme");
    } else {
      document.documentElement.dataset.theme = value;
      localStorage.setItem("theme", value);
    }
    setTheme(value);
  }

  return (
    <span className={styles.wrapper}>
      <FontAwesomeIcon icon={faCircleHalfStroke} className={styles.icon} aria-hidden />
      <select
        onChange={(e) => changeTheme(e.target.value as Theme)}
        value={theme}
        className={styles.themeSelect}
        aria-label={loc.footer.themeSelect}
      >
        <option value="system">{loc.footer.themeSystem}</option>
        <option value="light">{loc.footer.themeLight}</option>
        <option value="dark">{loc.footer.themeDark}</option>
      </select>
    </span>
  );
};
