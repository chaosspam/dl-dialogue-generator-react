import styles from "./Select.module.css";

import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ComponentProps, FunctionComponent } from "react";
import { useField } from "./field-context";

interface SelectProps extends ComponentProps<"select"> {
  /** Shown before the select */
  icon?: IconDefinition;
}

/** className goes on the wrapper, not the <select> */
export const Select: FunctionComponent<SelectProps> = ({ icon, className, ...props }) => {
  const field = useField();
  const classes = [styles.wrapper, icon && styles.withIcon, className];
  return (
    <span className={classes.filter(Boolean).join(" ")}>
      {icon && <FontAwesomeIcon icon={icon} className={styles.icon} aria-hidden />}
      <select id={field?.id} className={styles.select} {...props} />
      <FontAwesomeIcon icon={faChevronDown} className={styles.chevron} aria-hidden />
    </span>
  );
};
