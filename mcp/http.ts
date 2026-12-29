import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { handleMcpPayload, loadSwaggerTools, MCP_SERVER_INFO } from './core';

interface SseSession {
  id: string;
  res: Response;
  createdAt: number;
}

export const registerMcpRoutes = (app: Express, resolveApiBaseUrl?: (req: Request) => string) => {
  const sseSessions = new Map<string, SseSession>();
  const streamableSessions = new Set<string>();

  const getApiUrl = (req: Request): string => {
    if (process.env.ABYSS_API_URL) {
      return process.env.ABYSS_API_URL;
    }
    if (resolveApiBaseUrl) {
      return resolveApiBaseUrl(req);
    }
    const protocol = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
    const host = req.headers.host || 'localhost:3000';
    return `${protocol}://${host}`;
  };

  // Endpoint informativo para inspeção rápida no navegador
  const serveInfo = async (req: Request, res: Response) => {
    const apiBase = getApiUrl(req);
    const { tools } = await loadSwaggerTools(apiBase);
    res.json({
      server: MCP_SERVER_INFO,
      status: 'online',
      swaggerSource: `${apiBase}/api/openapi.json`,
      transports: {
        streamableHttp: `${apiBase}/mcp`,
        sse: `${apiBase}/mcp/sse`,
        stdioCommand: 'npm run mcp',
      },
      toolsCount: tools.length,
      tools: tools.map((t) => ({
        name: t.name,
        method: t._metaHttp.method,
        path: t._metaHttp.pathTemplate,
        description: t.description,
      })),
    });
  };

  app.get('/mcp/info', serveInfo);

  // ==========================================================================
  // 1. MCP STREAMABLE HTTP TRANSPORT (POST /mcp, GET /mcp, DELETE /mcp)
  // ==========================================================================
  app.post('/mcp', async (req: Request, res: Response) => {
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');

    let sessionId = (req.headers['mcp-session-id'] as string) || '';
    const isInit =
      req.body?.method === 'initialize' ||
      (Array.isArray(req.body) && req.body.some((m: any) => m?.method === 'initialize'));

    if (isInit && !sessionId) {
      sessionId = crypto.randomUUID();
      streamableSessions.add(sessionId);
    }
    if (sessionId) {
      res.setHeader('Mcp-Session-Id', sessionId);
    }

    const rpcResponse = await handleMcpPayload(req.body, getApiUrl(req));
    if (rpcResponse === null) {
      res.status(202).end();
      return;
    }

    res.status(200).json(rpcResponse);
  });

  app.get('/mcp', async (req: Request, res: Response) => {
    const accept = String(req.headers.accept || '');
    if (!accept.includes('text/event-stream')) {
      await serveInfo(req, res);
      return;
    }

    const sessionId = (req.headers['mcp-session-id'] as string) || crypto.randomUUID();
    streamableSessions.add(sessionId);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Mcp-Session-Id', sessionId);
    res.flushHeaders?.();

    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25_000);

    req.on('close', () => {
      clearInterval(keepAlive);
    });
  });

  app.delete('/mcp', (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string;
    if (sessionId) {
      streamableSessions.delete(sessionId);
    }
    res.status(200).json({ closed: true });
  });

  // ==========================================================================
  // 2. MCP LEGACY HTTP + SSE TRANSPORT (GET /mcp/sse & POST /mcp/messages)
  // ==========================================================================
  app.get('/mcp/sse', (req: Request, res: Response) => {
    const sessionId = crypto.randomUUID();

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseSessions.set(sessionId, { id: sessionId, res, createdAt: Date.now() });
    res.write(`event: endpoint\ndata: /mcp/messages?sessionId=${sessionId}\n\n`);

    const keepAlive = setInterval(() => {
      res.write(': keepalive\n\n');
    }, 25_000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseSessions.delete(sessionId);
    });
  });

  app.post('/mcp/messages', async (req: Request, res: Response) => {
    const sessionId = String(req.query.sessionId || '');
    const session = sseSessions.get(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Sessão SSE MCP não encontrada ou expirada' });
      return;
    }

    const rpcResponse = await handleMcpPayload(req.body, getApiUrl(req));
    if (rpcResponse !== null) {
      session.res.write(`event: message\ndata: ${JSON.stringify(rpcResponse)}\n\n`);
    }
    res.status(202).json({ accepted: true });
  });
};

// Permite rodar o servidor MCP HTTP de forma standalone (`npm run mcp:http`)
const isDirectExecution =
  typeof require !== 'undefined' &&
  typeof module !== 'undefined' &&
  require.main === module;

if (isDirectExecution) {
  const standaloneApp = express();
  standaloneApp.use(cors({ exposedHeaders: ['Mcp-Session-Id'] }));
  standaloneApp.use(express.json({ limit: '50mb' }));

  const targetApiUrl = process.env.ABYSS_API_URL || 'http://localhost:3000';
  registerMcpRoutes(standaloneApp, () => targetApiUrl);

  const mcpPort = Number(process.env.MCP_PORT || 3001);
  standaloneApp.listen(mcpPort, () => {
    console.error(`[ABYSS MCP HTTP] Rodando em http://localhost:${mcpPort}/mcp (API alvo: ${targetApiUrl})`);
  });
}
