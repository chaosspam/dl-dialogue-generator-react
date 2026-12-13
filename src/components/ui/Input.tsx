import styles from "./Input.module.css";

import type { ComponentProps, FunctionComponent } from "react";
import { useField } from "./field-context";

type InputProps = Omit<ComponentProps<"input">, "type" | "className">;

export const TextInput: FunctionComponent<InputProps> = (props) => (
  <input type="text" id={useField()?.id} className={styles.field} {...props} />
);

export const NumberInput: FunctionComponent<InputProps> = (props) => (
  <input
    type="number"
    id={useField()?.id}
    className={`${styles.field} ${styles.number}`}
    {...props}
  />
);

export const FileInput: FunctionComponent<InputProps> = (props) => (
  <input type="file" id={useField()?.id} className={`${styles.field} ${styles.file}`} {...props} />
);

export const ColorInput: FunctionComponent<InputProps> = (props) => (
  <input type="color" id={useField()?.id} {...props} />
);

export const TextArea: FunctionComponent<Omit<ComponentProps<"textarea">, "className">> = (
  props
) => <textarea id={useField()?.id} className={`${styles.field} ${styles.textarea}`} {...props} />;
