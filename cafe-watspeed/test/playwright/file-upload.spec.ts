import { test, expect, type APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// Multer's uploadFileFilter checks only the file extension, not actual content.
// These buffers carry the correct magic bytes for realism but the extension is what gates acceptance.
const PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108020000' +
    '00907753de0000000c4944415408d763f8cfc0000000020001e221bc' +
    '330000000049454e44ae426082',
  'hex',
); // 1×1 white PNG
const GIF = Buffer.from(
  '47494638396101000100800000ffffff00000021f90400000000002c000000000100010000020244003b',
  'hex',
); // 1×1 GIF

const upload = (
  request: APIRequestContext,
  name: string,
  mimeType: string,
  buffer: Buffer,
  field = 'file',
) =>
  request.post('/files/upload', {
    multipart: { [field]: { name, mimeType, buffer } },
  });

test.describe('POST /files/upload', () => {
  test.afterEach(() => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (fs.existsSync(uploadDir)) {
      fs.readdirSync(uploadDir).forEach((f) => fs.unlinkSync(path.join(uploadDir, f)));
    }
  });

  // ── Accepted extensions ──────────────────────────────────────────────────

  test('should upload .png and return 201 with correct response shape', async ({ request }) => {
    const res = await upload(request, 'photo.png', 'image/png', PNG);

    expect(res.status()).toBe(201);
    const body = (await res.json()) as { message: string; filename: string };
    expect(body.message).toBe('File uploaded successfully');
    expect(body.filename).toMatch(/^\d+-\d+\.png$/);

    // Verify the file was actually written to disk with the reported filename
    const uploadDir = path.join(process.cwd(), 'uploads');
    expect(fs.existsSync(path.join(uploadDir, body.filename))).toBe(true);
  });

  test('should upload .jpg and return 201', async ({ request }) => {
    const res = await upload(request, 'photo.jpg', 'image/jpeg', PNG);

    expect(res.status()).toBe(201);
    const body = (await res.json()) as { filename: string };
    expect(body.filename).toMatch(/\.jpg$/);
  });

  test('should upload .jpeg and return 201', async ({ request }) => {
    const res = await upload(request, 'photo.jpeg', 'image/jpeg', PNG);
    expect(res.status()).toBe(201);
  });

  test('should upload .gif and return 201', async ({ request }) => {
    const res = await upload(request, 'animation.gif', 'image/gif', GIF);
    expect(res.status()).toBe(201);
  });

  test('should accept uppercase extension (.PNG)', async ({ request }) => {
    const res = await upload(request, 'PHOTO.PNG', 'image/png', PNG);

    expect(res.status()).toBe(201);
    const body = (await res.json()) as { filename: string };
    expect(body.filename).toMatch(/\.PNG$/);
  });

  // ── Rejected files ───────────────────────────────────────────────────────

  test('should return 400 for .txt file', async ({ request }) => {
    const res = await upload(request, 'doc.txt', 'text/plain', Buffer.from('hello'));
    expect(res.status()).toBe(400);
  });

  test('should return 400 for .pdf file', async ({ request }) => {
    const res = await upload(request, 'report.pdf', 'application/pdf', Buffer.from('%PDF-'));
    expect(res.status()).toBe(400);
  });

  test('should return 400 when no file is provided', async ({ request }) => {
    const res = await request.post('/files/upload');
    expect(res.status()).toBe(400);
  });

  test('should return 400 when wrong form field name is used', async ({ request }) => {
    // Server expects the field to be named "file"; any other name is treated as missing
    const res = await upload(request, 'photo.png', 'image/png', PNG, 'image');
    expect(res.status()).toBe(400);
  });

  // ── Filename uniqueness ──────────────────────────────────────────────────

  test('should generate unique filenames for concurrent uploads of the same file', async ({
    request,
  }) => {
    const [res1, res2] = await Promise.all([
      upload(request, 'photo.png', 'image/png', PNG),
      upload(request, 'photo.png', 'image/png', PNG),
    ]);

    const body1 = (await res1.json()) as { filename: string };
    const body2 = (await res2.json()) as { filename: string };
    expect(body1.filename).not.toBe(body2.filename);
  });
});
