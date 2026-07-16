import { KEYS } from "@excalidraw/common";

import {
  DiamondIcon,
  EllipseIcon,
  HexagonIcon,
  RectangleIcon,
  StarIcon,
  TriangleIcon,
} from "./icons";

import type { AppClassProperties } from "../types";

export const GENERIC_CLOSED_SHAPE_TOOLS = [
  {
    type: "rectangle",
    icon: RectangleIcon,
    key: KEYS.R,
    numericKey: KEYS["2"],
  },
  {
    type: "diamond",
    icon: DiamondIcon,
    key: KEYS.D,
    numericKey: KEYS["3"],
  },
  {
    type: "ellipse",
    icon: EllipseIcon,
    key: KEYS.O,
    numericKey: KEYS["4"],
  },
  {
    type: "triangle",
    icon: TriangleIcon,
    key: null,
    numericKey: null,
  },
  {
    type: "hexagon",
    icon: HexagonIcon,
    key: null,
    numericKey: null,
  },
  {
    type: "star",
    icon: StarIcon,
    key: null,
    numericKey: null,
  },
] as const;

export type GenericClosedShapeType =
  typeof GENERIC_CLOSED_SHAPE_TOOLS[number]["type"];

export const GENERIC_CLOSED_SHAPE_TYPES = new Set<GenericClosedShapeType>(
  GENERIC_CLOSED_SHAPE_TOOLS.map((tool) => tool.type),
);

export const isGenericClosedShapeType = (
  type: string,
): type is GenericClosedShapeType =>
  GENERIC_CLOSED_SHAPE_TYPES.has(type as GenericClosedShapeType);

export const getGenericClosedShapeTool = (type: GenericClosedShapeType) =>
  GENERIC_CLOSED_SHAPE_TOOLS.find((tool) => tool.type === type)!;

export const findGenericClosedShapeByKey = (
  key: string,
  app: AppClassProperties,
) => {
  const shape = GENERIC_CLOSED_SHAPE_TOOLS.find((tool) => {
    return (
      (tool.numericKey != null && key === tool.numericKey.toString()) ||
      (tool.key != null && tool.key === key)
    );
  });
  return shape?.type ?? null;
};
