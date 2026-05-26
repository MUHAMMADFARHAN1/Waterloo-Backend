import express, { Request, Response } from "express";

const app = express();
const port = 3001;

interface TransactionQuery {
  storeId?: string;
  startTime?: string;
  endTime?: string;
}

/**
 * A single cash-register transaction.
 */
interface Transaction {
  /** Unix timestamp (ms) of the transaction. */
  time: number;
  /** Transaction amount in dollars. */
  amount: number;
}

/**
 * GET /transactions
 *
 * Returns a randomly generated list of transactions for a given store within
 * the specified time window. Simulates a real cash-register data feed.
 *
 * @query storeId   - Required. The store identifier (e.g., 'store_1').
 * @query startTime - Required. Start of the time window as a Unix timestamp (ms).
 * @query endTime   - Required. End of the time window as a Unix timestamp (ms).
 *
 * @returns 200 { transactions: Transaction[] } on success.
 * @returns 400 { error: string } if any parameter is missing or invalid.
 */
app.get(
  "/transactions",
  (req: Request<{}, {}, {}, TransactionQuery>, res: Response) => {
    const { storeId, startTime, endTime } = req.query;

    if (!storeId || startTime === undefined || endTime === undefined) {
      return res.status(400).json({
        error: "Missing required parameters: storeId, startTime, endTime",
      });
    }

    const start = Number(startTime);
    const end = Number(endTime);

    if (isNaN(start) || isNaN(end)) {
      return res
        .status(400)
        .json({ error: "startTime and endTime must be numbers" });
    }

    if (start > end) {
      return res
        .status(400)
        .json({ error: "startTime must not be greater than endTime" });
    }

    const transactions = generateRandomTransactions({
      startTime: start,
      endTime: end,
    });

    res.json({ transactions });
  },
);

const MAX_NUMBER_OF_TRANSACTIONS = 10;
const MAX_TRANSACTION_AMOUNT = 30;
const MIN_TRANSACTION_AMOUNT = 5;

/**
 * Generates a random list of transactions within the given time window.
 * Produces 0�10 transactions, each with a random timestamp and amount.
 *
 * @param startTime - Start of the time window as a Unix timestamp (ms).
 * @param endTime   - End of the time window as a Unix timestamp (ms).
 * @returns Array of randomly generated transactions.
 */
function generateRandomTransactions({
  startTime,
  endTime,
}: {
  startTime: number;
  endTime: number;
}): Transaction[] {
  const numTransactions = Math.round(
    Math.random() * MAX_NUMBER_OF_TRANSACTIONS,
  );

  const transactions: Transaction[] = [];
  for (let i = 0; i < numTransactions; i++) {
    const randomTimeOfTransaction =
      Math.round((endTime - startTime) * Math.random()) + startTime;
    const randomTransactionAmount =
      Math.round(
        (MAX_TRANSACTION_AMOUNT - MIN_TRANSACTION_AMOUNT) * Math.random(),
      ) + MIN_TRANSACTION_AMOUNT;

    transactions.push({
      time: randomTimeOfTransaction,
      amount: randomTransactionAmount,
    });
  }

  return transactions;
}

if (require.main === module) {
  app.listen(port, () => {
    console.log("cash register initialized");
  });
}

export { app, generateRandomTransactions };
export default app;
