import { act, fireEvent, queries, buildQueries } from "@testing-library/react";

import { TOOL_TYPE } from "@excalidraw/common";

import type { ToolType } from "@excalidraw/excalidraw/types";

const GENERIC_CLOSED_SHAPE_TOOLS = new Set<ToolType>([
  "rectangle",
  "diamond",
  "ellipse",
  "triangle",
  "hexagon",
  "star",
]);

const openGenericShapePicker = (container: HTMLElement) => {
  const triggers = queries.queryAllByTestId(container, "toolbar-generic-shape");
  if (triggers.length > 0) {
    act(() => {
      fireEvent.pointerDown(triggers[0]);
    });
  }
};

const _getAllByToolName = (container: HTMLElement, tool: ToolType | "lock") => {
  const toolTitle = tool === "lock" ? "lock" : TOOL_TYPE[tool];
  let elements = queries.queryAllByTestId(container, `toolbar-${toolTitle}`);

  if (
    elements.length === 0 &&
    tool !== "lock" &&
    GENERIC_CLOSED_SHAPE_TOOLS.has(tool)
  ) {
    openGenericShapePicker(container);
    elements = queries.queryAllByTestId(container, `toolbar-${toolTitle}`);
  }

  return elements;
};

const getMultipleError = (_container: any, tool: any) =>
  `Found multiple elements with tool name: ${tool}`;
const getMissingError = (_container: any, tool: any) =>
  `Unable to find an element with tool name: ${tool}`;

export const [
  queryByToolName,
  getAllByToolName,
  getByToolName,
  findAllByToolName,
  findByToolName,
] = buildQueries<(ToolType | "lock")[]>(
  _getAllByToolName,
  getMultipleError,
  getMissingError,
);
