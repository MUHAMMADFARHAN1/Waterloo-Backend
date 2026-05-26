import { generateRandomTransactions } from "../index";

describe("generateRandomTransactions", () => {
  const startTime = 1000;
  const endTime = 2000;

  it("should return an array", () => {
    const result = generateRandomTransactions({ startTime, endTime });
    expect(Array.isArray(result)).toBe(true);
  });

  it("should generate transactions within time range", () => {
    const result = generateRandomTransactions({ startTime, endTime });

    result.forEach((tx) => {
      expect(tx.time).toBeGreaterThanOrEqual(startTime);
      expect(tx.time).toBeLessThanOrEqual(endTime);
    });
  });

  it("should generate amounts within valid range", () => {
    const result = generateRandomTransactions({ startTime, endTime });

    result.forEach((tx) => {
      expect(tx.amount).toBeGreaterThanOrEqual(5);
      expect(tx.amount).toBeLessThanOrEqual(30);
    });
  });

  it("should not exceed max number of transactions", () => {
    const result = generateRandomTransactions({ startTime, endTime });
    expect(result.length).toBeLessThanOrEqual(10);
  });
});
