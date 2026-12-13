import styles from "./Field.module.css";

import { type FunctionComponent, type ReactNode, useId } from "react";
import { FieldContext } from "./field-context";

interface FieldProps {
  label: ReactNode;
  children: ReactNode;
}

export const Field: FunctionComponent<FieldProps> = ({ label, children }) => {
  const id = useId();
  const labelId = `${id}label`;
  return (
    <div>
      <label id={labelId} htmlFor={id} className={styles.label}>
        {label}
      </label>
      <FieldContext.Provider value={{ id, labelId }}>{children}</FieldContext.Provider>
    </div>
  );
};

export const FieldSet: FunctionComponent<FieldProps> = ({ label, children }) => (
  <fieldset className={styles.fieldset}>
    <legend className={styles.label}>{label}</legend>
    <div className={styles.options}>{children}</div>
  </fieldset>
);
