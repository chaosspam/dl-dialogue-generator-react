import styles from "./Footer.module.css";

import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { LanguageSelect } from "./LanguageSelect";
import { ThemeSelect } from "./ThemeSelect";

const Footer: FunctionComponent = () => {
  const loc = useLanguage().loc.app.footer;

  return (
    <footer className={styles.footer}>
      <div className={styles.controls}>
        <LanguageSelect />
        <ThemeSelect />
        <a href="https://ko-fi.com/N4N34N2U2" target="_blank" rel="noreferrer">
          <img
            width="95"
            height="24"
            style={{
              border: "0px",
              height: "24px",
              width: "95px",
              verticalAlign: "middle",
            }}
            src="https://cdn.ko-fi.com/cdn/kofi1.png?v=2"
            alt="Buy Me a Coffee at ko-fi.com"
          />
        </a>
      </div>
      <div className={styles.otherInfo}>
        <a href="https://github.com/chaosspam/dl-dialogue-generator-react" title="Github">
          <svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor" aria-hidden>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span className="sr-only">Github</span>
        </a>
        &nbsp;/&nbsp;
        {`v${__APP_VERSION__}`}
      </div>
      <p className={styles.disclaimer}>{loc.disclaimer}</p>
    </footer>
  );
};

export default Footer;
