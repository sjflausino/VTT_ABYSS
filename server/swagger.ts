import type { Express, Request, Response } from 'express';

export const buildOpenApiSpec = (baseUrl: string) => ({
  openapi: '3.0.3',
  info: {
    title: 'ABYSS VTT — REST API',
    version: '1.0.0',
    description:
      'Documentação interativa (OpenAPI 3.0 / Swagger) da API REST do **Abyss Virtual Tabletop (Call of Cthulhu 7ª Edição)**. Inclui todos os endpoints para **criar, listar, consultar, atualizar e remover** recursos da campanha, sincronizados em tempo real com os clientes conectados via Socket.io e persistidos em SQLite (WAL).',
  },
  servers: [
    {
      url: baseUrl,
      description: 'Servidor Abyss VTT Ativo',
    },
  ],
  tags: [
    { name: 'Worlds', description: 'Gestão de Mesas / Histórias (Multi-Banco SQLite .db)' },
    { name: 'Investigators', description: 'Fichas de Investigadores (Call of Cthulhu 7e)' },
    { name: 'Scenes', description: 'Cenas, Mapas e Grades Táticas do Tabuleiro' },
    { name: 'Tokens', description: 'Tokens Posicionados no Tabuleiro Tático' },
    { name: 'Journal', description: 'Acervo do Diário: NPCs, Criaturas, Itens, Pistas (Clues) e Handouts' },
    { name: 'Notes', description: 'Notas e Evidências do Quadro de Investigação (Corkboard)' },
    { name: 'Chat', description: 'Histórico de Mensagens e Rolagens do Chat' },
    { name: 'Users & Auth', description: 'Usuários, Papéis (Guardião/Jogador) e Autenticação de Sessão' },
    { name: 'Settings & Uploads', description: 'Configurações da Mesa e Upload/Remoção de Imagens' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'UUID',
        description: 'Token de sessão obtido em `POST /api/auth/login` ou `POST /api/auth/register`.',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Recurso não encontrado' },
        },
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
        },
      },
      World: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'world-the-haunting' },
          name: { type: 'string', example: 'The Haunting' },
          era: { type: 'string', example: 'Call of Cthulhu 7E • 1920s' },
          sessionLabel: { type: 'string', example: 'Session 04' },
          inGameDate: { type: 'string', example: 'Wednesday, October 14, 1925' },
          description: { type: 'string', example: 'A investigação da misteriosa Casa Corbitt em Boston.' },
          dbFile: { type: 'string', example: 'abyssal.db' },
          isActive: { type: 'boolean', example: true },
          createdAt: { type: 'integer', example: 1730000000000 },
          lastPlayedAt: { type: 'integer', example: 1730500000000 },
          stats: {
            type: 'object',
            properties: {
              investigatorsCount: { type: 'integer', example: 3 },
              scenesCount: { type: 'integer', example: 3 },
              journalCount: { type: 'integer', example: 7 },
              npcsCount: { type: 'integer', example: 2 },
              chatMessagesCount: { type: 'integer', example: 15 },
              notesCount: { type: 'integer', example: 4 },
              dbSizeKB: { type: 'integer', example: 64 },
            },
          },
        },
      },
      WorldCreateInput: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Sombras sobre Innsmouth' },
          era: { type: 'string', example: 'Call of Cthulhu 7E • 1920s' },
          sessionLabel: { type: 'string', example: 'Session 01' },
          inGameDate: { type: 'string', example: '16 de Julho de 1927' },
          description: { type: 'string', example: 'Investigação na cidade costeira decadente de Innsmouth.' },
          seedStarterContent: { type: 'boolean', example: false },
          activateImmediately: { type: 'boolean', example: true },
        },
      },
      WorldUpdateInput: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'The Haunting — Capítulo Final' },
          era: { type: 'string', example: 'Call of Cthulhu 7E • 1920s' },
          sessionLabel: { type: 'string', example: 'Session 05' },
          inGameDate: { type: 'string', example: 'Thursday, October 15, 1925' },
          description: { type: 'string', example: 'Confronto no porão da Casa Corbitt.' },
        },
      },
      Characteristics: {
        type: 'object',
        properties: {
          str: { type: 'integer', example: 50 },
          dex: { type: 'integer', example: 65 },
          int: { type: 'integer', example: 75 },
          con: { type: 'integer', example: 55 },
          app: { type: 'integer', example: 60 },
          pow: { type: 'integer', example: 70 },
          siz: { type: 'integer', example: 55 },
          edu: { type: 'integer', example: 80 },
          moveRate: { type: 'integer', example: 8 },
        },
      },
      VitalPool: {
        type: 'object',
        properties: {
          current: { type: 'integer', example: 11 },
          max: { type: 'integer', example: 11 },
        },
      },
      Investigator: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'inv-01' },
          name: { type: 'string', example: 'Arthur Blackwood' },
          occupation: { type: 'string', example: 'Detetive Particular' },
          avatarUrl: { type: 'string', example: '/uploads/avatar_arthur.png' },
          age: { type: 'integer', example: 34 },
          gender: { type: 'string', example: 'Masculino' },
          residence: { type: 'string', example: 'Boston, MA' },
          birthplace: { type: 'string', example: 'Arkham, MA' },
          characteristics: { $ref: '#/components/schemas/Characteristics' },
          hp: { $ref: '#/components/schemas/VitalPool' },
          sanity: {
            type: 'object',
            properties: {
              current: { type: 'integer', example: 68 },
              max: { type: 'integer', example: 70 },
            },
          },
          magicPoints: {
            type: 'object',
            properties: {
              current: { type: 'integer', example: 14 },
              max: { type: 'integer', example: 14 },
            },
          },
          luck: { type: 'integer', example: 55 },
          combat: {
            type: 'object',
            properties: {
              damageBonus: { type: 'string', example: '0' },
              build: { type: 'integer', example: 0 },
              dodge: { type: 'integer', example: 32 },
            },
          },
          skills: {
            type: 'object',
            additionalProperties: { type: 'integer' },
            example: { Encontrar: 65, Escutar: 50, 'Usar Bibliotecas': 60, Psicologia: 55, 'Armas de Fogo (Pistolas)': 50 },
          },
          backstory: {
            type: 'object',
            properties: {
              personalDescription: { type: 'string', example: 'Sobretudo gasto e olhar atento.' },
              ideologyBeliefs: { type: 'string', example: 'Há sempre uma explicação oculta nos detalhes.' },
              significantPeople: { type: 'string', example: 'Inspetor Legrasse, antigo mentor.' },
              meaningfulLocations: { type: 'string', example: 'Escritório na Rua Tremont.' },
              treasuredPossessions: { type: 'string', example: 'Relógio de bolso de prata do pai.' },
              traits: { type: 'string', example: 'Metódico e cético.' },
              keyConnection: { type: 'string', example: 'significantPeople' },
            },
          },
          finances: {
            type: 'object',
            properties: {
              creditRating: { type: 'integer', example: 30 },
              spendingLevel: { type: 'string', example: '$10' },
              cash: { type: 'string', example: '$60' },
              assets: { type: 'string', example: '$1,500' },
            },
          },
          equipment: {
            type: 'array',
            items: { type: 'string' },
            example: ['Revólver .38', 'Lanterna de latão', 'Caderno de anotações'],
          },
          fellowInvestigators: { type: 'string', example: 'Parceiro de investigação de Eleanor Price.' },
        },
      },
      InvestigatorInput: {
        type: 'object',
        required: ['name'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação (gerado automaticamente se omitido)', example: 'inv-arthur' },
          name: { type: 'string', example: 'Arthur Blackwood' },
          occupation: { type: 'string', example: 'Detetive Particular' },
          avatarUrl: { type: 'string', example: '' },
          age: { type: 'integer', example: 34 },
          gender: { type: 'string', example: 'Masculino' },
          residence: { type: 'string', example: 'Boston, MA' },
          birthplace: { type: 'string', example: 'Arkham, MA' },
          characteristics: { $ref: '#/components/schemas/Characteristics' },
          hp: { $ref: '#/components/schemas/VitalPool' },
          sanity: {
            type: 'object',
            properties: {
              current: { type: 'integer', example: 70 },
              max: { type: 'integer', example: 70 },
            },
          },
          magicPoints: {
            type: 'object',
            properties: {
              current: { type: 'integer', example: 14 },
              max: { type: 'integer', example: 14 },
            },
          },
          luck: { type: 'integer', example: 55 },
          skills: {
            type: 'object',
            additionalProperties: { type: 'integer' },
            example: { Encontrar: 65, Escutar: 50, Psicologia: 55 },
          },
          equipment: {
            type: 'array',
            items: { type: 'string' },
            example: ['Revólver .38', 'Lanterna'],
          },
        },
      },
      Scene: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'scene-corbitt-tactical' },
          name: { type: 'string', example: 'Porão da Casa Corbitt' },
          type: { type: 'string', enum: ['grid', 'image'], example: 'grid' },
          imageUrl: { type: 'string', example: '/mapas/corbitt_house.svg' },
          gridSize: { type: 'integer', example: 5000 },
          gridCell: { type: 'integer', example: 60 },
          gridOffsetX: { type: 'integer', example: 0 },
          gridOffsetY: { type: 'integer', example: 0 },
          gridCols: { type: 'integer', example: 50 },
          tokenSize: { type: 'integer', description: 'Raio dos tokens em pixels (8 a 100)', example: 24 },
          showGrid: { type: 'boolean', example: true },
          gridOpacity: { type: 'number', example: 0.5 },
          backgroundColor: { type: 'string', example: '#0a0c0a' },
          description: { type: 'string', example: 'Porão úmido com parede de tijolos suspeita.' },
          visibleToPlayers: { type: 'boolean', example: true },
        },
      },
      SceneInput: {
        type: 'object',
        required: ['name'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação (gerado automaticamente se omitido)' },
          name: { type: 'string', example: 'Biblioteca da Universidade Miskatonic' },
          type: { type: 'string', enum: ['grid', 'image'], example: 'grid' },
          imageUrl: { type: 'string', description: 'URL estática ou Data URL Base64', example: '' },
          gridSize: { type: 'integer', example: 5000 },
          gridCell: { type: 'integer', example: 60 },
          gridOffsetX: { type: 'integer', example: 0 },
          gridOffsetY: { type: 'integer', example: 0 },
          gridCols: { type: 'integer', example: 50 },
          tokenSize: { type: 'integer', description: 'Raio dos tokens em pixels (8 a 100)', example: 24 },
          showGrid: { type: 'boolean', example: true },
          gridOpacity: { type: 'number', example: 0.5 },
          backgroundColor: { type: 'string', example: '#0a0c0a' },
          description: { type: 'string', example: 'Ala restrita de tomos raros.' },
          visibleToPlayers: { type: 'boolean', example: false },
        },
      },
      Token: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'token-inv-01' },
          investigatorId: { type: 'string', example: 'inv-01' },
          x: { type: 'number', example: 330 },
          y: { type: 'number', example: 270 },
          sceneId: { type: 'string', example: 'scene-corbitt-tactical' },
        },
      },
      TokenInput: {
        type: 'object',
        required: ['investigatorId', 'x', 'y'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação (gerado automaticamente se omitido)' },
          investigatorId: { type: 'string', example: 'inv-01' },
          x: { type: 'number', example: 330 },
          y: { type: 'number', example: 270 },
          sceneId: { type: 'string', example: 'scene-corbitt-tactical' },
        },
      },
      JournalMetadata: {
        type: 'object',
        properties: {
          role: { type: 'string', example: 'Cultista / Antagonista' },
          hp: { type: 'integer', example: 12 },
          hpMax: { type: 'integer', example: 12 },
          sanityLoss: { type: 'string', example: '0 / 1D6' },
          combatStats: { type: 'string', example: 'Adaga Ritual 45% (1D4+2)' },
          skills: { type: 'string', example: 'Ocultismo 75%, Furtividade 50%' },
          attitude: { type: 'string', enum: ['friendly', 'neutral', 'hostile', 'unknown'], example: 'hostile' },
          itemType: { type: 'string', enum: ['clue', 'artifact', 'weapon', 'key_item', 'document'], example: 'clue' },
          foundLocation: { type: 'string', example: 'Gaveta falsa da escrivaninha' },
          mechanicalEffect: { type: 'string', example: '+2% Cthulhu Mythos' },
        },
      },
      JournalEntry: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'journal-clue-01' },
          sceneId: { type: 'string', example: 'scene-corbitt-tactical' },
          title: { type: 'string', example: 'Carta da Capela da Contemplação' },
          category: {
            type: 'string',
            enum: ['npc', 'item', 'clue', 'handout', 'letter', 'newspaper', 'photo', 'book', 'report'],
            example: 'clue',
          },
          content: { type: 'string', example: 'Menção ao sepultamento secreto de Walter Corbitt no porão.' },
          imageUrl: { type: 'string', example: '' },
          fileName: { type: 'string', example: 'carta_capela.txt' },
          fileType: { type: 'string', example: 'text/plain' },
          visibleToPlayers: { type: 'boolean', example: false },
          date: { type: 'string', example: '14 de Maio de 1912' },
          author: { type: 'string', example: 'Pastor Michael Thomas' },
          metadata: { $ref: '#/components/schemas/JournalMetadata' },
          sortOrder: { type: 'integer', example: 0 },
          createdAt: { type: 'integer', example: 1730000000000 },
          updatedAt: { type: 'integer', example: 1730000000000 },
        },
      },
      JournalEntryInput: {
        type: 'object',
        required: ['title'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação' },
          sceneId: { type: 'string', example: 'scene-corbitt-tactical' },
          title: { type: 'string', example: 'Carta da Capela da Contemplação' },
          category: {
            type: 'string',
            enum: ['npc', 'item', 'clue', 'handout', 'letter', 'newspaper', 'photo', 'book', 'report'],
            example: 'clue',
          },
          content: { type: 'string', example: 'Menção ao sepultamento secreto de Walter Corbitt no porão.' },
          imageUrl: { type: 'string', description: 'URL ou Data URL Base64', example: '' },
          fileName: { type: 'string', example: '' },
          fileType: { type: 'string', example: '' },
          visibleToPlayers: { type: 'boolean', example: false },
          date: { type: 'string', example: '14 de Maio de 1912' },
          author: { type: 'string', example: 'Pastor Michael Thomas' },
          metadata: { $ref: '#/components/schemas/JournalMetadata' },
          sortOrder: { type: 'integer', example: 0 },
        },
      },
      InvestigationNote: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'note-1' },
          type: { type: 'string', enum: ['post-it', 'image'], example: 'post-it' },
          x: { type: 'number', example: 240 },
          y: { type: 'number', example: 180 },
          content: { type: 'string', example: 'Verificar registros da Capela da Contemplação na prefeitura.' },
          color: { type: 'string', example: '#2a302c' },
        },
      },
      InvestigationNoteInput: {
        type: 'object',
        required: ['content'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação' },
          type: { type: 'string', enum: ['post-it', 'image'], example: 'post-it' },
          x: { type: 'number', example: 240 },
          y: { type: 'number', example: 180 },
          content: { type: 'string', example: 'Verificar registros da Capela da Contemplação na prefeitura.' },
          color: { type: 'string', example: '#2a302c' },
        },
      },
      ChatMessage: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'msg-01' },
          sender: { type: 'string', example: 'Guardião' },
          content: { type: 'string', example: 'Um rangido ecoa do andar superior da casa.' },
          isRoll: { type: 'boolean', example: false },
          timestamp: { type: 'integer', example: 1730000000000 },
        },
      },
      ChatMessageInput: {
        type: 'object',
        required: ['content'],
        properties: {
          id: { type: 'string', description: 'Opcional na criação' },
          sender: { type: 'string', example: 'Guardião' },
          content: { type: 'string', example: 'Um rangido ecoa do andar superior da casa.' },
          isRoll: { type: 'boolean', example: false },
          sessionId: { type: 'string', example: 'session-04' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'user-tibio' },
          username: { type: 'string', example: 'Tíbio Murrigan' },
          role: { type: 'string', enum: ['keeper', 'player'], example: 'player' },
          assignedInvestigatorId: { type: 'string', nullable: true, example: 'inv-01' },
          avatarColor: { type: 'string', example: '#eab308' },
          hasPassword: { type: 'boolean', example: false },
          createdAt: { type: 'integer', example: 1730000000000 },
          lastLogin: { type: 'integer', nullable: true, example: 1730000000000 },
        },
      },
      UserCreateInput: {
        type: 'object',
        required: ['username'],
        properties: {
          username: { type: 'string', example: 'Dr. Henry Armitage' },
          password: { type: 'string', example: '' },
          role: { type: 'string', enum: ['keeper', 'player'], example: 'player' },
          assignedInvestigatorId: { type: 'string', nullable: true, example: null },
          avatarColor: { type: 'string', example: '#38bdf8' },
        },
      },
      UserUpdateInput: {
        type: 'object',
        properties: {
          username: { type: 'string', example: 'Dr. Henry Armitage' },
          password: { type: 'string', description: 'Se informada, redefine a senha do usuário' },
          role: { type: 'string', enum: ['keeper', 'player'], example: 'player' },
          assignedInvestigatorId: { type: 'string', nullable: true, example: 'inv-01' },
          avatarColor: { type: 'string', example: '#10b981' },
        },
      },
      ReorderInput: {
        type: 'object',
        required: ['orderedIds'],
        properties: {
          orderedIds: {
            type: 'array',
            items: { type: 'string' },
            example: ['inv-01', 'inv-02', 'inv-03'],
          },
        },
      },
      VisibilityInput: {
        type: 'object',
        required: ['visibleToPlayers'],
        properties: {
          visibleToPlayers: { type: 'boolean', example: true },
          announce: { type: 'boolean', description: 'Anunciar revelação no chat da mesa', example: true },
        },
      },
    },
  },
  paths: {
    // ===================== WORLDS =====================
    '/api/worlds': {
      get: {
        operationId: 'list_worlds',
        tags: ['Worlds'],
        summary: 'Listar todas as mesas/campanhas e mesa ativa',
        responses: {
          200: {
            description: 'Lista de mesas com estatísticas do SQLite',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    worlds: { type: 'array', items: { $ref: '#/components/schemas/World' } },
                    activeWorld: { $ref: '#/components/schemas/World' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        operationId: 'create_world',
        tags: ['Worlds'],
        summary: 'Criar nova mesa/história com banco SQLite isolado',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/WorldCreateInput' } } },
        },
        responses: {
          201: { description: 'Mesa criada com sucesso' },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/api/worlds/switch': {
      post: {
        operationId: 'switch_world',
        tags: ['Worlds'],
        summary: 'Alternar a mesa/campanha ativa em tempo real',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['worldId'],
                properties: { worldId: { type: 'string', example: 'world-the-haunting' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Mesa ativa alterada e sincronizada com os clientes' },
          400: { description: 'worldId ausente' },
        },
      },
    },
    '/api/worlds/{id}': {
      get: {
        operationId: 'get_world',
        tags: ['Worlds'],
        summary: 'Obter detalhes e estatísticas de uma mesa por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Dados da mesa', content: { 'application/json': { schema: { $ref: '#/components/schemas/World' } } } },
          404: { description: 'Mesa não encontrada' },
        },
      },
      put: {
        operationId: 'update_world',
        tags: ['Worlds'],
        summary: 'Atualizar metadados de uma mesa (nome, era, sessão, data no jogo, descrição)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/WorldUpdateInput' } } },
        },
        responses: {
          200: { description: 'Mesa atualizada' },
          404: { description: 'Mesa não encontrada' },
        },
      },
      delete: {
        operationId: 'delete_world',
        tags: ['Worlds'],
        summary: 'Excluir uma mesa e remover seu banco SQLite (.db)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Mesa excluída com sucesso' },
          400: { description: 'Operação não permitida (ex: mesa principal abyssal.db ou única mesa)' },
        },
      },
    },
    '/api/worlds/{id}/export': {
      get: {
        operationId: 'export_world',
        tags: ['Worlds'],
        summary: 'Exportar backup JSON completo da mesa',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Backup JSON completo da campanha' },
        },
      },
    },
    '/api/worlds/{id}/history': {
      delete: {
        operationId: 'clear_world_history',
        tags: ['Worlds'],
        summary: 'Limpar o histórico de chat da mesa',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Histórico removido com sucesso' },
        },
      },
    },

    // ===================== INVESTIGATORS =====================
    '/api/investigators': {
      get: {
        operationId: 'list_investigators',
        tags: ['Investigators'],
        summary: 'Listar todos os investigadores da mesa ativa',
        responses: {
          200: {
            description: 'Lista de fichas de investigadores',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Investigator' } } } },
          },
        },
      },
      post: {
        operationId: 'create_investigator',
        tags: ['Investigators'],
        summary: 'Criar novo investigador (ou atualizar caso o ID informado já exista)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/InvestigatorInput' } } },
        },
        responses: {
          200: { description: 'Investigador criado/salvo e sincronizado via Socket.io' },
          400: { description: 'Nome obrigatório' },
        },
      },
    },
    '/api/investigators/reorder': {
      put: {
        operationId: 'reorder_investigators',
        tags: ['Investigators'],
        summary: 'Reordenar investigadores na barra lateral',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ReorderInput' } } },
        },
        responses: {
          200: { description: 'Ordem dos investigadores atualizada' },
        },
      },
    },
    '/api/investigators/{id}': {
      get: {
        operationId: 'get_investigator',
        tags: ['Investigators'],
        summary: 'Buscar ficha completa de um investigador por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'inv-01' }],
        responses: {
          200: { description: 'Ficha do investigador', content: { 'application/json': { schema: { $ref: '#/components/schemas/Investigator' } } } },
          404: { description: 'Investigador não encontrado' },
        },
      },
      put: {
        operationId: 'update_investigator',
        tags: ['Investigators'],
        summary: 'Atualizar parcial ou integralmente a ficha de um investigador',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'inv-01' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/InvestigatorInput' } } },
        },
        responses: {
          200: { description: 'Investigador atualizado com sucesso' },
          404: { description: 'Investigador não encontrado' },
        },
      },
      delete: {
        operationId: 'delete_investigator',
        tags: ['Investigators'],
        summary: 'Remover investigador, seus tokens no tabuleiro e vínculos de jogador',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'inv-01' }],
        responses: {
          200: { description: 'Investigador removido com sucesso' },
          404: { description: 'Investigador não encontrado' },
        },
      },
    },

    // ===================== SCENES =====================
    '/api/scenes': {
      get: {
        operationId: 'list_scenes',
        tags: ['Scenes'],
        summary: 'Listar todas as cenas/mapas da mesa ativa',
        responses: {
          200: {
            description: 'Lista de cenas',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Scene' } } } },
          },
        },
      },
      post: {
        operationId: 'create_scene',
        tags: ['Scenes'],
        summary: 'Criar uma nova cena (grid tático ou mapa/imagem)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SceneInput' } } },
        },
        responses: {
          201: { description: 'Cena criada e sincronizada via Socket.io' },
          400: { description: 'Dados inválidos' },
        },
      },
    },
    '/api/scenes/active': {
      get: {
        operationId: 'get_active_scene',
        tags: ['Scenes'],
        summary: 'Obter a cena ativa atual da mesa',
        responses: {
          200: {
            description: 'ID e dados da cena ativa',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    activeSceneId: { type: 'string', example: 'scene-corbitt-tactical' },
                    scene: { $ref: '#/components/schemas/Scene' },
                  },
                },
              },
            },
          },
        },
      },
      put: {
        operationId: 'set_active_scene',
        tags: ['Scenes'],
        summary: 'Definir/alternar a cena ativa em tempo real para a mesa',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sceneId'],
                properties: { sceneId: { type: 'string', example: 'scene-corbitt-tactical' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Cena ativa alterada' },
          404: { description: 'Cena não encontrada' },
        },
      },
    },
    '/api/scenes/reorder': {
      put: {
        operationId: 'reorder_scenes',
        tags: ['Scenes'],
        summary: 'Reordenar a lista de cenas',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ReorderInput' } } },
        },
        responses: {
          200: { description: 'Cenas reordenadas' },
        },
      },
    },
    '/api/scenes/{id}': {
      get: {
        operationId: 'get_scene',
        tags: ['Scenes'],
        summary: 'Obter detalhes de uma cena por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'scene-corbitt-tactical' }],
        responses: {
          200: { description: 'Dados da cena', content: { 'application/json': { schema: { $ref: '#/components/schemas/Scene' } } } },
          404: { description: 'Cena não encontrada' },
        },
      },
      put: {
        operationId: 'update_scene',
        tags: ['Scenes'],
        summary: 'Atualizar configurações, grade ou imagem de uma cena',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'scene-corbitt-tactical' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SceneInput' } } },
        },
        responses: {
          200: { description: 'Cena atualizada com sucesso' },
          404: { description: 'Cena não encontrada' },
        },
      },
      delete: {
        operationId: 'delete_scene',
        tags: ['Scenes'],
        summary: 'Remover cena e seus tokens associados',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Cena removida com sucesso' },
          404: { description: 'Cena não encontrada' },
        },
      },
    },
    '/api/scenes/{id}/visibility': {
      patch: {
        operationId: 'set_scene_visibility',
        tags: ['Scenes'],
        summary: 'Liberar ou ocultar cena para os investigadores',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'scene-corbitt-blueprint' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VisibilityInput' } } },
        },
        responses: {
          200: { description: 'Visibilidade da cena atualizada' },
          404: { description: 'Cena não encontrada' },
        },
      },
    },

    // ===================== TOKENS =====================
    '/api/tokens': {
      get: {
        operationId: 'list_tokens',
        tags: ['Tokens'],
        summary: 'Listar todos os tokens do tabuleiro (filtrável por cena)',
        parameters: [
          { name: 'sceneId', in: 'query', required: false, description: 'Filtrar tokens de uma cena específica', schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'Lista de tokens',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Token' } } } },
          },
        },
      },
      post: {
        operationId: 'create_token',
        tags: ['Tokens'],
        summary: 'Criar/posicionar um token no tabuleiro',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/TokenInput' } } },
        },
        responses: {
          201: { description: 'Token posicionado e sincronizado' },
          400: { description: 'Parâmetros inválidos' },
        },
      },
    },
    '/api/tokens/{id}': {
      get: {
        operationId: 'get_token',
        tags: ['Tokens'],
        summary: 'Buscar token por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Dados do token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Token' } } } },
          404: { description: 'Token não encontrado' },
        },
      },
      put: {
        operationId: 'update_token',
        tags: ['Tokens'],
        summary: 'Mover/atualizar coordenadas ou cena de um token',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/TokenInput' } } },
        },
        responses: {
          200: { description: 'Token atualizado e sincronizado' },
          404: { description: 'Token não encontrado' },
        },
      },
      delete: {
        operationId: 'delete_token',
        tags: ['Tokens'],
        summary: 'Remover token do tabuleiro',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Token removido do tabuleiro' },
          404: { description: 'Token não encontrado' },
        },
      },
    },

    // ===================== JOURNAL =====================
    '/api/journal': {
      get: {
        operationId: 'list_journal_entries',
        tags: ['Journal'],
        summary: 'Listar registros do Diário (NPCs, Itens, Clues, Handouts)',
        parameters: [
          {
            name: 'category',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['npc', 'item', 'clue', 'handout', 'letter', 'newspaper', 'photo', 'book', 'report'] },
          },
          { name: 'sceneId', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'visibleToPlayers', in: 'query', required: false, schema: { type: 'boolean' } },
        ],
        responses: {
          200: {
            description: 'Lista de entradas do diário',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/JournalEntry' } } } },
          },
        },
      },
      post: {
        operationId: 'create_journal_entry',
        tags: ['Journal'],
        summary: 'Criar novo registro no Diário (NPC, Pista, Item ou Handout)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/JournalEntryInput' } } },
        },
        responses: {
          201: { description: 'Registro criado (se for NPC visível, posiciona token automaticamente)' },
          400: { description: 'Título obrigatório' },
        },
      },
    },
    '/api/journal/reorder': {
      put: {
        operationId: 'reorder_journal_entries',
        tags: ['Journal'],
        summary: 'Reordenar entradas do Diário',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ReorderInput' } } },
        },
        responses: {
          200: { description: 'Entradas reordenadas' },
        },
      },
    },
    '/api/journal/{id}': {
      get: {
        operationId: 'get_journal_entry',
        tags: ['Journal'],
        summary: 'Obter entrada do Diário por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'journal-npc-corbitt' }],
        responses: {
          200: { description: 'Entrada do Diário', content: { 'application/json': { schema: { $ref: '#/components/schemas/JournalEntry' } } } },
          404: { description: 'Registro não encontrado' },
        },
      },
      put: {
        operationId: 'update_journal_entry',
        tags: ['Journal'],
        summary: 'Atualizar entrada existente do Diário',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'journal-npc-corbitt' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/JournalEntryInput' } } },
        },
        responses: {
          200: { description: 'Entrada atualizada e sincronizada' },
          404: { description: 'Registro não encontrado' },
        },
      },
      delete: {
        operationId: 'delete_journal_entry',
        tags: ['Journal'],
        summary: 'Remover entrada do Diário (e token de NPC associado, se houver)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Entrada removida' },
          404: { description: 'Registro não encontrado' },
        },
      },
    },
    '/api/journal/{id}/visibility': {
      patch: {
        operationId: 'set_journal_visibility',
        tags: ['Journal'],
        summary: 'Revelar ou ocultar NPC / Pista / Handout para os jogadores',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'journal-npc-corbitt' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/VisibilityInput' } } },
        },
        responses: {
          200: { description: 'Visibilidade atualizada (sincroniza token automático para NPCs)' },
          404: { description: 'Registro não encontrado' },
        },
      },
    },

    // ===================== NOTES (CORKBOARD) =====================
    '/api/notes': {
      get: {
        operationId: 'list_notes',
        tags: ['Notes'],
        summary: 'Listar todas as notas e evidências do Quadro de Investigação',
        responses: {
          200: {
            description: 'Lista de notas do mural',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/InvestigationNote' } } } },
          },
        },
      },
      post: {
        operationId: 'create_note',
        tags: ['Notes'],
        summary: 'Criar (ou salvar) post-it/imagem no Quadro de Investigação',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/InvestigationNoteInput' } } },
        },
        responses: {
          200: { description: 'Nota salva e transmitida em tempo real' },
        },
      },
    },
    '/api/notes/{id}': {
      get: {
        operationId: 'get_note',
        tags: ['Notes'],
        summary: 'Obter nota do Quadro de Investigação por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'note-1' }],
        responses: {
          200: { description: 'Dados da nota', content: { 'application/json': { schema: { $ref: '#/components/schemas/InvestigationNote' } } } },
          404: { description: 'Nota não encontrada' },
        },
      },
      put: {
        operationId: 'update_note',
        tags: ['Notes'],
        summary: 'Atualizar posição, texto ou cor de uma nota do Quadro de Investigação',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'note-1' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/InvestigationNoteInput' } } },
        },
        responses: {
          200: { description: 'Nota atualizada com sucesso' },
          404: { description: 'Nota não encontrada' },
        },
      },
      delete: {
        operationId: 'delete_note',
        tags: ['Notes'],
        summary: 'Remover nota do Quadro de Investigação',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'note-1' }],
        responses: {
          200: { description: 'Nota removida' },
        },
      },
    },

    // ===================== CHAT =====================
    '/api/chat': {
      get: {
        operationId: 'list_chat_messages',
        tags: ['Chat'],
        summary: 'Listar histórico de mensagens e rolagens do chat',
        parameters: [
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', default: 200 } },
        ],
        responses: {
          200: {
            description: 'Mensagens do chat em ordem cronológica',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/ChatMessage' } } } },
          },
        },
      },
      post: {
        operationId: 'send_chat_message',
        tags: ['Chat'],
        summary: 'Enviar nova mensagem ou card de rolagem ao chat da mesa',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ChatMessageInput' } } },
        },
        responses: {
          201: { description: 'Mensagem persistida e enviada em tempo real' },
          400: { description: 'Conteúdo obrigatório' },
        },
      },
      delete: {
        operationId: 'clear_chat_messages',
        tags: ['Chat'],
        summary: 'Limpar todo o histórico de chat da mesa ativa',
        responses: {
          200: { description: 'Histórico de chat limpo' },
        },
      },
    },
    '/api/chat/{id}': {
      get: {
        operationId: 'get_chat_message',
        tags: ['Chat'],
        summary: 'Buscar mensagem específica do chat por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Mensagem encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ChatMessage' } } } },
          404: { description: 'Mensagem não encontrada' },
        },
      },
      put: {
        operationId: 'update_chat_message',
        tags: ['Chat'],
        summary: 'Editar mensagem existente do chat',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ChatMessageInput' } } },
        },
        responses: {
          200: { description: 'Mensagem atualizada' },
          404: { description: 'Mensagem não encontrada' },
        },
      },
      delete: {
        operationId: 'delete_chat_message',
        tags: ['Chat'],
        summary: 'Remover uma mensagem específica do chat',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Mensagem removida' },
          404: { description: 'Mensagem não encontrada' },
        },
      },
    },

    // ===================== USERS & AUTH =====================
    '/api/users': {
      get: {
        operationId: 'list_users',
        tags: ['Users & Auth'],
        summary: 'Listar todos os usuários da mesa ativa',
        responses: {
          200: {
            description: 'Lista de usuários (Guardião e Jogadores)',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/User' } } } },
          },
        },
      },
      post: {
        operationId: 'create_user',
        tags: ['Users & Auth'],
        summary: 'Criar um novo usuário na mesa',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCreateInput' } } },
        },
        responses: {
          201: { description: 'Usuário criado com sucesso' },
          400: { description: 'Nome de usuário obrigatório' },
          409: { description: 'Nome de usuário já existe' },
        },
      },
    },
    '/api/users/assign': {
      post: {
        operationId: 'assign_user_investigator',
        tags: ['Users & Auth'],
        summary: 'Atribuir ou desvincular um investigador a um usuário',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['userId'],
                properties: {
                  userId: { type: 'string', example: 'user-tibio' },
                  investigatorId: { type: 'string', nullable: true, example: 'inv-01' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Vínculo atualizado' },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        operationId: 'get_user',
        tags: ['Users & Auth'],
        summary: 'Obter dados de um usuário por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'user-tibio' }],
        responses: {
          200: { description: 'Dados do usuário', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          404: { description: 'Usuário não encontrado' },
        },
      },
      put: {
        operationId: 'update_user',
        tags: ['Users & Auth'],
        summary: 'Atualizar perfil, papel, investigador atribuído ou senha de um usuário',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'user-tibio' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserUpdateInput' } } },
        },
        responses: {
          200: { description: 'Usuário atualizado' },
          404: { description: 'Usuário não encontrado' },
          409: { description: 'Nome de usuário já em uso' },
        },
      },
      delete: {
        operationId: 'delete_user',
        tags: ['Users & Auth'],
        summary: 'Remover usuário e revogar suas sessões ativas',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Usuário removido' },
          400: { description: 'Não é permitido excluir o único Guardião da mesa' },
          404: { description: 'Usuário não encontrado' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        operationId: 'auth_login',
        tags: ['Users & Auth'],
        summary: 'Autenticar usuário e obter token de sessão (Bearer)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username'],
                properties: {
                  username: { type: 'string', example: 'Guardião' },
                  password: { type: 'string', example: 'keeper' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Autenticado com sucesso (retorna token Bearer)' },
          401: { description: 'Senha incorreta' },
          404: { description: 'Usuário não encontrado' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        operationId: 'auth_register',
        tags: ['Users & Auth'],
        summary: 'Registrar novo usuário e iniciar sessão autenticada',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserCreateInput' } } },
        },
        responses: {
          200: { description: 'Usuário registrado e autenticado' },
          409: { description: 'Nome de usuário já em uso' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        operationId: 'auth_me',
        tags: ['Users & Auth'],
        summary: 'Consultar usuário autenticado pelo token Bearer atual',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Sessão válida' },
          401: { description: 'Sessão inválida ou expirada' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        operationId: 'auth_logout',
        tags: ['Users & Auth'],
        summary: 'Encerrar sessão atual (revogar token Bearer)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Sessão encerrada' },
        },
      },
    },
    '/api/auth/password': {
      post: {
        operationId: 'auth_change_password',
        tags: ['Users & Auth'],
        summary: 'Alterar senha de um usuário ou senha mestre do Guardião',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  userId: { type: 'string', example: 'user-keeper' },
                  currentPassword: { type: 'string', example: 'keeper' },
                  newPassword: { type: 'string', example: 'keeper1925' },
                  isKeeperMaster: { type: 'boolean', example: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Senha atualizada com sucesso' },
          401: { description: 'Senha atual incorreta' },
        },
      },
    },

    // ===================== SETTINGS & UPLOADS =====================
    '/api/settings': {
      get: {
        operationId: 'list_settings',
        tags: ['Settings & Uploads'],
        summary: 'Listar todas as configurações chave-valor da mesa ativa',
        responses: {
          200: {
            description: 'Mapa de configurações',
            content: {
              'application/json': {
                schema: { type: 'object', additionalProperties: { type: 'string' }, example: { active_scene_id: 'scene-corbitt-tactical' } },
              },
            },
          },
        },
      },
    },
    '/api/settings/{key}': {
      get: {
        operationId: 'get_setting',
        tags: ['Settings & Uploads'],
        summary: 'Obter valor de uma configuração específica',
        parameters: [{ name: 'key', in: 'path', required: true, schema: { type: 'string' }, example: 'active_scene_id' }],
        responses: {
          200: { description: 'Chave e valor da configuração' },
          404: { description: 'Configuração não encontrada' },
        },
      },
      put: {
        operationId: 'set_setting',
        tags: ['Settings & Uploads'],
        summary: 'Criar ou atualizar uma configuração da mesa',
        parameters: [{ name: 'key', in: 'path', required: true, schema: { type: 'string' }, example: 'active_scene_id' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['value'],
                properties: { value: { type: 'string', example: 'scene-corbitt-tactical' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Configuração salva' },
        },
      },
      delete: {
        operationId: 'delete_setting',
        tags: ['Settings & Uploads'],
        summary: 'Remover uma configuração da mesa',
        parameters: [{ name: 'key', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Configuração removida' },
          404: { description: 'Configuração não encontrada' },
        },
      },
    },
    '/api/uploads': {
      get: {
        operationId: 'list_uploads',
        tags: ['Settings & Uploads'],
        summary: 'Listar todos os arquivos de imagem enviados em /uploads',
        responses: {
          200: {
            description: 'Lista de arquivos disponíveis',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      filename: { type: 'string', example: 'img_1730000000_a1b2c3.png' },
                      url: { type: 'string', example: '/uploads/img_1730000000_a1b2c3.png' },
                      sizeBytes: { type: 'integer', example: 24580 },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/upload': {
      post: {
        operationId: 'upload_image',
        tags: ['Settings & Uploads'],
        summary: 'Fazer upload de uma imagem (Data URL Base64) para /uploads',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: {
                    type: 'string',
                    description: 'String Base64 no formato data:image/png;base64,...',
                    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Upload concluído (retorna URL pública em /uploads/...)' },
          400: { description: 'Imagem ausente' },
        },
      },
    },
    '/api/upload/{filename}': {
      delete: {
        operationId: 'delete_upload',
        tags: ['Settings & Uploads'],
        summary: 'Remover um arquivo de imagem físico do diretório /uploads',
        parameters: [{ name: 'filename', in: 'path', required: true, schema: { type: 'string' }, example: 'img_1730000000_a1b2c3.png' }],
        responses: {
          200: { description: 'Arquivo removido com sucesso' },
          404: { description: 'Arquivo não encontrado' },
        },
      },
    },
  },
});

const renderSwaggerHtml = (specUrl: string) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ABYSS VTT — Swagger API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body {
      margin: 0;
      background: #f6f8f7;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .abyss-topbar {
      background: #0d1110;
      border-bottom: 1px solid #1f2c24;
      color: #d0d8d2;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .abyss-brand {
      display: flex;
      align-items: baseline;
      gap: 12px;
    }
    .abyss-brand h1 {
      margin: 0;
      font-family: Georgia, serif;
      font-size: 20px;
      letter-spacing: 0.08em;
      color: #e4ece6;
    }
    .abyss-brand span {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: #86a68f;
    }
    .abyss-links a {
      color: #86a68f;
      text-decoration: none;
      font-size: 12px;
      border: 1px solid #25362a;
      padding: 6px 12px;
      border-radius: 6px;
      background: #141c18;
    }
    .abyss-links a:hover {
      background: #1c2822;
      color: #ffffff;
    }
    .swagger-ui .topbar { display: none; }
    /* Offline Fallback Styles */
    #offline-explorer { max-width: 1100px; margin: 24px auto; padding: 0 16px; display: none; }
    .op-card { background: #fff; border: 1px solid #dce3df; border-radius: 8px; margin-bottom: 10px; overflow: hidden; }
    .op-head { display: flex; align-items: center; gap: 12px; padding: 10px 14px; cursor: pointer; }
    .badge { font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 4px; color: #fff; min-width: 62px; text-align: center; text-transform: uppercase; }
    .m-get { background: #0d6efd; }
    .m-post { background: #198754; }
    .m-put { background: #fd7e14; }
    .m-patch { background: #20c997; }
    .m-delete { background: #dc3545; }
    .op-body { padding: 14px; border-top: 1px solid #eef2f0; background: #fafcfb; display: none; }
    .op-body textarea, .op-body input { width: 100%; box-sizing: border-box; font-family: monospace; padding: 8px; margin: 6px 0 10px; border: 1px solid #cbd5cf; border-radius: 4px; }
    .op-body button { background: #162a1c; color: #e4ece6; border: 1px solid #2b5c36; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-weight: 600; }
    .op-body pre { background: #0d1110; color: #b7d7c0; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
  </style>
</head>
<body>
  <div class="abyss-topbar">
    <div class="abyss-brand">
      <h1>ABYSS VTT</h1>
      <span>Swagger / OpenAPI 3.0 Explorer</span>
    </div>
    <div class="abyss-links">
      <a href="${specUrl}" target="_blank" rel="noopener">📄 OpenAPI JSON</a>
    </div>
  </div>

  <div id="swagger-ui"></div>
  <div id="offline-explorer"></div>

  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    (function () {
      var specUrl = "${specUrl}";
      if (window.SwaggerUIBundle) {
        window.SwaggerUIBundle({
          url: specUrl,
          dom_id: '#swagger-ui',
          deepLinking: true,
          persistAuthorization: true,
          displayRequestDuration: true,
          docExpansion: 'list',
          filter: true
        });
        return;
      }

      // Fallback interativo caso o ambiente esteja 100% offline (sem acesso ao CDN unpkg)
      var container = document.getElementById('offline-explorer');
      container.style.display = 'block';
      fetch(specUrl)
        .then(function (r) { return r.json(); })
        .then(function (spec) {
          var html = '<h2>' + spec.info.title + ' (Modo Local Offline)</h2><p>' + spec.info.description + '</p>';
          html += '<div style="margin-bottom:16px"><label><b>Bearer Token (opcional):</b></label><input id="off-token" placeholder="Cole o token de /api/auth/login" style="width:100%;padding:8px;margin-top:4px"/></div>';
          Object.keys(spec.paths).forEach(function (pathKey) {
            var methods = spec.paths[pathKey];
            Object.keys(methods).forEach(function (method) {
              var op = methods[method];
              var id = (method + '_' + pathKey).replace(/[^a-zA-Z0-9]/g, '_');
              html += '<div class="op-card">';
              html += '<div class="op-head" onclick="var b=document.getElementById(\\'' + id + '\\');b.style.display=b.style.display===\\'block\\'?\\'none\\':\\'block\\'">';
              html += '<span class="badge m-' + method + '">' + method + '</span>';
              html += '<code style="font-weight:700;font-size:14px">' + pathKey + '</code>';
              html += '<span style="color:#556;font-size:13px">' + (op.summary || '') + '</span>';
              html += '</div>';
              html += '<div class="op-body" id="' + id + '">';
              html += '<label>URL de Execução:</label><input id="url_' + id + '" value="' + pathKey + '" />';
              if (method !== 'get' && method !== 'delete') {
                html += '<label>Body JSON:</label><textarea id="body_' + id + '" rows="6">{}</textarea>';
              }
              html += '<button onclick="window.__execOffline(\\'' + method.toUpperCase() + '\\', \\'' + id + '\\')">Executar</button>';
              html += '<pre id="res_' + id + '">Aguardando execução...</pre>';
              html += '</div></div>';
            });
          });
          container.innerHTML = html;
        });

      window.__execOffline = function (method, id) {
        var url = document.getElementById('url_' + id).value;
        var bodyEl = document.getElementById('body_' + id);
        var token = document.getElementById('off-token').value.trim();
        var headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        var opts = { method: method, headers: headers };
        if (bodyEl && bodyEl.value.trim()) opts.body = bodyEl.value;
        fetch(url, opts)
          .then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); })
          .then(function (res) {
            var formatted = res.text;
            try { formatted = JSON.stringify(JSON.parse(res.text), null, 2); } catch (e) {}
            document.getElementById('res_' + id).textContent = 'HTTP ' + res.status + '\\n\\n' + formatted;
          })
          .catch(function (err) {
            document.getElementById('res_' + id).textContent = 'Erro: ' + err.message;
          });
      };
    })();
  </script>
</body>
</html>`;

export const registerSwaggerRoutes = (app: Express) => {
  const serveSpec = (req: Request, res: Response) => {
    const protocol = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
    const host = req.headers.host || 'localhost:3000';
    const baseUrl = `${protocol}://${host}`;
    res.json(buildOpenApiSpec(baseUrl));
  };

  const serveUi = (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderSwaggerHtml('/api/openapi.json'));
  };

  app.get('/api/openapi.json', serveSpec);
  app.get('/swagger.json', serveSpec);

  app.get('/api/docs', serveUi);
  app.get('/api/swagger', serveUi);
  app.get('/swagger', serveUi);
};
