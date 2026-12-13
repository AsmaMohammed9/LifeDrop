import { describe, it, expect } from "vitest";
import { compatibleDonorGroups, distanceKm, lowStockCount } from "./blood";

describe("blood compatibility helper", () => {
  it("returns O negative as the only red-cell donor group for O negative recipient", () => {
    expect(compatibleDonorGroups("O-")).toEqual(["O-"]);
  });
  it("returns all listed groups for AB positive recipient", () => {
    expect(compatibleDonorGroups("AB+")).toHaveLength(8);
  });
});
describe("distance calculation", () => {
  it("returns zero for identical coordinates", () => {
    expect(distanceKm({latitude:22,longitude:57},{latitude:22,longitude:57})).toBe(0);
  });
});
describe("inventory calculation", () => {
  it("counts groups at or below their low stock threshold", () => {
    expect(lowStockCount([{units:2,lowStockThreshold:5},{units:9,lowStockThreshold:5},{units:5,lowStockThreshold:5}])).toBe(2);
  });
});
