import { createProxyMiddleware } from 'http-proxy-middleware';

export const exercisesProxy = createProxyMiddleware({
  target: 'http://localhost:3000',
  changeOrigin: true,
  pathRewrite: (path, req) => `/exercises${path === '/' ? '' : path}`,
});

export const experimentsProxy = createProxyMiddleware({
  target: 'http://localhost:3000',
  changeOrigin: true,
  pathRewrite: (path, req) => `/experiments${path === '/' ? '' : path}`,
});
