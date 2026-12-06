import { VercelRequest, VercelResponse } from '@vercel/node';
import { securityMiddleware } from '../src/agents/seguranca/SecurityMiddleware';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Somente o administrador autorizado acessa; caso contrário o middleware já respondeu 403
  const autorizado = await securityMiddleware(req, res);
  if (!autorizado) return;

  const url = req.url || '';

  if (url.endsWith('/mcp/context')) {
    return res.status(200).json({ name: 'Planner — endpoint legado', mcpCompatible: false,
      capabilities: {}, message: 'Protocolo MCP e operações externas não estão implementados.' });
  }
  if (url.endsWith('/mcp/metrics') || url.endsWith('/mcp/renew-token')) {
    return res.status(501).json({ success: false, error: 'NOT_IMPLEMENTED',
      message: 'Operação indisponível. Nenhuma métrica foi coletada e nenhum token foi renovado.' });
  }

  return res.status(404).json({ error: "NOT_FOUND", message: "Endpoint do servidor MCP não encontrado." });
}

