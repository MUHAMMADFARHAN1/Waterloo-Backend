# Cash Register

A lightweight Express service that provides mocked transaction data for [Cafe WatSPEED](../cafe-watspeed) stores. The cafe-watspeed backend polls this service periodically to determine each store's busyness level.

## Setup

```bash
npm install
```

## Running

```bash
npm start
```

The server runs on port **3001**.

## Testing

```bash
npm test
```

All tests live in `test/`:

| File | What it tests |
|------|---------------|
| `generateRandomTransactions.spec.ts` | Pure function — time range, amount range, max count |
| `transactions.spec.ts` | HTTP handler — parameter validation and response shape |

## API

### GET /transactions

Returns a list of mocked transactions for a given store within a time range.

**Query parameters**

| Parameter   | Type   | Description                              |
|-------------|--------|------------------------------------------|
| `storeId`   | string | The ID of the store                      |
| `startTime` | number | Start of the time range (Unix timestamp) |
| `endTime`   | number | End of the time range (Unix timestamp)   |

**Example request**

```
GET /transactions?storeId=store_1&startTime=1713225600000&endTime=1713312000000
```

**Example response**

```json
{
  "transactions": [
    { "time": 1713250423000, "amount": 18 },
    { "time": 1713267891000, "amount": 27 },
    { "time": 1713298102000, "amount": 11 }
  ]
}
```

**Error responses**

| Status | Reason                                  |
|--------|-----------------------------------------|
| `400`  | Missing `storeId`, `startTime`, or `endTime` |
| `400`  | `startTime` or `endTime` is not a number |
| `400`  | `startTime` is greater than `endTime`   |
