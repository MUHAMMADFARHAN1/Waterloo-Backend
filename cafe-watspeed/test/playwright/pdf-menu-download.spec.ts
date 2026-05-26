import { test, expect } from '@playwright/test';

test.describe('GET /menu/download', () => {
  test('should return a valid PDF file with correct headers', async ({ request }) => {
    const response = await request.get('/menu/download');

    expect(response.status()).toBe(200);

    const headers = response.headers();
    expect(headers['content-type']).toContain('application/pdf');
    expect(headers['content-disposition']).toContain('attachment');
    expect(headers['content-disposition']).toContain('filename="Cafe-Menu.pdf"');

    const body = await response.body();
    expect(body.length).toBeGreaterThan(0);
    // All valid PDFs begin with the %PDF magic bytes
    expect(body.subarray(0, 4).toString()).toBe('%PDF');
  });
});
