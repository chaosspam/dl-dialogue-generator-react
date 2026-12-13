import styles from "./Input.module.css";

import type { ComponentProps, FunctionComponent } from "react";

type InputProps = Omit<ComponentProps<"input">, "type" | "className">;

export const TextInput: FunctionComponent<InputProps> = (props) => (
  <input type="text" className={styles.field} {...props} />
);

export const NumberInput: FunctionComponent<InputProps> = (props) => (
  <input type="number" className={`${styles.field} ${styles.number}`} {...props} />
);

export const FileInput: FunctionComponent<InputProps> = (props) => (
  <input type="file" className={`${styles.field} ${styles.file}`} {...props} />
);

export const TextArea: FunctionComponent<Omit<ComponentProps<"textarea">, "className">> = (
  props
) => <textarea className={`${styles.field} ${styles.textarea}`} {...props} />;
