import { test, expect } from '@playwright/test';

test.describe('Order API (Playwright)', () => {
  let orderId: number;

  test('should create order', async ({ request }) => {
    const res = await request.post('/order', {
      data: {
        shopId: 1,
        items: [{ type: 'Regular', size: 'Medium' }],
        pickupTime: '10:30',
      },
    });

    expect(res.status()).toBe(201);

    const body = await res.json();
    expect(body.id).toBeDefined();
    expect(body.items.length).toBe(1);

    orderId = body.id;
  });

  test('should modify order item', async ({ request }) => {
    const res = await request.patch(`/order/modify/${orderId}/items/0`, {
      data: {
        type: 'Americano',
        size: 'Large',
      },
    });

    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.items[0].type).toBe('Americano');
  });

  test('should cancel order', async ({ request }) => {
    const res = await request.post(`/order/cancel/${orderId}`);

    expect(res.status()).toBe(201);

    const body = await res.json();
    expect(body.status).toBe('CANCELLED');
  });

  test('should export Excel file', async ({ request }) => {
    const res = await request.get('/order/export', {
      params: {
        startDate: '2020-01-01',
        endDate: '2100-01-01',
      },
    });

    expect(res.status()).toBe(200);

    const headers = res.headers();

    expect(headers['content-type']).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    expect(headers['content-disposition']).toContain('attachment');

    // Playwright can read buffer directly
    const buffer = await res.body();
    expect(buffer.length).toBeGreaterThan(0);
  });

  test('should reject invalid coffee type', async ({ request }) => {
    const res = await request.post('/order', {
      data: {
        shopId: 1,
        items: [{ type: 'INVALID', size: 'Medium' }],
        pickupTime: '10:30',
      },
    });

    expect(res.status()).toBe(400);
  });

  test('should return 404 for non-existent order', async ({ request }) => {
    const res = await request.patch('/order/modify/999', {
      data: {
        items: [{ type: 'Espresso', size: 'Large' }],
      },
    });

    expect(res.status()).toBe(404);
  });

  test('should return 400 if export params missing', async ({ request }) => {
    const res = await request.get('/order/export');

    expect(res.status()).toBe(400);
  });

  test('full order flow', async ({ request }) => {
    const create = await request.post('/order', {
      data: {
        shopId: 1,
        items: [{ type: 'Regular', size: 'Medium' }],
        pickupTime: '10:30',
      },
    });
  
    const order = await create.json();
    const id = order.id;
  
    const modify = await request.patch(`/order/modify/${id}/items/0`, {
      data: { type: 'Americano', size: 'Large' },
    });
  
    expect(modify.status()).toBe(200);
  
    const cancel = await request.post(`/order/cancel/${id}`);
    expect(cancel.status()).toBe(201);
  });


    test('should export valid Excel file with data', async ({ request }) => {
    // 1. Create order (so export has data)
    await request.post('/order', {
        data: {
        shopId: 1,
        items: [{ type: 'Regular', size: 'Medium' }],
        pickupTime: '10:30',
        },
    });

    // 2. Call export
    const res = await request.get('/order/export', {
        params: {
        startDate: '2020-01-01',
        endDate: '2100-01-01',
        },
    });

    expect(res.status()).toBe(200);

    const headers = res.headers();

    // Content-Type
    expect(headers['content-type']).toContain(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    // File download header
    expect(headers['content-disposition']).toContain('attachment');

    // Filename check (optional but strong)
    expect(headers['content-disposition']).toContain('orders_');

    // Buffer check (this is key!)
    const buffer = await res.body();
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(100); // stronger than just >0
    });


});

