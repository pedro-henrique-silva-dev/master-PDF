import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../presentation/app';
import { loadConfig } from '../shared/config';
import { createLogger } from '../shared/logger';
import { createPdf } from '../test-utils';

let app: Express;
let pdf: Buffer;

beforeAll(async () => {
  const env = loadConfig();
  env.NODE_ENV = 'test';
  env.RATE_LIMIT_MAX = 1000;
  app = createApp(env, createLogger(env));
  pdf = await createPdf(3);
});

describe('API', () => {
  it('GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/pdf/merge junta PDFs', async () => {
    const res = await request(app)
      .post('/api/pdf/merge')
      .attach('files', pdf, 'a.pdf')
      .attach('files', pdf, 'b.pdf');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.body.length || res.headers['content-length']).toBeTruthy();
  });

  it('rejeita arquivo que não é PDF', async () => {
    const res = await request(app)
      .post('/api/pdf/merge')
      .attach('files', Buffer.from('não é pdf'), 'fake.pdf')
      .attach('files', pdf, 'b.pdf');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/pdf/split divide', async () => {
    const res = await request(app)
      .post('/api/pdf/split')
      .attach('file', pdf, 'doc.pdf')
      .field('mode', 'every')
      .field('pagesPerFile', '2');
    expect([200]).toContain(res.status);
    expect(res.headers['content-type']).toMatch(/zip|pdf/);
  });

  it('POST /api/pdf/watermark sem texto falha', async () => {
    const res = await request(app)
      .post('/api/pdf/watermark')
      .attach('file', pdf, 'doc.pdf');
    expect(res.status).toBe(400);
  });

  it('rota inexistente retorna 404 padronizado', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
