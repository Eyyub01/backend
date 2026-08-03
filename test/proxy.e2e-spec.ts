import express from 'express';
import * as http from 'http';
import * as net from 'net';
import request from 'supertest';
import { RequestHandler } from 'express';

function createMockTarget(port: number): Promise<http.Server> {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const body: Buffer[] = [];
      req.on('data', (chunk: Buffer) => body.push(chunk));
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            proxied: true,
            method: req.method,
            url: req.url,
            body: body.length ? Buffer.concat(body).toString() : null,
          }),
        );
      });
    });
    server.on('error', reject);
    server.listen(port, () => resolve(server));
  });
}

function closeServer(server: http.Server): Promise<void> {
  return new Promise((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve())),
  );
}

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, () => {
      const addr = srv.address() as net.AddressInfo;
      srv.close(() => resolve(addr.port));
    });
    srv.on('error', reject);
  });
}

function makeProxy(targetPort: number): RequestHandler {
  return (req, res) => {
    const opts: http.RequestOptions = {
      hostname: 'localhost',
      port: targetPort,
      path: req.url,
      method: req.method,
      headers: req.headers,
    };
    const proxy = http.request(opts, (targetRes) => {
      res.writeHead(targetRes.statusCode ?? 200, targetRes.headers);
      targetRes.pipe(res);
    });
    proxy.on('error', () => res.status(502).end());
    req.pipe(proxy);
  };
}

describe('Proxy middleware (e2e)', () => {
  let server: http.Server;
  let mockTarget: http.Server;
  let targetPort: number;

  beforeAll(async () => {
    targetPort = await getFreePort();
    mockTarget = await createMockTarget(targetPort);

    const app = express();
    const proxy = makeProxy(targetPort);

    app.use('/exercises', proxy);
    app.use('/exercises/*splat', proxy);
    app.use('/experiments', proxy);
    app.use('/experiments/*splat', proxy);

    server = http.createServer(app);
  }, 15000);

  afterAll(async () => {
    if (mockTarget) await closeServer(mockTarget);
  });

  describe('/exercises', () => {
    it('GET /exercises/list is proxied', async () => {
      const res = await request(server).get('/exercises/list').expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('GET');
      expect(res.body.url).toMatch('/list');
    });

    it('POST /exercises/create is proxied with body', async () => {
      const res = await request(server)
        .post('/exercises/create')
        .send({ name: 'squat' })
        .expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('POST');
      expect(JSON.parse(res.body.body)).toEqual({ name: 'squat' });
    });

    it('PUT /exercises/1 is proxied', async () => {
      const res = await request(server)
        .put('/exercises/1')
        .send({ name: 'updated' })
        .expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('PUT');
    });

    it('DELETE /exercises/1 is proxied', async () => {
      const res = await request(server).delete('/exercises/1').expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('DELETE');
    });
  });

  describe('/experiments', () => {
    it('GET /experiments/list is proxied', async () => {
      const res = await request(server).get('/experiments/list').expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('GET');
      expect(res.body.url).toMatch('/list');
    });

    it('POST /experiments/create is proxied with body', async () => {
      const res = await request(server)
        .post('/experiments/create')
        .send({ title: 'trial-1' })
        .expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('POST');
      expect(JSON.parse(res.body.body)).toEqual({ title: 'trial-1' });
    });

    it('PATCH /experiments/1 is proxied', async () => {
      const res = await request(server)
        .patch('/experiments/1')
        .send({ status: 'active' })
        .expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('PATCH');
    });

    it('DELETE /experiments/1 is proxied', async () => {
      const res = await request(server).delete('/experiments/1').expect(200);
      expect(res.body.proxied).toBe(true);
      expect(res.body.method).toBe('DELETE');
    });
  });
});
