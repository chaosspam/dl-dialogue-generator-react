import styles from "./FilterPanel.module.css";

import SliderGroup from "@/components/SliderGroup";
import { Button } from "@/components/ui/Button";
import { Field, FieldLabel } from "@/components/ui/Field";
import { ColorInput, TextInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { type FunctionComponent, useState } from "react";
import { type Language, useLanguage } from "@/i18n/language-context";
import type { Layer, UpdateLayer } from "@/types/data";
import { Sparkles } from "lucide-react";

const parameterInfo: Record<string, { unit: string; initial: string | number }> = {
  length: {
    unit: "px",
    initial: 0,
  },
  percentage: {
    unit: "",
    initial: 0,
  },
  degree: {
    unit: "deg",
    initial: 0,
  },
  color: {
    unit: "",
    initial: "#ffffff",
  },
};

type FilterLoc = Language["loc"]["editor"]["edit"]["filter"];
type FilterType = Exclude<keyof FilterLoc["type"]["options"], "none">;

interface FilterArgument {
  /** CSS function name, or the full CSS value for filters without arguments */
  cssName: string;
  arguments?: {
    name: keyof FilterLoc["params"];
    type: string;
  }[];
}

const filterArguments: Record<FilterType, FilterArgument> = {
  flashback: {
    cssName: "url(#flashback)",
  },
  blur: {
    cssName: "blur",
    arguments: [{ name: "amount", type: "length" }],
  },
  brightness: {
    cssName: "brightness",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  contrast: {
    cssName: "contrast",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  dropShadow: {
    cssName: "drop-shadow",
    arguments: [
      { name: "offsetX", type: "length" },
      { name: "offsetY", type: "length" },
      { name: "blur", type: "length" },
      { name: "color", type: "color" },
    ],
  },
  grayscale: {
    cssName: "grayscale",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  hueRotate: {
    cssName: "hue-rotate",
    arguments: [{ name: "degree", type: "degree" }],
  },
  invert: {
    cssName: "invert",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  saturate: {
    cssName: "saturate",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  sepia: {
    cssName: "sepia",
    arguments: [{ name: "percentage", type: "percentage" }],
  },
};

const filterTypes = Object.keys(filterArguments) as FilterType[];

interface FilterValue {
  name: string;
  type: string;
  value: string | number;
}

interface FilterPanelProps {
  layer: Layer;
  updateLayer: UpdateLayer;
}

const FilterPanel: FunctionComponent<FilterPanelProps> = ({ layer, updateLayer }) => {
  const loc = useLanguage().loc.editor.edit;

  const [filterType, setFilterType] = useState<FilterType | "">("");
  const [filterValue, setFilterValue] = useState<FilterValue[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [originalValue, setOriginalValue] = useState(layer.filter);

  /**
   * Returns the CSS value string of a filter
   * @returns {string} - CSS filter string
   */
  function getFilter(type = filterType, values = filterValue) {
    switch (type) {
      case "":
        return "";
      default:
        const { cssName, arguments: args } = filterArguments[type];
        if (!args) return cssName;
        const joined = values.map((v) => `${v.value}${parameterInfo[v.type].unit}`).join(" ");
        return `${cssName}(${joined})`;
    }
  }

  /**
   * Returns the default values for a new filter
   * @param type {string} - Type of filter
   */
  function defaultFilterValue(type: FilterType | ""): FilterValue[] {
    const filterArgument = type === "" ? undefined : filterArguments[type];
    if (!filterArgument || !filterArgument.arguments) {
      return [];
    }

    return filterArgument.arguments.map((item) => {
      return {
        name: loc.filter.params[item.name],
        type: item.type,
        value: parameterInfo[item.type].initial,
      };
    });
  }

  /**
   * Stores the filter values and applies the resulting filter to the layer
   */
  function applyFilter(type: FilterType | "", values: FilterValue[]) {
    setFilterValue(values);
    updateLayer(layer.id, {
      filter: `${originalValue} ${getFilter(type, values)}`.trim(),
    });
  }

  function changeFilterType(type: FilterType | "") {
    setFilterType(type);
    applyFilter(type, defaultFilterValue(type));
  }

  function updateFilterValue(index: number, value: string) {
    applyFilter(
      filterType,
      filterValue.map((prevVal, i) => (i === index ? { ...prevVal, value } : prevVal))
    );
  }

  function clearFilter() {
    setFilterType("");
    setFilterValue([]);
    setOriginalValue("");
    updateLayer(layer.id, { filter: "" });
  }

  function showPanel() {
    setOriginalValue(layer.filter);
    setPanelOpen(true);
  }

  function hidePanel() {
    setPanelOpen(false);
    setOriginalValue(`${originalValue} ${getFilter()}`.trim());
    setFilterType("");
    setFilterValue([]);
  }

  return (
    <div className={styles.panel}>
      <Field orientation="horizontal">
        <FieldLabel>
          <Sparkles /> {loc.filter.label}
        </FieldLabel>
        <div className={styles.filterRow}>
          <TextInput
            value={filterType !== "" ? `${originalValue} ${getFilter()}`.trim() : layer.filter}
            disabled={filterType !== ""}
            onChange={(e) => {
              setOriginalValue(e.target.value);
              updateLayer(layer.id, { filter: e.target.value });
            }}
            onFocus={showPanel}
            onBlur={(e) => {
              if (!e.relatedTarget) hidePanel();
            }}
          />
          <Button variant="danger" onClick={clearFilter}>
            ×
          </Button>
        </div>
      </Field>

      {panelOpen && (
        <div className={styles.editor}>
          <Field>
            <FieldLabel>{loc.filter.type.label}</FieldLabel>
            <Select
              value={filterType}
              onChange={(e) => changeFilterType(e.target.value as FilterType | "")}
            >
              <option value="">{loc.filter.type.options.none}</option>
              {filterTypes.map((type) => (
                <option key={type} value={type}>
                  {loc.filter.type.options[type]}
                </option>
              ))}
            </Select>
          </Field>

          {filterValue.map((item, index) => {
            switch (item.type) {
              case "length":
                return (
                  <SliderGroup
                    key={`length-${index}`}
                    label={item.name}
                    min={0}
                    max={200}
                    step={1}
                    value={item.value}
                    onChange={(e) => updateFilterValue(index, e.target.value)}
                  />
                );
              case "percentage":
                return (
                  <SliderGroup
                    key={`percentage-${index}`}
                    label={item.name}
                    min={0}
                    max={2}
                    step={0.01}
                    value={item.value}
                    onChange={(e) => updateFilterValue(index, e.target.value)}
                  />
                );
              case "degree":
                return (
                  <SliderGroup
                    key={`degree-${index}`}
                    label={item.name}
                    min={0}
                    max={360}
                    step={1}
                    value={item.value}
                    onChange={(e) => updateFilterValue(index, e.target.value)}
                  />
                );
              case "color":
                return (
                  <Field key={`color-${index}`} orientation="horizontal">
                    <FieldLabel>{item.name}</FieldLabel>
                    <ColorInput
                      value={item.value}
                      onChange={(e) => updateFilterValue(index, e.target.value)}
                    />
                  </Field>
                );
              default:
                return undefined;
            }
          })}
          <div>
            <Button onClick={hidePanel}>{loc.filter.save}</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
