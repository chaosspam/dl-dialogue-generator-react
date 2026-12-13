import styles from "./Button.module.css";

import type { ComponentProps, FunctionComponent } from "react";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: "primary" | "danger";
  selected?: boolean;
}

export const Button: FunctionComponent<ButtonProps> = ({
  variant = "primary",
  selected = false,
  className,
  ...props
}) => {
  const classes = [
    styles.button,
    variant === "danger" && styles.danger,
    selected && styles.selected,
    className,
  ];
  return <button className={classes.filter(Boolean).join(" ")} {...props} />;
};
