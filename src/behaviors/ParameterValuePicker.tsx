import { useState } from "react";
import { Grid2X2, List } from "lucide-react";
import { BehaviorParameterValueDescription } from "@zmkfirmware/zmk-studio-ts-client/behaviors";
import { HidUsagePicker } from "./HidUsagePicker";
import { BehaviorKeyContent } from "../keyboard/BehaviorIcons";

export interface ParameterValuePickerProps {
  behaviorDisplayName?: string;
  value?: number;
  values: BehaviorParameterValueDescription[];
  layers: { id: number; name: string }[];
  onValueChanged: (value?: number) => void;
}

export const ParameterValuePicker = ({
  behaviorDisplayName,
  value,
  values,
  layers,
  onValueChanged,
}: ParameterValuePickerProps) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  if (values.length == 0) {
    return <></>;
  } else if (values.every((v) => v.constant !== undefined)) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded overflow-hidden border border-base-300">
            <button
              type="button"
              title="Grid Picker"
              onClick={() => setViewMode("grid")}
              className={`px-2 py-1 inline-flex items-center gap-1 text-[11px] ${
                viewMode === "grid"
                  ? "bg-primary text-primary-content"
                  : "bg-base-100 hover:bg-base-300"
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              title="List Picker"
              onClick={() => setViewMode("list")}
              className={`px-2 py-1 inline-flex items-center gap-1 text-[11px] ${
                viewMode === "list"
                  ? "bg-primary text-primary-content"
                  : "bg-base-100 hover:bg-base-300"
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              List
            </button>
          </div>
          {viewMode === "list" && (
            <select
              value={value}
              className="h-8 rounded px-2 bg-base-100 text-[12px]"
              onChange={(e) => onValueChanged(parseInt(e.target.value))}
            >
              {values.map((v) => (
                <option key={v.constant} value={v.constant}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>
        {viewMode === "grid" && (
          <div className="flex flex-wrap gap-1.5 max-h-[168px] overflow-y-auto p-1.5 bg-base-300/60 rounded">
            {values.map((v) => {
              const isSelected = value === v.constant;
              return (
                <button
                  key={v.constant}
                  type="button"
                  title={v.name}
                  onClick={() => onValueChanged(v.constant)}
                  className={`min-w-[68px] px-2 py-1.5 rounded flex flex-col items-center justify-center gap-1 text-[10px] leading-tight transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-primary-content ring-1 ring-primary"
                      : "bg-base-100 text-base-content hover:ring-1 hover:ring-gray-300"
                  }`}
                >
                  <BehaviorKeyContent
                    behaviorDisplayName={behaviorDisplayName}
                    param1={v.constant!}
                    param2={0}
                  />
                  <span className="truncate max-w-[110px] opacity-80">
                    {v.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  } else if (values.length == 1) {
    if (values[0].range) {
      return (
        <div>
          <label>{values[0].name}: </label>
          <input
            type="number"
            min={values[0].range.min}
            max={values[0].range.max}
            value={value}
            onChange={(e) => onValueChanged(parseInt(e.target.value))}
          />
        </div>
      );
    } else if (values[0].hidUsage) {
      return (
        <HidUsagePicker
          onValueChanged={onValueChanged}
          label={values[0].name}
          value={value}
          usagePages={[
            { id: 7, min: 4, max: values[0].hidUsage.keyboardMax },
            { id: 12, max: values[0].hidUsage.consumerMax },
          ]}
        />
      );
    } else if (values[0].layerId) {
      return (
        <div>
          <label>{values[0].name}: </label>
          <select
            value={value}
            className="h-8 rounded"
            onChange={(e) => onValueChanged(parseInt(e.target.value))}
          >
            {layers.map(({ name, id }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      );
    }
  } else {
    console.log("Not sure how to handle", values);
    return (
      <>
        <p>Some composite?</p>
      </>
    );
  }

  return <></>;
};
