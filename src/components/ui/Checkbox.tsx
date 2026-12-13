import styles from "./Checkbox.module.css";

import type { ComponentProps, FunctionComponent, ReactNode } from "react";

interface ChoiceProps extends Omit<ComponentProps<"input">, "type" | "className"> {
  label: ReactNode;
}

export const Checkbox: FunctionComponent<ChoiceProps> = ({ label, ...props }) => (
  <label className={styles.label}>
    <input type="checkbox" className={styles.choice} {...props} />
    {label}
  </label>
);

export const Radio: FunctionComponent<ChoiceProps> = ({ label, ...props }) => (
  <label className={styles.label}>
    <input type="radio" className={styles.choice} {...props} />
    {label}
  </label>
);
