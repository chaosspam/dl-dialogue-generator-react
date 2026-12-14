import type { FunctionComponent, JSX } from "react";
import { Field, FieldLabel } from "./ui/Field";
import { NumberInput } from "./ui/Input";
import { Slider } from "./ui/Slider";

interface SliderGroupProps {
  label: string | JSX.Element;
  min: number;
  max: number;
  step: number;
  value: string | number;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}

const SliderGroup: FunctionComponent<SliderGroupProps> = ({
  label,
  min,
  max,
  step,
  value,
  onChange,
}) => {
  return (
    <Field orientation="horizontal">
      <FieldLabel>{label}</FieldLabel>
      <Slider min={min} max={max} step={step} value={value} onChange={onChange} />
      <NumberInput min={min} max={max} step={step} value={value} onChange={onChange} />
    </Field>
  );
};

export default SliderGroup;
