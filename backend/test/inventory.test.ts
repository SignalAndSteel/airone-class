import { describe, expect, it } from "vitest";
import { availableMl, mlForLine, mlPerUnit, sellableUnits } from "../src/inventory/maths.js";

describe("oil maths", () => {
  it("adds the fill-loss allowance to each bottle", () => {
    expect(mlPerUnit(236.6, 2)).toBe(241.3);
    expect(mlPerUnit(473.2, 2)).toBe(482.7);
    expect(mlPerUnit(236.6, 0)).toBe(236.6);
  });

  it("5 L covers 20 eight-ounce or 10 sixteen-ounce bottles at 2% loss", () => {
    expect(sellableUnits(5000, 0, 236.6, 2)).toBe(20);
    expect(sellableUnits(5000, 0, 473.2, 2)).toBe(10);
  });

  it("without fill loss 5 L covers 21 eight-ounce bottles", () => {
    expect(sellableUnits(5000, 0, 236.6, 0)).toBe(21);
  });

  it("subtracts reserved oil before counting", () => {
    expect(availableMl(5000, 241.3)).toBe(4758.7);
    expect(sellableUnits(5000, 241.3, 236.6, 2)).toBe(19);
  });

  it("counts an exact fit as sellable and one tenth short as not", () => {
    expect(sellableUnits(241.3, 0, 236.6, 2)).toBe(1);
    expect(sellableUnits(241.2, 0, 236.6, 2)).toBe(0);
  });

  it("never returns a negative count", () => {
    expect(sellableUnits(100, 500, 236.6, 2)).toBe(0);
    expect(sellableUnits(-50, 0, 236.6, 2)).toBe(0);
  });

  it("multiplies lines without float drift", () => {
    expect(mlForLine(236.6, 3, 2)).toBe(723.9);
    expect(mlForLine(473.2, 7, 2)).toBe(3378.9);
  });
});
