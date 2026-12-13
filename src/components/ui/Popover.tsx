import styles from "./Popover.module.css";

import {
  type ComponentProps,
  type FunctionComponent,
  type ReactNode,
  createContext,
  useContext,
  useId,
} from "react";

const PopoverContext = createContext("");

export const Popover: FunctionComponent<{ children: ReactNode }> = ({ children }) => (
  <PopoverContext.Provider value={useId()}>{children}</PopoverContext.Provider>
);

export const PopoverTrigger: FunctionComponent<ComponentProps<"button">> = ({
  className,
  style,
  ...props
}) => {
  const id = useContext(PopoverContext);
  return (
    <button
      type="button"
      popoverTarget={id}
      className={[styles.trigger, className].filter(Boolean).join(" ")}
      style={{ anchorName: `--${id}`, ...style }}
      {...props}
    />
  );
};

export const PopoverContent: FunctionComponent<ComponentProps<"div">> = ({
  className,
  style,
  ...props
}) => {
  const id = useContext(PopoverContext);
  return (
    <div
      id={id}
      popover="auto"
      className={[styles.content, className].filter(Boolean).join(" ")}
      style={{ positionAnchor: `--${id}`, ...style }}
      {...props}
    />
  );
};
