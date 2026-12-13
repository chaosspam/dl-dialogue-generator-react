import styles from "./Checkbox.module.css";

import type { ComponentProps, FunctionComponent } from "react";

type ChoiceProps = Omit<ComponentProps<"input">, "type" | "className">;

export const Checkbox: FunctionComponent<ChoiceProps> = (props) => (
  <input type="checkbox" className={styles.choice} {...props} />
);

export const Radio: FunctionComponent<ChoiceProps> = (props) => (
  <input type="radio" className={styles.choice} {...props} />
);
