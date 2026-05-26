import request from "supertest";
import { app } from "../index";

describe("GET /transactions", () => {
  describe("parameter validation", () => {
    it("returns 400 when all parameters are missing", async () => {
      const response = await request(app).get("/transactions");
      expect(response.status).toBe(400);
      expect(response.body.error).toContain("Missing required parameters");
    });

    it("returns 400 when storeId is missing", async () => {
      const now = Date.now();
      const response = await request(app)
        .get("/transactions")
        .query({ startTime: now - 1000, endTime: now });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain("storeId");
    });

    it("returns 400 when startTime is missing", async () => {
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", endTime: Date.now() });
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("returns 400 when endTime is missing", async () => {
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", startTime: Date.now() - 1000 });
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("returns 400 when startTime is not a number", async () => {
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", startTime: "abc", endTime: Date.now() });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain("must be numbers");
    });

    it("returns 400 when endTime is not a number", async () => {
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", startTime: Date.now() - 1000, endTime: "xyz" });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain("must be numbers");
    });

    it("returns 400 when startTime is greater than endTime", async () => {
      const now = Date.now();
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", startTime: now, endTime: now - 1000 });
      expect(response.status).toBe(400);
      expect(response.body.error).toContain("must not be greater");
    });
  });

  describe("successful response", () => {
    it("returns 200 with a transactions array", async () => {
      const now = Date.now();
      const response = await request(app)
        .get("/transactions")
        .query({ storeId: "store_A", startTime: now - 60000, endTime: now });
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("transactions");
      expect(Array.isArray(response.body.transactions)).toBe(true);
    });

    it("returns transactions with the correct time and amount structure", async () => {
      const now = Date.now();
      const start = now - 60000;

      let transactions: { time: number; amount: number }[] = [];
      for (let attempt = 0; attempt < 10 && transactions.length === 0; attempt++) {
        const response = await request(app)
          .get("/transactions")
          .query({ storeId: "store_A", startTime: start, endTime: now });
        transactions = response.body.transactions;
      }

      transactions.forEach((tx) => {
        expect(typeof tx.time).toBe("number");
        expect(typeof tx.amount).toBe("number");
        expect(tx.time).toBeGreaterThanOrEqual(start);
        expect(tx.time).toBeLessThanOrEqual(now);
        expect(tx.amount).toBeGreaterThanOrEqual(5);
        expect(tx.amount).toBeLessThanOrEqual(30);
      });
    });

    it("accepts requests for different store IDs", async () => {
      const now = Date.now();
      for (const storeId of ["store_A", "store_B"]) {
        const response = await request(app)
          .get("/transactions")
          .query({ storeId, startTime: now - 1000, endTime: now });
        expect(response.status).toBe(200);
      }
    });

    it("returns at most 10 transactions", async () => {
      const now = Date.now();
      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .get("/transactions")
          .query({ storeId: "store_A", startTime: now - 60000, endTime: now });
        expect(response.body.transactions.length).toBeLessThanOrEqual(10);
      }
    });
  });
});
