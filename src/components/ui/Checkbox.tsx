import styles from "./Checkbox.module.css";

import type { ComponentProps, FunctionComponent, ReactNode } from "react";
import { useField } from "./field-context";

type InputProps = Omit<ComponentProps<"input">, "type" | "className">;

interface ChoiceProps extends InputProps {
  label: ReactNode;
}

interface CheckboxProps extends InputProps {
  /** Omit to be labelled by the enclosing Field instead */
  label?: ReactNode;
}

export const Checkbox: FunctionComponent<CheckboxProps> = ({ label, ...props }) => {
  const field = useField();
  const input = <input type="checkbox" id={field?.id} className={styles.choice} {...props} />;
  if (label === undefined) return input;
  return (
    <label className={styles.label}>
      {input}
      {label}
    </label>
  );
};

export const Radio: FunctionComponent<ChoiceProps> = ({ label, ...props }) => (
  <label className={styles.label}>
    <input type="radio" className={styles.choice} {...props} />
    {label}
  </label>
);

export const RadioGroup: FunctionComponent<{ children: ReactNode }> = ({ children }) => (
  <div className={styles.group}>{children}</div>
);
