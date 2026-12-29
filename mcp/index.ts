import { handleMcpPayload } from './core';

const API_BASE_URL = process.env.ABYSS_API_URL || 'http://localhost:3000';

let rawBuffer = Buffer.alloc(0);
let useContentLengthFraming = false;

const writeMessage = (msg: unknown) => {
  const json = JSON.stringify(msg);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
};

const dispatchRawJson = async (jsonStr: string) => {
  const trimmed = jsonStr.trim();
  if (!trimmed) return;

  let parsed: any;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err: any) {
    writeMessage({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: `Parse error: ${err?.message || 'Invalid JSON'}` },
    });
    return;
  }

  const response = await handleMcpPayload(parsed, API_BASE_URL);
  if (response !== null) {
    writeMessage(response);
  }
};

const processBuffer = () => {
  while (rawBuffer.length > 0) {
    const preview = rawBuffer.subarray(0, Math.min(rawBuffer.length, 64)).toString('utf8');

    // Suporte híbrido: Content-Length (LSP-style) ou NDJSON (padrão MCP stdio)
    if (/^Content-Length:/i.test(preview)) {
      useContentLengthFraming = true;
      const headerEnd = rawBuffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;

      const headerStr = rawBuffer.subarray(0, headerEnd).toString('utf8');
      const match = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        rawBuffer = rawBuffer.subarray(headerEnd + 4);
        continue;
      }

      const contentLength = parseInt(match[1], 10);
      const bodyStart = headerEnd + 4;
      if (rawBuffer.length < bodyStart + contentLength) return;

      const bodyStr = rawBuffer.subarray(bodyStart, bodyStart + contentLength).toString('utf8');
      rawBuffer = rawBuffer.subarray(bodyStart + contentLength);
      void dispatchRawJson(bodyStr);
    } else {
      const newlineIdx = rawBuffer.indexOf('\n');
      if (newlineIdx === -1) return;

      const lineStr = rawBuffer.subarray(0, newlineIdx).toString('utf8');
      rawBuffer = rawBuffer.subarray(newlineIdx + 1);
      void dispatchRawJson(lineStr);
    }
  }
};

process.stdin.on('data', (chunk: Buffer) => {
  rawBuffer = Buffer.concat([rawBuffer, chunk]);
  processBuffer();
});

process.stdin.on('end', () => {
  process.exit(0);
});

console.error(`[ABYSS MCP STDIO] Iniciado — consumindo Swagger API em ${API_BASE_URL}`);
