import styles from "./Slider.module.css";

import type { ComponentProps, FunctionComponent } from "react";
import { useField } from "./field-context";

export const Slider: FunctionComponent<Omit<ComponentProps<"input">, "type" | "className">> = (
  props
) => (
  <input type="range" aria-labelledby={useField()?.labelId} className={styles.slider} {...props} />
);
