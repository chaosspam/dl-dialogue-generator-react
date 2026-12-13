import type { FunctionComponent, JSX } from "react";
import { Field } from "./ui/Field";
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
    <Field label={label}>
      <div className="input-group">
        <NumberInput min={min} max={max} step={step} value={value} onChange={onChange} />
        <Slider min={min} max={max} step={step} value={value} onChange={onChange} />
      </div>
    </Field>
  );
};

export default SliderGroup;
