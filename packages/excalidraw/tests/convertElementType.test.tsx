import React from "react";

import { newElement } from "@excalidraw/element";

import { Excalidraw } from "../index";
import { convertElementTypes } from "../components/ConvertElementTypePopup";

import { API } from "./helpers/api";
import { act, render } from "./test-utils";

const { h } = window;

describe("convertElementTypes()", () => {
  it("converts rectangle to triangle without redraw metadata loss", async () => {
    await render(<Excalidraw />);
    const rectangle = API.createElement({
      type: "rectangle",
      x: 10,
      y: 20,
      width: 100,
      height: 80,
      strokeColor: "#000000",
      backgroundColor: "#ffc9c9",
    });

    act(() => {
      h.app.scene.insertElement(rectangle);
      h.app.setState({
        selectedElementIds: { [rectangle.id]: true },
      });
    });

    act(() => {
      convertElementTypes(h.app, {
        conversionType: "generic",
        nextType: "triangle",
      });
    });

    const converted = h.app.scene.getNonDeletedElementsMap().get(rectangle.id)!;
    expect(converted.type).toBe("triangle");
    expect(converted.width).toBe(100);
    expect(converted.height).toBe(80);
    expect(converted.backgroundColor).toBe("#ffc9c9");
  });

  it("cycles through the expanded closed-shape family", async () => {
    await render(<Excalidraw />);
    const star = newElement({
      type: "star",
      x: 0,
      y: 0,
      width: 120,
      height: 120,
    });

    act(() => {
      h.app.scene.insertElement(star);
      h.app.setState({
        selectedElementIds: { [star.id]: true },
      });
    });

    act(() => {
      convertElementTypes(h.app, {
        conversionType: "generic",
        direction: "right",
      });
    });

    const converted = h.app.scene.getNonDeletedElementsMap().get(star.id)!;
    expect(converted.type).toBe("rectangle");
  });
});
