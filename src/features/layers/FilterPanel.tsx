import SliderGroup from "@/components/SliderGroup";
import { type FunctionComponent, useContext, useState } from "react";
import { type Language, LanguageContext } from "@/i18n/language-context";
import type { Layer, UpdateLayer } from "@/types/data";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

const parameterInfo: Record<
  string,
  { unit: string; initial: string | number }
> = {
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

interface FilterArgument {
  arguments?: {
    name: keyof Language["loc"]["layers"]["filter"];
    type: string;
  }[];
}

const filterArguments: Record<string, FilterArgument> = {
  flashback: {},
  blur: {
    arguments: [{ name: "amount", type: "length" }],
  },
  brightness: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  contrast: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  "drop-shadow": {
    arguments: [
      { name: "offsetX", type: "length" },
      { name: "offsetY", type: "length" },
      { name: "blur", type: "length" },
      { name: "color", type: "color" },
    ],
  },
  grayscale: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  "hue-rotate": {
    arguments: [{ name: "degree", type: "degree" }],
  },
  invert: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  saturate: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
  sepia: {
    arguments: [{ name: "percentage", type: "percentage" }],
  },
};

interface FilterValue {
  name: string;
  type: string;
  value: string | number;
}

interface FilterPanelProps {
  layer: Layer;
  updateLayer: UpdateLayer;
}

const FilterPanel: FunctionComponent<FilterPanelProps> = ({
  layer,
  updateLayer,
}) => {
  const language = useContext(LanguageContext);
  const loc = language.loc.layers;

  const [filterType, setFilterType] = useState("");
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
      case "flashback":
        return "url(#flashback)";
      default:
        const joined = values
          .map((v) => `${v.value}${parameterInfo[v.type].unit}`)
          .join(" ");
        return `${type}(${joined})`;
    }
  }

  /**
   * Returns the default values for a new filter
   * @param type {string} - Type of filter
   */
  function defaultFilterValue(type: string): FilterValue[] {
    const filterArgument = filterArguments[type];
    if (!filterArgument || !filterArgument.arguments) {
      return [];
    }

    return filterArgument.arguments.map((item) => {
      return {
        name: loc.filter[item.name],
        type: item.type,
        value: parameterInfo[item.type].initial,
      };
    });
  }

  /**
   * Stores the filter values and applies the resulting filter to the layer
   */
  function applyFilter(type: string, values: FilterValue[]) {
    setFilterValue(values);
    updateLayer(layer.id, {
      filter: `${originalValue} ${getFilter(type, values)}`.trim(),
    });
  }

  function changeFilterType(type: string) {
    setFilterType(type);
    applyFilter(type, defaultFilterValue(type));
  }

  function updateFilterValue(index: number, value: string) {
    applyFilter(
      filterType,
      filterValue.map((prevVal, i) =>
        i === index ? { ...prevVal, value } : prevVal
      )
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
    <div className="filter-panel">
      <label>
        <FontAwesomeIcon icon={faFilter} /> {loc.filter.filter}
      </label>
      <div className="input-group--delete">
        <input
          type="text"
          value={
            filterType !== ""
              ? `${originalValue} ${getFilter()}`.trim()
              : layer.filter
          }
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
        <button className="button delete" onClick={clearFilter}>
          ×
        </button>
      </div>

      {panelOpen && (
        <div>
          <label>{loc.filter.type}</label>
          <select
            value={filterType}
            onChange={(e) => changeFilterType(e.target.value)}
          >
            <option value="">{loc.filter.none}</option>
            <option value="flashback">{loc.filter.flashback}</option>
            <option value="blur">{loc.filter.blur}</option>
            <option value="brightness">{loc.filter.brightness}</option>
            <option value="contrast">{loc.filter.contrast}</option>
            <option value="drop-shadow">{loc.filter.dropShadow}</option>
            <option value="grayscale">{loc.filter.grayscale}</option>
            <option value="hue-rotate">{loc.filter.hueRotate}</option>
            <option value="invert">{loc.filter.invert}</option>
            <option value="saturate">{loc.filter.saturate}</option>
            <option value="sepia">{loc.filter.sepia}</option>
          </select>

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
                  <div key={`color-${index}`}>
                    <label>{item.name}</label>
                    <input
                      type="color"
                      value={item.value}
                      onChange={(e) => updateFilterValue(index, e.target.value)}
                    />
                  </div>
                );
              default:
                return undefined;
            }
          })}
          <button className="button" onClick={hidePanel}>
            Save
          </button>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
