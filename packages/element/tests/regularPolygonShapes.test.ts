import { describe, expect, it } from "vitest";

import { ROUNDNESS } from "@excalidraw/common";
import { pointFrom } from "@excalidraw/math";

import { newElement } from "../src/newElement";
import { isPointInElement } from "../src/collision";
import type {
  ExcalidrawStarElement,
  ExcalidrawTriangleElement,
} from "../src/types";
import {
  buildRegularPolygonPath,
  getHexagonLocalPoints,
  getRegularPolygonGlobalPoints,
  getRotatedPolygonBounds,
  getStarLocalPoints,
  getTriangleLocalPoints,
} from "../src/regularPolygonShapes";

describe("regularPolygonShapes", () => {
  it("generates expected triangle vertices", () => {
    expect(getTriangleLocalPoints(100, 80)).toEqual([
      pointFrom(50, 0),
      pointFrom(100, 80),
      pointFrom(0, 80),
    ]);
  });

  it("generates six hexagon vertices", () => {
    expect(getHexagonLocalPoints(120, 100)).toHaveLength(6);
  });

  it("generates ten star vertices", () => {
    expect(getStarLocalPoints(120, 120)).toHaveLength(10);
  });

  it("computes rotated bounds for triangle elements", () => {
    const triangle = newElement({
      type: "triangle",
      x: 0,
      y: 0,
      width: 100,
      height: 80,
    }) as ExcalidrawTriangleElement;

    const bounds = getRotatedPolygonBounds(
      getRegularPolygonGlobalPoints(triangle),
    );

    expect(bounds[0]).toBeCloseTo(0, 5);
    expect(bounds[1]).toBeCloseTo(0, 5);
    expect(bounds[2]).toBeCloseTo(100, 5);
    expect(bounds[3]).toBeCloseTo(80, 5);
  });

  it("builds closed paths for sharp and rounded stars", () => {
    const sharpStar = newElement({
      type: "star",
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      roundness: null,
    }) as ExcalidrawStarElement;
    const roundedStar = newElement({
      ...sharpStar,
      roundness: { type: ROUNDNESS.PROPORTIONAL_RADIUS },
    }) as ExcalidrawStarElement;

    expect(buildRegularPolygonPath(sharpStar)).toMatch(/Z$/);
    expect(buildRegularPolygonPath(roundedStar)).toMatch(/Z$/);
  });

  it("detects concave star interior and exterior points", () => {
    const star = newElement({
      type: "star",
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    }) as ExcalidrawStarElement;
    const elementsMap = new Map([[star.id, star]]);

    expect(isPointInElement(pointFrom(50, 50), star, elementsMap)).toBe(true);
    expect(isPointInElement(pointFrom(5, 5), star, elementsMap)).toBe(false);
  });
});
