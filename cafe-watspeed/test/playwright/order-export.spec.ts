import { test, expect } from '@playwright/test';

test.describe('GET /order/export', () => {
  const today = new Date().toISOString().slice(0, 10);

  test('should return 400 when startDate is missing', async ({ request }) => {
    const res = await request.get('/order/export?endDate=2025-12-31');
    expect(res.status()).toBe(400);
  });

  test('should return 400 when endDate is missing', async ({ request }) => {
    const res = await request.get('/order/export?startDate=2025-01-01');
    expect(res.status()).toBe(400);
  });

  test('should return xlsx with correct content-type and attachment disposition', async ({
    request,
  }) => {
    const res = await request.get('/order/export', {
      params: { startDate: '2020-01-01', endDate: '2100-01-01' },
    });

    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    expect(res.headers()['content-disposition']).toContain('attachment');
  });

  test('should include date range and 9-digit local-time timestamp in filename', async ({
    request,
  }) => {
    const res = await request.get('/order/export', {
      params: { startDate: '2025-03-01', endDate: '2025-03-31' },
    });

    expect(res.status()).toBe(200);
    expect(res.headers()['content-disposition']).toMatch(
      /filename=orders_2025-03-01_to_2025-03-31_\d{9}\.xlsx/,
    );
  });

  test('should work when startDate equals endDate (same-day export)', async ({ request }) => {
    const res = await request.get('/order/export', {
      params: { startDate: today, endDate: today },
    });

    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
  });

  test('should accept all optional filters without error', async ({ request }) => {
    const res = await request.get('/order/export', {
      params: {
        startDate: today,
        endDate: today,
        productType: 'Regular',
        productSize: 'Small',
        shopId: 1,
      },
    });

    expect(res.status()).toBe(200);
  });

  test('should return unique filenames on consecutive exports of the same range', async ({
    request,
  }) => {
    const params = { startDate: '2025-01-01', endDate: '2025-01-31' };

    // Sequential with a small gap — parallel requests can share the same millisecond
    const res1 = await request.get('/order/export', { params });
    await new Promise((r) => setTimeout(r, 5));
    const res2 = await request.get('/order/export', { params });

    expect(res1.headers()['content-disposition']).not.toBe(res2.headers()['content-disposition']);
  });

  test('should include cancelled orders in the export', async ({ request }) => {
    // Create and immediately cancel an order
    const create = await request.post('/order', {
      data: { shopId: 1, items: [{ type: 'Regular', size: 'Medium' }], pickupTime: '10:30' },
    });
    const { id } = (await create.json()) as { id: number };
    await request.post(`/order/cancel/${id}`);

    // Export with a wide range that includes today
    const withData = await request.get('/order/export', {
      params: { startDate: '2020-01-01', endDate: '2100-01-01' },
    });
    const withDataSize = (await withData.body()).length;

    // Export a historical range guaranteed to have no orders (baseline = header rows only)
    const empty = await request.get('/order/export', {
      params: { startDate: '2000-01-01', endDate: '2000-12-31' },
    });
    const emptySize = (await empty.body()).length;

    // The file containing the cancelled order must be larger than the header-only file
    expect(withDataSize).toBeGreaterThan(emptySize);
  });
});
