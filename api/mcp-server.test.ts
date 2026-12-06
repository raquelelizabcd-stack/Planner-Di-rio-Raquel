import { jest, it, expect } from '@jest/globals';
const securityMiddleware = jest.fn(async () => true);
jest.unstable_mockModule('../src/agents/seguranca/SecurityMiddleware', () => ({ securityMiddleware }));
const { default: handler } = await import('./mcp-server');

it.each(['/mcp/metrics', '/mcp/renew-token'])('legacy endpoint %s never reports success or invented data', async url => {
  const res: any = { setHeader: jest.fn(), status: jest.fn(() => res), json: jest.fn(() => res) };
  await handler({ method: 'POST', url } as any, res);
  expect(res.status).toHaveBeenCalledWith(501);
  expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false, error: 'NOT_IMPLEMENTED' }));
});
it('does not advertise MCP tools or compatible protocol', async () => {
  const res: any = { setHeader: jest.fn(), status: jest.fn(() => res), json: jest.fn(() => res) };
  await handler({ method: 'GET', url: '/mcp/context' } as any, res);
  expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ mcpCompatible: false, capabilities: {} }));
});
