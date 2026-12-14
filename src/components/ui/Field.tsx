import styles from "./Field.module.css";

import { type FunctionComponent, type ReactNode, useId } from "react";
import { FieldContext, useField } from "./field-context";

interface ChildrenProps {
  children: ReactNode;
}

interface FieldProps extends ChildrenProps {
  /** horizontal: label and controls on one row, label in a fixed-width column */
  orientation?: "vertical" | "horizontal";
}

export const Field: FunctionComponent<FieldProps> = ({ orientation = "vertical", children }) => {
  const id = useId();
  return (
    <FieldContext.Provider value={{ id, labelId: `${id}label` }}>
      <div className={orientation === "horizontal" ? styles.horizontal : undefined}>{children}</div>
    </FieldContext.Provider>
  );
};

export const FieldLabel: FunctionComponent<ChildrenProps> = ({ children }) => {
  const field = useField();
  return (
    <label id={field?.labelId} htmlFor={field?.id} className={styles.label}>
      {children}
    </label>
  );
};

export const FieldSet: FunctionComponent<ChildrenProps> = ({ children }) => (
  <fieldset className={styles.fieldset}>{children}</fieldset>
);

interface FieldLegendProps extends ChildrenProps {
  /** label: styled like FieldLabel, for a group of controls such as radios */
  variant?: "legend" | "label";
}

export const FieldLegend: FunctionComponent<FieldLegendProps> = ({
  variant = "legend",
  children,
}) => <legend className={styles[variant]}>{children}</legend>;
