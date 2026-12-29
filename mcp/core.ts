import { buildOpenApiSpec } from '../server/swagger';

export const MCP_SERVER_INFO = {
  name: 'abyss-vtt-mcp',
  version: '1.0.0',
};

const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, any>;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
  annotations?: {
    title?: string;
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
  // Metadados internos para execução HTTP na API REST do Swagger
  _metaHttp: {
    method: string;
    pathTemplate: string;
    pathParams: string[];
    queryParams: string[];
    hasJsonBody: boolean;
    usesBearerAuth: boolean;
  };
}

// Resolve $ref recursivamente e normaliza campos OpenAPI 3.0 para JSON Schema puro compatível com MCP
const resolveOpenApiSchema = (schema: any, rootSpec: any, seen = new Set<string>()): any => {
  if (!schema || typeof schema !== 'object') {
    return { type: 'string' };
  }

  if (typeof schema.$ref === 'string') {
    const refPath = schema.$ref;
    if (seen.has(refPath)) {
      return { type: 'object' };
    }
    const nextSeen = new Set(seen);
    nextSeen.add(refPath);

    const parts = refPath.replace(/^#\//, '').split('/');
    let target: any = rootSpec;
    for (const p of parts) {
      target = target?.[p];
    }
    if (!target) {
      return { type: 'object' };
    }
    return resolveOpenApiSchema(target, rootSpec, nextSeen);
  }

  const out: Record<string, any> = {};

  if (schema.type) {
    if (schema.nullable && typeof schema.type === 'string') {
      out.type = [schema.type, 'null'];
    } else {
      out.type = schema.type;
    }
  }
  if (schema.description) out.description = schema.description;
  if (Array.isArray(schema.enum)) out.enum = schema.enum;
  if (schema.default !== undefined) out.default = schema.default;

  if (schema.properties && typeof schema.properties === 'object') {
    out.type = out.type || 'object';
    out.properties = {};
    for (const [k, v] of Object.entries(schema.properties)) {
      out.properties[k] = resolveOpenApiSchema(v, rootSpec, seen);
    }
  }

  if (Array.isArray(schema.required) && schema.required.length > 0) {
    out.required = [...schema.required];
  }

  if (schema.items) {
    out.type = out.type || 'array';
    out.items = resolveOpenApiSchema(schema.items, rootSpec, seen);
  }

  if (schema.additionalProperties !== undefined) {
    out.additionalProperties =
      typeof schema.additionalProperties === 'object'
        ? resolveOpenApiSchema(schema.additionalProperties, rootSpec, seen)
        : Boolean(schema.additionalProperties);
  }

  return out;
};

const fallbackOperationId = (method: string, pathKey: string): string => {
  const clean = pathKey
    .replace(/^\/api\//, '')
    .replace(/\{([^}]+)\}/g, 'by_$1')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${method.toLowerCase()}_${clean}`;
};

export const compileToolsFromOpenApiSpec = (spec: any): McpToolDefinition[] => {
  const tools: McpToolDefinition[] = [];
  const paths = spec?.paths || {};

  for (const [pathTemplate, pathItem] of Object.entries<any>(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue;

    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      const op = pathItem[method];
      if (!op) continue;

      const upperMethod = method.toUpperCase();
      const name: string = op.operationId || fallbackOperationId(method, pathTemplate);
      const tagPrefix = Array.isArray(op.tags) && op.tags.length > 0 ? `[${op.tags[0]}] ` : '';
      const summary = op.summary || `${upperMethod} ${pathTemplate}`;
      const description = `${tagPrefix}${summary} (${upperMethod} ${pathTemplate})`;

      const properties: Record<string, any> = {};
      const requiredSet = new Set<string>();
      const pathParams: string[] = [];
      const queryParams: string[] = [];

      // 1. Parâmetros de Body (requestBody application/json)
      const jsonBodySchema = op.requestBody?.content?.['application/json']?.schema;
      const hasJsonBody = Boolean(jsonBodySchema);
      if (jsonBodySchema) {
        const resolvedBody = resolveOpenApiSchema(jsonBodySchema, spec);
        if (resolvedBody.properties && typeof resolvedBody.properties === 'object') {
          for (const [propName, propSchema] of Object.entries(resolvedBody.properties)) {
            properties[propName] = propSchema;
          }
          // Em POST exigimos os campos obrigatórios de criação; em PUT/PATCH permitimos atualização parcial
          if (upperMethod === 'POST' && Array.isArray(resolvedBody.required)) {
            for (const reqKey of resolvedBody.required) {
              requiredSet.add(reqKey);
            }
          }
        }
      }

      // 2. Parâmetros de Path e Query (sobrescrevem homônimos opcionais do body quando path param é obrigatório)
      const params = [
        ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
        ...(Array.isArray(op.parameters) ? op.parameters : []),
      ];

      for (const param of params) {
        if (!param?.name) continue;
        const paramSchema = resolveOpenApiSchema(param.schema || { type: 'string' }, spec);
        if (param.description && !paramSchema.description) {
          paramSchema.description = param.description;
        }
        properties[param.name] = paramSchema;

        if (param.in === 'path') {
          pathParams.push(param.name);
          requiredSet.add(param.name);
        } else if (param.in === 'query') {
          queryParams.push(param.name);
          if (param.required) {
            requiredSet.add(param.name);
          }
        }
      }

      // 3. Autenticação Bearer opcional para endpoints protegidos
      const usesBearerAuth = Array.isArray(op.security) && op.security.length > 0;
      if (usesBearerAuth) {
        properties.bearerToken = {
          type: 'string',
          description:
            'Token Bearer de sessão obtido em auth_login (opcional se ABYSS_API_TOKEN estiver definido no ambiente).',
        };
      }

      const inputSchema: McpToolDefinition['inputSchema'] = {
        type: 'object',
        properties,
      };
      if (requiredSet.size > 0) {
        inputSchema.required = Array.from(requiredSet);
      }

      tools.push({
        name,
        description,
        inputSchema,
        annotations: {
          title: summary,
          readOnlyHint: upperMethod === 'GET',
          destructiveHint: upperMethod === 'DELETE',
          idempotentHint: upperMethod === 'GET' || upperMethod === 'PUT' || upperMethod === 'DELETE',
          openWorldHint: false,
        },
        _metaHttp: {
          method: upperMethod,
          pathTemplate,
          pathParams,
          queryParams,
          hasJsonBody,
          usesBearerAuth,
        },
      });
    }
  }

  return tools;
};

let cachedSpec: { url: string; loadedAt: number; tools: McpToolDefinition[]; rawSpec: any } | null = null;

export const loadSwaggerTools = async (apiBaseUrl: string): Promise<{ tools: McpToolDefinition[]; rawSpec: any }> => {
  const normalizedBase = apiBaseUrl.replace(/\/+$/, '');
  if (cachedSpec && cachedSpec.url === normalizedBase && Date.now() - cachedSpec.loadedAt < 30_000) {
    return { tools: cachedSpec.tools, rawSpec: cachedSpec.rawSpec };
  }

  let rawSpec: any = null;
  try {
    const res = await fetch(`${normalizedBase}/api/openapi.json`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      rawSpec = await res.json();
    }
  } catch {
    // Fallback local imediato para a especificação OpenAPI compilada do código
  }

  if (!rawSpec) {
    rawSpec = buildOpenApiSpec(normalizedBase);
  }

  const tools = compileToolsFromOpenApiSpec(rawSpec);
  cachedSpec = {
    url: normalizedBase,
    loadedAt: Date.now(),
    tools,
    rawSpec,
  };
  return { tools, rawSpec };
};

export const executeSwaggerTool = async (
  toolName: string,
  rawArgs: Record<string, any> | undefined,
  apiBaseUrl: string
): Promise<{ content: Array<{ type: 'text'; text: string }>; isError?: boolean }> => {
  const normalizedBase = apiBaseUrl.replace(/\/+$/, '');
  const { tools } = await loadSwaggerTools(normalizedBase);
  const tool = tools.find((t) => t.name === toolName);

  if (!tool) {
    return {
      isError: true,
      content: [{ type: 'text', text: `Tool MCP desconhecida: "${toolName}".` }],
    };
  }

  const args = { ...(rawArgs || {}) };
  const { method, pathTemplate, pathParams, queryParams, hasJsonBody } = tool._metaHttp;

  // 1. Substituição de parâmetros de rota (/api/scenes/{id})
  let resolvedPath = pathTemplate;
  for (const pName of pathParams) {
    const val = args[pName];
    if (val === undefined || val === null || String(val).trim() === '') {
      return {
        isError: true,
        content: [{ type: 'text', text: `Parâmetro obrigatório de rota ausente: "${pName}".` }],
      };
    }
    resolvedPath = resolvedPath.replace(`{${pName}}`, encodeURIComponent(String(val)));
    delete args[pName];
  }

  // 2. Parâmetros de QueryString
  const searchParams = new URLSearchParams();
  for (const qName of queryParams) {
    if (args[qName] !== undefined && args[qName] !== null && args[qName] !== '') {
      searchParams.set(qName, String(args[qName]));
    }
    delete args[qName];
  }

  // 3. Cabeçalhos e Token Bearer
  const bearerToken = args.bearerToken || process.env.ABYSS_API_TOKEN || '';
  delete args.bearerToken;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const queryStr = searchParams.toString();
  const targetUrl = `${normalizedBase}${resolvedPath}${queryStr ? `?${queryStr}` : ''}`;

  const fetchInit: RequestInit = {
    method,
    headers,
  };

  if (hasJsonBody && method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    fetchInit.body = JSON.stringify(args);
  }

  try {
    const response = await fetch(targetUrl, fetchInit);
    const rawText = await response.text();
    let parsed: any = rawText;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // mantém texto bruto caso não seja JSON
    }

    const formatted = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);

    if (!response.ok) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Erro HTTP ${response.status} em ${method} ${resolvedPath}:\n${formatted}`,
          },
        ],
      };
    }

    return {
      content: [{ type: 'text', text: formatted }],
    };
  } catch (error: any) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Falha ao conectar à API REST do Abyss VTT em ${targetUrl}: ${
            error?.message || String(error)
          }. Certifique-se de que o servidor está rodando (npm run dev).`,
        },
      ],
    };
  }
};

// ===================== MCP RESOURCES (LEITURA DIRETA VIA API SWAGGER) =====================
const MCP_RESOURCES = [
  {
    uri: 'abyss://openapi',
    name: 'Especificação OpenAPI 3.0 (Swagger)',
    description: 'Contrato JSON completo com todas as rotas e schemas da API REST do Abyss VTT.',
    mimeType: 'application/json',
    apiPath: '/api/openapi.json',
  },
  {
    uri: 'abyss://worlds',
    name: 'Mesas & Campanhas (Worlds)',
    description: 'Lista de histórias/campanhas SQLite (.db), estatísticas e mesa ativa atual.',
    mimeType: 'application/json',
    apiPath: '/api/worlds',
  },
  {
    uri: 'abyss://investigators',
    name: 'Fichas de Investigadores (CoC 7e)',
    description: 'Todos os investigadores da mesa ativa com atributos, PV, SAN, PM, Sorte, perícias e antecedentes.',
    mimeType: 'application/json',
    apiPath: '/api/investigators',
  },
  {
    uri: 'abyss://scenes',
    name: 'Cenas & Mapas do Tabuleiro',
    description: 'Lista completa de cenas táticas e mapas configurados na campanha ativa.',
    mimeType: 'application/json',
    apiPath: '/api/scenes',
  },
  {
    uri: 'abyss://scenes/active',
    name: 'Cena Ativa Atual',
    description: 'Dados e configurações de grade/token da cena exibida no momento.',
    mimeType: 'application/json',
    apiPath: '/api/scenes/active',
  },
  {
    uri: 'abyss://tokens',
    name: 'Tokens Posicionados no Tabuleiro',
    description: 'Coordenadas X/Y e cenas de todos os tokens de investigadores e NPCs.',
    mimeType: 'application/json',
    apiPath: '/api/tokens',
  },
  {
    uri: 'abyss://journal',
    name: 'Acervo do Diário (NPCs, Pistas, Itens & Handouts)',
    description: 'Todos os registros do Journal do Guardião e documentos revelados aos jogadores.',
    mimeType: 'application/json',
    apiPath: '/api/journal',
  },
  {
    uri: 'abyss://notes',
    name: 'Quadro de Investigação (Corkboard)',
    description: 'Post-its e imagens fixados no mural colaborativo de investigação.',
    mimeType: 'application/json',
    apiPath: '/api/notes',
  },
  {
    uri: 'abyss://chat',
    name: 'Histórico Recente do Chat & Rolagens',
    description: 'Últimas mensagens, anúncios e resultados de dados da sessão.',
    mimeType: 'application/json',
    apiPath: '/api/chat',
  },
  {
    uri: 'abyss://users',
    name: 'Usuários & Vínculos de Investigadores',
    description: 'Perfis cadastrados na mesa (Guardião e Jogadores) e fichas atribuídas.',
    mimeType: 'application/json',
    apiPath: '/api/users',
  },
];

// ===================== MCP PROMPTS (ASSISTENTE DO GUARDIÃO CoC 7E) =====================
const MCP_PROMPTS = [
  {
    name: 'keeper_prepare_scene',
    description: 'Cria e prepara uma nova cena de Call of Cthulhu com NPCs e pistas ocultas no Diário.',
    arguments: [
      { name: 'sceneName', description: 'Nome da nova cena/local (ex: Porão da Capela)', required: true },
      { name: 'atmosphere', description: 'Breve descrição sensorial ou contexto do encontro', required: false },
    ],
  },
  {
    name: 'keeper_session_summary',
    description: 'Analisa investigadores, chat, pistas reveladas e quadro de investigação para resumir a sessão.',
    arguments: [],
  },
];

// ===================== DISPATCHER JSON-RPC 2.0 (PROTOCOLO MCP) =====================
const handleSingleJsonRpc = async (
  req: JsonRpcRequest,
  apiBaseUrl: string
): Promise<JsonRpcResponse | null> => {
  const isNotification = req.id === undefined;

  if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id: req?.id ?? null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 Request' },
    };
  }

  // Notificações do ciclo de vida MCP não retornam resposta
  if (req.method.startsWith('notifications/')) {
    return null;
  }

  try {
    switch (req.method) {
      case 'initialize': {
        const clientVersion = req.params?.protocolVersion;
        const negotiatedVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(clientVersion)
          ? clientVersion
          : '2024-11-05';

        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {
            protocolVersion: negotiatedVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: MCP_SERVER_INFO,
            instructions:
              'Servidor MCP oficial do Abyss VTT (Call of Cthulhu 7ª Edição). Todas as tools consomem diretamente a API REST documentada no Swagger (/api/openapi.json) e sincronizam o tabuleiro em tempo real via Socket.io.',
          },
        };
      }

      case 'ping': {
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {},
        };
      }

      case 'tools/list': {
        const { tools } = await loadSwaggerTools(apiBaseUrl);
        const publicTools = tools.map(({ _metaHttp, ...rest }) => rest);
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: { tools: publicTools },
        };
      }

      case 'tools/call': {
        const toolName = req.params?.name;
        const toolArgs = req.params?.arguments;
        if (!toolName || typeof toolName !== 'string') {
          return {
            jsonrpc: '2.0',
            id: req.id ?? null,
            error: { code: -32602, message: 'Parâmetro "name" da tool é obrigatório.' },
          };
        }
        const callResult = await executeSwaggerTool(toolName, toolArgs, apiBaseUrl);
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: callResult,
        };
      }

      case 'resources/list': {
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {
            resources: MCP_RESOURCES.map(({ apiPath, ...r }) => r),
          },
        };
      }

      case 'resources/templates/list': {
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {
            resourceTemplates: [
              {
                uriTemplate: 'abyss://investigators/{id}',
                name: 'Ficha de Investigador por ID',
                description: 'Consulta direta à ficha completa de um investigador específico via /api/investigators/{id}',
                mimeType: 'application/json',
              },
              {
                uriTemplate: 'abyss://scenes/{id}',
                name: 'Cena por ID',
                description: 'Consulta direta a uma cena específica via /api/scenes/{id}',
                mimeType: 'application/json',
              },
              {
                uriTemplate: 'abyss://journal/{id}',
                name: 'Entrada do Diário por ID',
                description: 'Consulta direta a um NPC, pista, item ou handout via /api/journal/{id}',
                mimeType: 'application/json',
              },
            ],
          },
        };
      }

      case 'resources/read': {
        const uri = String(req.params?.uri || '');
        const normalizedBase = apiBaseUrl.replace(/\/+$/, '');
        let apiPath = MCP_RESOURCES.find((r) => r.uri === uri)?.apiPath;

        if (!apiPath) {
          const invMatch = uri.match(/^abyss:\/\/investigators\/([^/]+)$/);
          const scMatch = uri.match(/^abyss:\/\/scenes\/([^/]+)$/);
          const jnMatch = uri.match(/^abyss:\/\/journal\/([^/]+)$/);
          if (invMatch) apiPath = `/api/investigators/${encodeURIComponent(invMatch[1])}`;
          else if (scMatch) apiPath = `/api/scenes/${encodeURIComponent(scMatch[1])}`;
          else if (jnMatch) apiPath = `/api/journal/${encodeURIComponent(jnMatch[1])}`;
        }

        if (!apiPath) {
          return {
            jsonrpc: '2.0',
            id: req.id ?? null,
            error: { code: -32602, message: `Resource URI desconhecida: ${uri}` },
          };
        }

        if (uri === 'abyss://openapi') {
          const { rawSpec } = await loadSwaggerTools(normalizedBase);
          return {
            jsonrpc: '2.0',
            id: req.id ?? null,
            result: {
              contents: [
                {
                  uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(rawSpec, null, 2),
                },
              ],
            },
          };
        }

        const res = await fetch(`${normalizedBase}${apiPath}`, {
          headers: { Accept: 'application/json' },
        });
        const text = await res.text();
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text,
              },
            ],
          },
        };
      }

      case 'prompts/list': {
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: { prompts: MCP_PROMPTS },
        };
      }

      case 'prompts/get': {
        const promptName = req.params?.name;
        const pArgs = req.params?.arguments || {};
        const found = MCP_PROMPTS.find((p) => p.name === promptName);
        if (!found) {
          return {
            jsonrpc: '2.0',
            id: req.id ?? null,
            error: { code: -32602, message: `Prompt desconhecido: ${promptName}` },
          };
        }

        let promptText = '';
        if (promptName === 'keeper_prepare_scene') {
          promptText = `Você é o Co-Guardião de Call of Cthulhu 7ª Edição no Abyss VTT.\nCrie a cena "${
            pArgs.sceneName || 'Nova Cena Investigativa'
          }" (oculta inicialmente para os jogadores: visibleToPlayers=false) usando a tool \`create_scene\`.\nContexto/Atmosfera: ${
            pArgs.atmosphere || 'Horror investigativo anos 1920'
          }.\nEm seguida, cadastre ao menos 1 NPC e 2 pistas/handouts ocultos vinculados ao \`sceneId\` criado usando \`create_journal_entry\`.`;
        } else {
          promptText =
            'Consulte `list_investigators`, `list_journal_entries`, `list_notes` e `list_chat_messages` para produzir um resumo atmosférico do estado atual da investigação em Call of Cthulhu 7e.';
        }

        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          result: {
            description: found.description,
            messages: [
              {
                role: 'user',
                content: { type: 'text', text: promptText },
              },
            ],
          },
        };
      }

      default: {
        if (isNotification) return null;
        return {
          jsonrpc: '2.0',
          id: req.id ?? null,
          error: {
            code: -32601,
            message: `Método MCP não suportado: ${req.method}`,
          },
        };
      }
    }
  } catch (err: any) {
    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id: req.id ?? null,
      error: {
        code: -32603,
        message: err?.message || 'Erro interno ao processar requisição MCP',
      },
    };
  }
};

export const handleMcpPayload = async (
  payload: any,
  apiBaseUrl: string
): Promise<JsonRpcResponse | JsonRpcResponse[] | null> => {
  if (Array.isArray(payload)) {
    const responses: JsonRpcResponse[] = [];
    for (const item of payload) {
      const res = await handleSingleJsonRpc(item, apiBaseUrl);
      if (res) responses.push(res);
    }
    return responses.length > 0 ? responses : null;
  }

  return handleSingleJsonRpc(payload, apiBaseUrl);
};
