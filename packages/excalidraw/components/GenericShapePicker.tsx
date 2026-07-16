import clsx from "clsx";

import { capitalizeString } from "@excalidraw/common";

import { trackEvent } from "../analytics";

import { t } from "../i18n";

import { ToolPopover } from "./ToolPopover";
import {
  GENERIC_CLOSED_SHAPE_TOOLS,
  isGenericClosedShapeType,
  type GenericClosedShapeType,
} from "./genericShapeTools";

import type { AppClassProperties, UIAppState } from "../types";
import type { AppState } from "../types";

type GenericShapePickerProps = {
  app: AppClassProperties;
  activeTool: UIAppState["activeTool"];
  setAppState: React.Component<any, AppState>["setState"];
  className?: string;
  popoverSide?: "top" | "bottom";
  popoverClassName?: string;
};

export const GenericShapePicker = ({
  app,
  activeTool,
  setAppState,
  className,
  popoverSide = "top",
  popoverClassName,
}: GenericShapePickerProps) => {
  const lastUsedGenericShape = app.state.lastUsedGenericShape;
  const options = GENERIC_CLOSED_SHAPE_TOOLS.map((tool) => ({
    type: tool.type,
    icon: tool.icon,
    title: capitalizeString(t(`toolBar.${tool.type}`)),
  }));
  const displayedOption =
    options.find((option) => option.type === lastUsedGenericShape) ||
    options[0];

  const handleToolChange = (type: string) => {
    if (!isGenericClosedShapeType(type)) {
      return;
    }

    if (app.state.activeTool.type !== type) {
      trackEvent("toolbar", type, "ui");
    }

    app.setActiveTool({ type });
    setAppState({ lastUsedGenericShape: type });
  };

  return (
    <ToolPopover
      app={app}
      options={options}
      activeTool={activeTool}
      defaultOption={lastUsedGenericShape}
      className={clsx("Shape", className)}
      popoverClassName={clsx("generic-shape-picker", popoverClassName, {
        "generic-shape-picker--mobile": popoverSide === "bottom",
      })}
      popoverSide={popoverSide}
      namePrefix="genericShape"
      title={capitalizeString(t("toolBar.closedShapes"))}
      data-testid="toolbar-generic-shape"
      onToolChange={handleToolChange}
      displayedOption={displayedOption}
      fillable={isGenericClosedShapeType(activeTool.type)}
    />
  );
};

export const setLastUsedGenericShapeIfNeeded = (
  type: string,
  setAppState: React.Component<any, AppState>["setState"],
): type is GenericClosedShapeType => {
  if (!isGenericClosedShapeType(type)) {
    return false;
  }

  setAppState({ lastUsedGenericShape: type });
  return true;
};
