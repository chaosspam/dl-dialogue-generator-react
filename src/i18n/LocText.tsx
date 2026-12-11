import { Fragment, type FunctionComponent, type JSX } from "react";

interface LocTextProps {
  text: string;
  values: Record<string, JSX.Element>;
}

/**
 * Renders a localized string, replacing each {key} with values[key].
 * Unknown keys are left as-is so typos are visible.
 */
export const LocText: FunctionComponent<LocTextProps> = ({ text, values }) => (
  <>
    {text
      .split(/\{(\w+)\}/)
      .map((part, i) =>
        i % 2 === 1 ? (
          <Fragment key={i}>{values[part] ?? `{${part}}`}</Fragment>
        ) : (
          part
        )
      )}
  </>
);
