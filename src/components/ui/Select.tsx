import styles from "./Select.module.css";

import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ComponentProps, FunctionComponent } from "react";
import { useField } from "./field-context";

interface SelectProps extends ComponentProps<"select"> {
  /** Shown before the select */
  icon?: LucideIcon;
}

/** className goes on the wrapper, not the <select> */
export const Select: FunctionComponent<SelectProps> = ({ icon: Icon, className, ...props }) => {
  const field = useField();
  const classes = [styles.wrapper, Icon && styles.withIcon, className];
  return (
    <span className={classes.filter(Boolean).join(" ")}>
      {Icon && <Icon className={styles.icon} aria-hidden />}
      <select id={field?.id} className={styles.select} {...props} />
      <ChevronDown className={styles.chevron} aria-hidden />
    </span>
  );
};
