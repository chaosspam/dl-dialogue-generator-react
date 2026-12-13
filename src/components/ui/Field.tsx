import styles from "./Field.module.css";

import { type FunctionComponent, type ReactNode, useId } from "react";
import { FieldContext } from "./field-context";

interface FieldProps {
  label: ReactNode;
  children: ReactNode;
}

interface InlineFieldProps extends FieldProps {
  /** Label and controls on one row, label in a fixed-width column */
  inline?: boolean;
}

export const Field: FunctionComponent<InlineFieldProps> = ({ label, inline, children }) => {
  const id = useId();
  const labelId = `${id}label`;
  return (
    <div className={inline ? styles.inline : undefined}>
      <label id={labelId} htmlFor={id} className={styles.label}>
        {label}
      </label>
      <FieldContext.Provider value={{ id, labelId }}>
        {inline ? <div className={styles.controls}>{children}</div> : children}
      </FieldContext.Provider>
    </div>
  );
};

export const FieldSet: FunctionComponent<FieldProps> = ({ label, children }) => (
  <fieldset className={styles.fieldset}>
    <legend className={styles.label}>{label}</legend>
    <div className={styles.options}>{children}</div>
  </fieldset>
);
