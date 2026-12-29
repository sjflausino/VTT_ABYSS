import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import {
  PORT,
  JSON_BODY_LIMIT,
  SOCKET_MAX_HTTP_BUFFER_SIZE,
  PUBLIC_DIR,
  DIST_DIR,
  UPLOADS_DIR,
  ensureServerDirectories,
} from './config';
import { initDB } from './db';
import { setIo } from './realtime';
import { registerSwaggerRoutes } from './swagger';
import { registerMcpRoutes } from '../mcp/http';
import apiRouter from './routes';
import { registerSocketHandlers } from './sockets';
import { errorHandler } from './middlewares/errorHandler';
import { syncAllRevealedNpcTokens } from './services/journalService';

ensureServerDirectories();

const serverApp = express();
serverApp.use(cors({ exposedHeaders: ['Mcp-Session-Id'] }));
serverApp.use(express.json({ limit: JSON_BODY_LIMIT }));
serverApp.use(express.urlencoded({ limit: JSON_BODY_LIMIT, extended: true }));

// Arquivos estáticos: Mapas e Uploads
serverApp.use('/mapas', express.static(path.join(PUBLIC_DIR, 'mapas')));
serverApp.use('/mapas', express.static(path.join(DIST_DIR, 'mapas')));
serverApp.use('/uploads', express.static(UPLOADS_DIR));
serverApp.use('/uploads', express.static(path.join(DIST_DIR, 'uploads')));

// Documentação OpenAPI 3.0 / Swagger (/api/docs, /swagger, /api/openapi.json)
registerSwaggerRoutes(serverApp);

// Servidor MCP alimentado pelo Swagger (/mcp, /mcp/sse, /mcp/info)
registerMcpRoutes(serverApp, () => `http://localhost:${PORT}`);

// Rotas REST da aplicação (/api/*) + Tratamento centralizado de erros
serverApp.use('/api', apiRouter);
serverApp.use(errorHandler);

// Servidor HTTP + Socket.io
const httpServer = createServer(serverApp);
const io = new Server(httpServer, {
  cors: { origin: '*' },
  maxHttpBufferSize: SOCKET_MAX_HTTP_BUFFER_SIZE,
});
setIo(io);
registerSocketHandlers(io);

// Inicialização do banco SQLite ativo e sincronização de tokens de NPCs revelados
initDB();
syncAllRevealedNpcTokens();

httpServer.listen(PORT, () => {
  console.log(`[ABYSS SERVER] Rodando na porta ${PORT}`);
  console.log(`[ABYSS SERVER] Swagger UI disponível em http://localhost:${PORT}/api/docs (ou /swagger)`);
  console.log(`[ABYSS SERVER] MCP Server disponível em http://localhost:${PORT}/mcp (info: /mcp/info)`);
});
