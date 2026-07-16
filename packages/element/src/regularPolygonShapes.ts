import {
  curve,
  curveCatmullRomCubicApproxPoints,
  curveOffsetPoints,
  lineSegment,
  pointFrom,
  pointRotateRads,
  type GlobalPoint,
  type LocalPoint,
} from "@excalidraw/math";

import type { Curve, LineSegment } from "@excalidraw/math";

import { getCornerRadius } from "./utils";

import type {
  ExcalidrawDiamondElement,
  ExcalidrawHexagonElement,
  ExcalidrawRegularPolygonElement,
  ExcalidrawStarElement,
  ExcalidrawTriangleElement,
} from "./types";

export type RegularPolygonElementType = ExcalidrawRegularPolygonElement["type"];

export const isRegularPolygonElementType = (
  type: string,
): type is RegularPolygonElementType =>
  type === "triangle" || type === "hexagon" || type === "star";

export const isRegularPolygonElement = (element: {
  type: string;
}): element is ExcalidrawRegularPolygonElement =>
  isRegularPolygonElementType(element.type);

export const isPolygonLikeElement = (element: {
  type: string;
}): element is ExcalidrawDiamondElement | ExcalidrawRegularPolygonElement =>
  element.type === "diamond" || isRegularPolygonElement(element);

const ensurePositive = (value: number) => Math.max(value, 1);

export const getTriangleLocalPoints = (
  width: number,
  height: number,
): LocalPoint[] => {
  const w = ensurePositive(width);
  const h = ensurePositive(height);
  return [
    pointFrom<LocalPoint>(w / 2, 0),
    pointFrom<LocalPoint>(w, h),
    pointFrom<LocalPoint>(0, h),
  ];
};

export const getHexagonLocalPoints = (
  width: number,
  height: number,
): LocalPoint[] => {
  const w = ensurePositive(width);
  const h = ensurePositive(height);
  const cx = w / 2;
  const cy = h / 2;
  const rx = w / 2;
  const ry = h / 2;
  const points: LocalPoint[] = [];

  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    points.push(
      pointFrom<LocalPoint>(
        cx + rx * Math.cos(angle),
        cy + ry * Math.sin(angle),
      ),
    );
  }

  return points;
};

export const getStarLocalPoints = (
  width: number,
  height: number,
): LocalPoint[] => {
  const w = ensurePositive(width);
  const h = ensurePositive(height);
  const cx = w / 2;
  const cy = h / 2;
  const outerRx = w / 2;
  const outerRy = h / 2;
  const innerRx = outerRx * 0.38;
  const innerRy = outerRy * 0.38;
  const points: LocalPoint[] = [];

  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const isOuter = i % 2 === 0;
    const rx = isOuter ? outerRx : innerRx;
    const ry = isOuter ? outerRy : innerRy;
    points.push(
      pointFrom<LocalPoint>(
        cx + rx * Math.cos(angle),
        cy + ry * Math.sin(angle),
      ),
    );
  }

  return points;
};

export const getRegularPolygonLocalPoints = (
  element:
    | ExcalidrawTriangleElement
    | ExcalidrawHexagonElement
    | ExcalidrawStarElement,
): LocalPoint[] => {
  switch (element.type) {
    case "triangle":
      return getTriangleLocalPoints(element.width, element.height);
    case "hexagon":
      return getHexagonLocalPoints(element.width, element.height);
    case "star":
      return getStarLocalPoints(element.width, element.height);
  }
};

export const getRegularPolygonGlobalPoints = (
  element:
    | ExcalidrawTriangleElement
    | ExcalidrawHexagonElement
    | ExcalidrawStarElement,
): GlobalPoint[] => {
  const center = pointFrom<GlobalPoint>(
    element.x + element.width / 2,
    element.y + element.height / 2,
  );

  return getRegularPolygonLocalPoints(element).map((point) =>
    pointRotateRads(
      pointFrom<GlobalPoint>(element.x + point[0], element.y + point[1]),
      center,
      element.angle,
    ),
  );
};

export const getRotatedPolygonBounds = (
  points: GlobalPoint[],
): [number, number, number, number] => {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

const isConvexCorner = (
  prev: LocalPoint,
  current: LocalPoint,
  next: LocalPoint,
) => {
  const cross =
    (current[0] - prev[0]) * (next[1] - current[1]) -
    (current[1] - prev[1]) * (next[0] - current[0]);
  return cross < 0;
};

const getRegularPolygonBaseCorners = (
  element: ExcalidrawRegularPolygonElement,
): Curve<GlobalPoint>[] => {
  const points = getRegularPolygonLocalPoints(element);
  const count = points.length;
  const corners: Curve<GlobalPoint>[] = [];

  for (let i = 0; i < count; i++) {
    const prev = points[(i - 1 + count) % count];
    const current = points[i];
    const next = points[(i + 1) % count];

    const prevGlobal = pointFrom<GlobalPoint>(
      element.x + prev[0],
      element.y + prev[1],
    );
    const currentGlobal = pointFrom<GlobalPoint>(
      element.x + current[0],
      element.y + current[1],
    );
    const nextGlobal = pointFrom<GlobalPoint>(
      element.x + next[0],
      element.y + next[1],
    );

    if (!element.roundness || !isConvexCorner(prev, current, next)) {
      corners.push(curve(prevGlobal, currentGlobal, currentGlobal, nextGlobal));
      continue;
    }

    const prevEdgeLength = Math.hypot(
      current[0] - prev[0],
      current[1] - prev[1],
    );
    const nextEdgeLength = Math.hypot(
      next[0] - current[0],
      next[1] - current[1],
    );
    const radius = Math.min(
      getCornerRadius(Math.min(prevEdgeLength, nextEdgeLength) / 2, element),
      prevEdgeLength / 2,
      nextEdgeLength / 2,
    );

    const prevVector = [
      (current[0] - prev[0]) / prevEdgeLength,
      (current[1] - prev[1]) / prevEdgeLength,
    ];
    const nextVector = [
      (next[0] - current[0]) / nextEdgeLength,
      (next[1] - current[1]) / nextEdgeLength,
    ];

    const start = pointFrom<GlobalPoint>(
      element.x + current[0] - prevVector[0] * radius,
      element.y + current[1] - prevVector[1] * radius,
    );
    const end = pointFrom<GlobalPoint>(
      element.x + current[0] + nextVector[0] * radius,
      element.y + current[1] + nextVector[1] * radius,
    );

    corners.push(curve(start, currentGlobal, currentGlobal, end));
  }

  return corners;
};

export const deconstructRegularPolygonElement = (
  element: ExcalidrawRegularPolygonElement,
  offset: number = 0,
): [LineSegment<GlobalPoint>[], Curve<GlobalPoint>[]] => {
  const baseCorners = getRegularPolygonBaseCorners(element);
  const corners = baseCorners.map(
    (corner) =>
      curveCatmullRomCubicApproxPoints(curveOffsetPoints(corner, offset))!,
  );

  const sides: LineSegment<GlobalPoint>[] = [];
  for (let i = 0; i < corners.length; i++) {
    const nextCorner = corners[(i + 1) % corners.length];
    sides.push(
      lineSegment(corners[i][corners[i].length - 1][3], nextCorner[0][0]),
    );
  }

  return [sides, corners.flat()];
};

export const buildRegularPolygonPath = (
  element: ExcalidrawRegularPolygonElement,
): string => {
  const points = getRegularPolygonLocalPoints(element);

  if (!element.roundness) {
    const pathPoints = points
      .map((point) => `${point[0]} ${point[1]}`)
      .join(" L ");
    return `M ${pathPoints} Z`;
  }

  const count = points.length;
  let path = "";

  for (let i = 0; i < count; i++) {
    const prev = points[(i - 1 + count) % count];
    const current = points[i];
    const next = points[(i + 1) % count];

    if (!isConvexCorner(prev, current, next)) {
      if (path === "") {
        path = `M ${current[0]} ${current[1]}`;
      } else {
        path += ` L ${current[0]} ${current[1]}`;
      }
      continue;
    }

    const prevEdgeLength = Math.hypot(
      current[0] - prev[0],
      current[1] - prev[1],
    );
    const nextEdgeLength = Math.hypot(
      next[0] - current[0],
      next[1] - current[1],
    );
    const radius = Math.min(
      getCornerRadius(Math.min(prevEdgeLength, nextEdgeLength) / 2, element),
      prevEdgeLength / 2,
      nextEdgeLength / 2,
    );

    const prevVector = [
      (current[0] - prev[0]) / prevEdgeLength,
      (current[1] - prev[1]) / prevEdgeLength,
    ];
    const nextVector = [
      (next[0] - current[0]) / nextEdgeLength,
      (next[1] - current[1]) / nextEdgeLength,
    ];

    const start = pointFrom<LocalPoint>(
      current[0] - prevVector[0] * radius,
      current[1] - prevVector[1] * radius,
    );
    const end = pointFrom<LocalPoint>(
      current[0] + nextVector[0] * radius,
      current[1] + nextVector[1] * radius,
    );

    if (path === "") {
      path = `M ${start[0]} ${start[1]}`;
    } else {
      path += ` L ${start[0]} ${start[1]}`;
    }

    path += ` Q ${current[0]} ${current[1]}, ${end[0]} ${end[1]}`;
  }

  return `${path} Z`;
};

export const getRegularPolygonBindingVertices = (
  element: ExcalidrawRegularPolygonElement,
): GlobalPoint[] => getRegularPolygonGlobalPoints(element);
