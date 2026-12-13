import styles from "./Footer.module.css";

import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { FunctionComponent } from "react";
import { useLanguage } from "@/i18n/language-context";
import { LanguageSelect } from "./LanguageSelect";
import { ThemeSelect } from "./ThemeSelect";

const Footer: FunctionComponent = () => {
  const { loc } = useLanguage();

  return (
    <footer className={styles.footer}>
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
      <br />
      <div className={styles.otherInfo}>
        <a
          href="https://github.com/chaosspam/dl-dialogue-generator-react"
          title="Github"
        >
          <FontAwesomeIcon icon={faGithub} />
          <span className="sr-only">Github</span>
        </a>
        &nbsp;/&nbsp;
        {`v${__APP_VERSION__}`}
      </div>
      <p className={styles.disclaimer}>{loc.footer.disclaimer}</p>
    </footer>
  );
};

export default Footer;
