import styles from "./Slider.module.css";

import type { ComponentProps, FunctionComponent } from "react";

export const Slider: FunctionComponent<Omit<ComponentProps<"input">, "type" | "className">> = (
  props
) => <input type="range" className={styles.slider} {...props} />;
