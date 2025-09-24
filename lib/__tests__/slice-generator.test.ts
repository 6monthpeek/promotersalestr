import { formatSliceLabel, generateSlices } from "../slice-generator";

describe("slice generator helpers", () => {
  it("formats label with Turkish locale", () => {
    const start = new Date(Date.UTC(2025, 8, 1));
    const end = new Date(Date.UTC(2025, 8, 7));
    expect(formatSliceLabel(start, end)).toBe("1-7 Eylül 2025");
  });

  it("produces weekly slices followed by monthly total", () => {
    const slices = generateSlices(2025, 9);
    expect(slices.length).toBeGreaterThan(0);
    const lastSlice = slices[slices.length - 1];
    expect(lastSlice.type).toBe("monthly_total");
    slices.forEach((slice, index) => {
      expect(slice.order).toBe(index + 1);
      expect(slice.start instanceof Date).toBe(true);
      expect(slice.end instanceof Date).toBe(true);
      expect(slice.end.getTime()).toBeGreaterThanOrEqual(slice.start.getTime());
    });
  });
});
