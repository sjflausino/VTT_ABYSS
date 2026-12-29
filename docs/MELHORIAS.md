# 📋 Plano de Melhorias Técnicas & Arquiteturais — Abyss VTT

Documento de diagnóstico técnico, padrões de projeto, segurança e boas práticas para evolução do **Abyss Virtual Tabletop**.

---

## 📊 Resumo do Diagnóstico

### O que já está sólido
- **Persistência Local-First:** Uso eficiente do `better-sqlite3` em modo `WAL`, com *prepared statements* (`db.prepare`) prevenindo SQL Injection, transações atômicas (`db.transaction`) e `Proxy` transparente para troca dinâmica entre múltiplos bancos `.db` (campanhas/mesas).
- **Pipeline de Mídia:** Conversão automática de imagens Base64 (`data:`) para arquivos físicos em `/public/uploads`, preservando a performance do SQLite e evitando sobrecarga nos pacotes WebSocket.
- **Estado no Frontend & Tipagem Base:** `tsconfig.json` com `"strict": true` compilando sem erros, Zustand bem fatiado por domínio (`gameStore`, `boardStore`, `journalStore`, `authStore`, `rouletteStore`, `worldStore`) e regras de *Call of Cthulhu 7e* isoladas em `client/utils/coc7eRules.ts`.
- **Electron & Integração MCP:** Isolamento de contexto ativado no Electron (`nodeIntegration: false`, `contextIsolation: true`) e compilação dinâmica de *tools* MCP diretamente da especificação OpenAPI 3.0 (`mcp/core.ts`), evitando duplicação de contratos.

### Principais lacunas identificadas
1. **Segurança e Autorização no Backend:** Ausência de validação de sessão/papel nas rotas REST e eventos Socket.io, além de envio integral de dados ocultos do Guardião no payload inicial (`state:init`).
2. **Modularização (*God Files*):** Concentração excessiva de responsabilidades em `server/index.ts` (~2.440 linhas) e em componentes extensos do cliente (`LeftSidebar.tsx`, `JournalModule.tsx`, `BoardCanvas.tsx`).
3. **Criptografia e Uploads:** Hash de senha com salt estático e baixa contagem de iterações; permissão de upload `.svg` servida no mesmo domínio (vetor de *Stored XSS*).
4. **Padronização, Validação em Runtime e Testes:** Falta de validação de schema (ex.: `zod`), tipos duplicados entre cliente/servidor, ausência de linter/formatter e suíte de testes automatizados.

---

## 🚨 Prioridade P0 — Segurança & Controle de Acesso (Crítico)

Itens essenciais antes de expor o servidor na rede/internet (túneis Cloudflare, VPS, Docker/Traefik) para jogadores remotos.

### 1. Middleware de Autenticação e Autorização no Backend (REST & Socket.io)
- **Onde:** `server/index.ts`
- **Problema:** As permissões de `keeper` vs. `player` são verificadas apenas na interface React. Qualquer usuário conectado pode disparar requisições diretas para rotas administrativas (`DELETE /api/worlds/:id`, `POST /api/auth/password`, `DELETE /api/chat`, `PATCH /api/scenes/:id/visibility`) ou emitir eventos Socket.io privilegiados (`scene:delete`, `journal:toggleVisibility`, `investigator:update`).
- **Solução Recomendada:**
  - [ ] Criar `server/middlewares/auth.ts` com `requireAuth` (valida header `Authorization: Bearer <token>` ou token interno do MCP `ABYSS_API_TOKEN`) e `requireKeeper` (exige `user.role === 'keeper'`).
  - [ ] Autenticar conexões WebSocket via `io.use(...)` lendo `socket.handshake.auth.token` e anexando `socket.data.user`.
  - [ ] Validar permissões em eventos de mutação no Socket.io (ex.: um `player` só pode mover o token e editar a ficha cujo `id === user.assignedInvestigatorId`).

### 2. Filtragem de Dados Sensíveis do Guardião no Servidor
- **Onde:** `server/index.ts` (`broadcastFullState`, `state:init`, `GET /api/journal`, `GET /api/scenes`)
- **Problema:** O servidor envia todas as cenas ocultas, pistas não reveladas (`visibleToPlayers: false`) e atributos secretos de combate/PV de NPCs para todos os clientes. Jogadores conseguem inspecionar toda a campanha pela aba *Network / WebSockets* do navegador.
- **Solução Recomendada:**
  - [ ] Separar salas do Socket.io por papel: `room:keepers` e `room:players`.
  - [ ] Criar serializadores específicos por perfil (`buildStateForUser(role)`):
    - Para `player`: enviar apenas cenas e entradas do Journal com `visibleToPlayers === true` e omitir `metadata.hp`, `metadata.hpMax`, `metadata.combatStats` e `metadata.skills` de NPCs.
    - Para `keeper`: enviar o estado completo.

### 3. Permissão Padrão no Cliente (*Deny by Default*)
- **Onde:** `client/App.tsx` (linha ~49)
- **Problema:** `const isKeeper = !currentUser || currentUser.role === 'keeper'` concede visualização de Guardião na interface quando `currentUser` é `null` (usuário não autenticado).
- **Solução Recomendada:**
  - [ ] Alterar para `const isKeeper = currentUser?.role === 'keeper';` em `client/App.tsx` e revisar verificações equivalentes nos demais componentes.
  - [ ] Bloquear a renderização da mesa até que `checkAuth()` finalize ou exigir login explícito.

### 4. Fortalecimento de Hash de Senhas
- **Onde:** `server/db.ts` (`hashPassword` e `verifyPassword`, linhas ~7–17)
- **Problema:** Uso de `pbkdf2Sync` com salt fixo hardcoded (`'abyssal_vtt_salt_1925'`), apenas `1.000` iterações e comparação de string com `===` (vulnerável a *rainbow tables* e *timing attacks*).
- **Solução Recomendada:**
  - [ ] Gerar salt aleatório por senha (`crypto.randomBytes(16).toString('hex')`) armazenado no formato `scrypt$<salt>$<hash>`.
  - [ ] Utilizar `crypto.scryptSync(password, salt, 64)` (nativo do Node.js, sem dependências extras) e validar com `crypto.timingSafeEqual`.
  - [ ] Manter migração transparente no login: se o hash antigo não começar com `scrypt$`, validar pelo formato legado e atualizar automaticamente o registro no banco.

### 5. Endurecimento de Uploads, Payloads e CORS
- **Onde:** `server/index.ts` (linhas ~24–27 e `saveBase64Image` nas linhas ~85–115)
- **Problema:**
  - Aceita upload de imagens `.svg` servidas estaticamente na mesma origem (`/uploads`), possibilitando *Stored XSS* caso o SVG contenha scripts embutidos.
  - `express.json({ limit: '50mb' })` aplicado globalmente a todas as rotas e `cors({ origin: '*' })` irrestrito.
- **Solução Recomendada:**
  - [ ] Restringir `saveBase64Image` a formatos raster seguros (`image/png`, `image/jpeg`, `image/webp`, `image/gif`), validando *magic bytes* do buffer além do MIME type, e adicionar `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'` na rota estática `/uploads`.
  - [ ] Reduzir o limite global de JSON para `1mb` ou `2mb` e aplicar `50mb` exclusivamente nas rotas de upload/cenas.
  - [ ] Tornar `CORS_ORIGIN` configurável via variável de ambiente para deploys em produção.

---

## 🏗️ Prioridade P1 — Arquitetura & Modularização

### 6. Desmembramento do Monolito `server/index.ts`
- **Onde:** `server/index.ts` (2.443 linhas)
- **Problema:** Configurações do Express, upload em disco, mapeadores SQL→DTO, regras de negócio, 8 grupos de rotas REST e todos os handlers Socket.io coexistem no mesmo arquivo, gerando duplicação de código entre REST e WebSocket (ex.: reordenação, visibilidade de cenas, notas).
- **Estrutura Alvo Sugerida:**
  ```text
  server/
  ├── index.ts                 # Bootstrap do HTTP Server, Express e Socket.io
  ├── config.ts                # Variáveis de ambiente, portas, limites e diretórios
  ├── db/
  │   ├── connection.ts        # Proxy multi-banco SQLite e registro de mundos
  │   ├── migrations.ts        # Migrações versionadas via PRAGMA user_version
  │   └── seed.ts              # Conteúdo inicial (The Haunting) separado do schema
  ├── middlewares/
  │   ├── auth.ts              # requireAuth, requireKeeper
  │   └── errorHandler.ts      # Tratamento centralizado de erros HTTP
  ├── services/                # Regras de negócio únicas consumidas por REST e Socket.io
  │   ├── investigatorService.ts
  │   ├── sceneService.ts
  │   ├── journalService.ts
  │   ├── boardService.ts
  │   ├── authService.ts
  │   ├── worldService.ts
  │   └── uploadService.ts
  ├── routes/                  # Routers do Express por domínio (/api/*)
  ├── sockets/                 # Handlers Socket.io delegando para services/
  └── swagger.ts
  ```
- **Checklist:**
  - [x] Extrair `services/` para que rotas REST e eventos Socket.io chamem exatamente a mesma função de domínio.
  - [x] Extrair `routes/` usando `express.Router()`.
  - [x] Extrair `server/db/seed.ts` de `server/db.ts` (~500 linhas de dados iniciais de *The Haunting*).

### 7. Decomposição de Componentes Gigantes no Frontend
- **Onde:** *(Concluído — componentes já extraídos em módulos dedicados)*
  - `client/components/layout/LeftSidebar/` (`index.tsx`, `SceneModal.tsx`, `tabs/*`, `hooks/*`)
  - `client/components/journal/JournalModule/`
  - `client/components/canvas/BoardCanvas/` (`index.tsx`, `components/*`, `hooks/*`, `utils/*`)
  - `client/components/sheet/creator/` e `client/components/sheet/character/`
  - `client/components/home/KeeperHomeHub/`
  - `client/hooks/useSocketSync.ts`
- **Solução Recomendada:**
  - [x] **`LeftSidebar.tsx`:** Separar cada aba em seu próprio subcomponente (`ScenesTab`, `InvestigatorsTab`, `JournalTab`, `ItemsTab`, `AudioTab`).
  - [x] **`JournalModule.tsx`:** Separar listagem/filtros, visualizador e hooks de formulário (`useJournalFilters`, `useJournalForm`).
  - [x] **`BoardCanvas.tsx`:** Extrair hooks customizados (`useCanvasCamera`, `useGridCalibration`, `useBoardInteractions`) e isolar `BoardToolbar`, `BoardToolRail`, `TokenLayer` e `GridCalibrationPanel`.
  - [x] **`App.tsx`:** Extrair toda a configuração e listeners do Socket.io para `client/hooks/useSocketSync.ts`.

---

## 🧩 Prioridade P2 — Tipagem Compartilhada, Validação & Correção de Bugs

### 8. Tipos Compartilhados (`/shared`) e Validação em Runtime com `zod`
- **Onde:** `client/types/*`, `server/index.ts`
- **Problema:** Interfaces como `Investigator`, `Scene`, `TokenData`, `JournalEntry` e `User` vivem apenas em `client/types/`, enquanto o servidor redefine interfaces parciais ou recorre a `Record<string, any>` e `as any`. Além disso, entradas externas não passam por validação estruturada de schema.
- **Solução Recomendada:**
  - [ ] Criar diretório `shared/types/` (e `shared/schemas/` com `zod`) incluído no `tsconfig.json` para compartilhar contratos entre `client`, `server`, `desktop` e `mcp`.
  - [ ] Validar `req.body`, `req.query` e payloads de eventos Socket.io com schemas `zod`, retornando erros HTTP `400` padronizados.
  - [ ] Tipar os eventos cliente↔servidor do Socket.io (`Server<ClientToServerEvents, ServerToClientEvents>`).

### 9. Correção de Bug na Exportação de Mesas (`GET /api/worlds/:id/export`)
- **Onde:** `server/index.ts` (linhas ~1943–1958)
- **Problema:** A rota recebe `:id`, porém ignora `req.params.id` (`_req`) e sempre exporta os dados do banco ativo atual (`getActiveWorld()`).
- **Solução Recomendada:**
  - [x] Abrir conexão `readonly` temporária ao arquivo `.db` correspondente ao `req.params.id` no `registry.json` (caso não seja a mesa ativa) e exportar os registros da mesa solicitada, retornando `404` se o ID não existir.

### 10. Sistema Formal de Migrações SQLite
- **Onde:** `server/db.ts` (`ensureColumnOn`, linhas ~124–129 e ~241–258)
- **Problema:** A verificação manual coluna a coluna roda a cada abertura/inspeção de banco e dificulta alterações estruturais futuras (índices, renomeações, backfill de dados, chaves estrangeiras).
- **Solução Recomendada:**
  - [ ] Adotar `PRAGMA user_version` no SQLite com um array ordenado de migrações transacionais (`001_initial`, `002_add_indexes`, etc.).
  - [ ] Adicionar índices nas colunas mais filtradas/ordenadas: `board_tokens(scene_id)`, `board_tokens(investigator_id)`, `journal_entries(scene_id, category)`, `chat_logs(timestamp)` e `user_sessions(expires_at)`.
  - [ ] Criar rotina periódica de limpeza de sessões expiradas (`DELETE FROM user_sessions WHERE expires_at < ?`).

---

## 🧪 Prioridade P3 — Qualidade, Padronização (DX) & Testes

### 11. Linting, Formatação e Scripts de Qualidade
- **Onde:** `package.json`
- **Solução Recomendada:**
  - [ ] Configurar **ESLint** (TypeScript + React Hooks) e **Prettier** para padronizar estilo, detectar dependências faltantes em `useEffect` e bloquear novos usos acidentais de `any`.
  - [ ] Adicionar script `"lint"` e `"format"` ao `package.json`.
  - [ ] Remover dependências de desenvolvimento não utilizadas em `package.json` (ex.: `nodemon` e `ts-node`, já substituídos por `tsx`).

### 12. Suíte de Testes Automatizados (QA)
- **Onde:** Novo diretório `tests/` ou arquivos `*.test.ts` colocalizados
- **Solução Recomendada:**
  - [ ] **Unitários (`Vitest`):**
    - Motor de regras CoC 7e (`client/utils/coc7eRules.ts`): geração de atributos (`3D6×5` / `(2D6+6)×5`), modificadores de idade (15–90 anos), cálculo de PV, PM, SAN, MOV, DX/Corpo, tabelas financeiras por era, níveis de sucesso D100 (`Crítico`, `Extremo`, `Difícil`, `Regular`, `Falha`, `Desastre`) e dados de bônus/penalidade.
    - Stores do Zustand (`gameStore`, `boardStore`, `journalStore`, `authStore`, `rouletteStore`).
  - [ ] **Integração de Backend & Socket.io (`Vitest` + `Supertest` + `socket.io-client`):**
    - Migrações e persistência em instâncias SQLite temporárias/em memória para investigadores, cenas, tokens, chat, notas e Journal.
    - Eventos em tempo real (`state:init`, `board:moveToken`, `journal:toggleVisibility` com criação/remoção automática de token de NPC, `journal:reorder` e `scenes:reorder`).
    - Autenticação de sessões, permissões `keeper` vs. `player`, troca de mundos e rotas internas (`/internal/*`).
  - [ ] **Contrato OpenAPI ↔ MCP (`Vitest`):** Garantir que `compileToolsFromOpenApiSpec` gera schemas JSON válidos para todas as operações declaradas em `server/swagger.ts` e validar leitura dos resources `abyss://*`.
  - [ ] **End-to-End (`Playwright`):**
    - Fluxo completo do Assistente de Criação de Investigador (Etapas 1 a 5) e abertura/rolagem na ficha.
    - Simulação multi-sessão (Guardião + Jogador): validação de permissões estritas de movimentação de tokens, revelação de NPCs/handouts no Journal e disparo sincronizado da Roleta D100.

---

## 🗺️ Roteiro Sugerido de Execução

| Fase | Escopo | Impacto Principal |
| :--- | :--- | :--- |
| **Fase 1** | Itens **1, 2, 3, 4 e 5** (P0) | Fecha brechas de segurança, protege segredos da campanha e prepara para multiplayer remoto. |
| **Fase 2** | Itens **6, 9 e 10** (P1/P2 Backend) | Elimina o monolito de `server/index.ts`, remove duplicação REST/Socket, corrige exportação e indexa o SQLite. |
| **Fase 3** | Itens **8, 11 e 12** (P2/P3 Tipagem & QA) | Introduz `/shared` + `zod`, tipa o Socket.io ponta a ponta e garante estabilidade com ESLint, Prettier e `Vitest`. |
| **Fase 4** | Itens **13 e 15** (UX Clean Canvas & Fog of War V1) | Elimina a verbosidade visual da mesa (Icon Rail + modo imersivo) e entrega Névoa de Guerra tática no PixiJS. |
| **Fase 5** | Itens **14 e 16** (Chat IA Embutido & Áudio por Cena) | Incorpora o Co-Guardião direto na UI (sem MCP externo) e adiciona upload de áudio + *crossfade* automático ao trocar de mapa. |

---

## 🎨 Parte II — Plano Técnico de UX & Funcionalidades Validadas

Especificação de implementação derivada da sessão de validação de produto (documentada em [PRODUTO_ROADMAP.md](./PRODUTO_ROADMAP.md)).

### 13. Redesign de UX "Clean Canvas" (Redução de Verbosidade & HUD Retrátil)
- **Diagnóstico no Código Atual:**
  - `client/components/layout/LeftSidebar/index.tsx` ocupa `w-64` (`256px`) fixos e empilha verticalmente o menu completo com rótulos textuais na metade superior e o conteúdo da aba espremido na metade inferior.
  - `client/components/canvas/BoardCanvas/components/BoardToolbar.tsx` renderiza 7 blocos horizontais permanentes sobre o mapa (`Cena + Badge + Liberar`, `- X quadrados (Ypx) +`, `- Token Zpx +`, `Grid ON`, `Snap ON`, `Ajustar Grade`, `🎯`), competindo visualmente com o cenário.
  - `client/components/layout/TopBar.tsx` (`h-16`) e `BottomBar.tsx` permanecem sempre abertos, sem modo de tela limpa.
- **Plano de Implementação:**
  - [ ] **13.1. Icon Rail + Drawer Retrátil (`LeftSidebar`):**
    - Refatorar `LeftSidebar/index.tsx` em dois elementos: uma **barra vertical fixa de ícones (`w-12` / `48px`)** com *tooltips* e *badges* numéricos discretos (`🗺️`, `👥`, `📖`, `🔍`, `🎵`), e uma **gaveta deslizante (`w-72`)** que abre ao clicar em um ícone e **fecha ao clicar novamente no ícone ativo** (ou pressionar `Esc`), devolvendo 100% da altura da gaveta para a aba selecionada.
  - [ ] **13.2. Compactação da `BoardToolbar.tsx`:**
    - Manter visível na pílula superior apenas: **Seletor Rápido de Cena (`▾` para transição em 1 clique) + Botão `👁️/🔒` (Keeper) + Botão `🎯` (Reset Câmera)**.
    - Mover os ajustes técnicos (`± quadrados`, `± token`, `Grid ON/OFF`, `Snap ON/OFF` e offsets) para dentro de um único popover **`📐 Grade`** visível apenas para o Guardião.
  - [ ] **13.3. Modo Imersivo / Clean HUD (`App.tsx` + `useHotkeys.ts`):**
    - Adicionar estado `isCleanHudMode` acionado por botão na `TopBar`/`RightDock` ou atalho `Tab` (fora de inputs).
    - Quando ativo, recolhe `TopBar` (`h-12` compacto ou oculto), `BottomBar`, `MacroBar`, `BoardToolbar` e gavetas laterais, deixando **apenas o Mapa (`BoardCanvas`) e o toggle flutuante do Chat**.

### 14. Chat Nativo do Co-Guardião (IA Integrada + Onboarding + BYOK)
- **Objetivo:** Permitir que qualquer mestre use a IA (criação de cenas, handouts, NPCs via PDF/imagem e tira-dúvidas do próprio VTT) direto na interface, sem configurar clientes MCP externos, mantendo exclusividade para o papel `keeper`.
- **Plano de Implementação:**
  - [ ] **14.1. Orquestrador Interno no Backend (`server/services/keeperAgentService.ts` & `server/routes/keeperAgent.ts`):**
    - Criar `POST /api/keeper-agent/chat` protegido por `requireKeeper`.
    - Reutilizar em memória `loadSwaggerTools`, `executeSwaggerTool` e `MCP_RESOURCES` de `mcp/core.ts` (evitando duplicar as 66 tools já compiladas do OpenAPI).
    - Implementar adaptador multi-provider (**BYOK**: API Key do Gemini, OpenAI, Anthropic ou URL local do Ollama salvos nas configurações do Guardião; preparado para futuro gateway de créditos do Abyss).
    - Suportar anexos multipart/base64: imagens vão para `uploadService.ts` (`/public/uploads`) e PDFs passam por extração de texto/páginas para alimentar o contexto do agente.
  - [ ] **14.2. Modo Assistente de Onboarding do VTT:**
    - Incluir no *system prompt* o mapa funcional da interface do Abyss VTT, permitindo que o agente responda dúvidas (*"como crio ficha?"*, *"onde ativo a roleta?"*) com botões clicáveis de ação local (`data-abyss-action="open-creator"`, `"open-tab:scenes"`, `"open-roulette-setup"`).
  - [ ] **14.3. Fluxo *Human-in-the-Loop* (HITL) & UI (`RightDock.tsx` + `client/components/ai/KeeperAgentChat.tsx`):**
    - Estender `activeRightTab` em `App.tsx` e `RightDock.tsx` para `'activity' | 'combat' | 'ai'` (exibindo o ícone `✨/🤖` **somente se `isKeeper === true`**).
    - Classificar tools em:
      - **Seguras/Rascunho (auto-executáveis):** leituras (`list_*`, `get_*`) e criações ocultas (`visibleToPlayers: false`).
      - **Impacto na Mesa (exigem card `[Confirmar]` / `[Cancelar]`):** `set_active_scene`, `set_scene_visibility`, `set_journal_visibility`, `send_chat_message`, `update_roulette_config` e alterações de PV/SAN de investigadores.

### 15. Fog of War (Névoa de Guerra Tática — V1 Poligonal/Retangular)
- **Objetivo:** Entregar imersão tática imediata (estilo Owlbear Rodeo / Roll20 básico) com baixo custo de GPU e preparar a estrutura de dados para futura Linha de Visão (LOS) e iluminação dinâmica na V1.5.
- **Plano de Implementação:**
  - [ ] **15.1. Persistência & Contratos (`server/db/schema.ts`, `client/types/board.ts`, `server/services/sceneService.ts`):**
    - Adicionar em `scenes` via `ensureColumnOn` (ou migração):
      - `fog_enabled INTEGER DEFAULT 0`
      - `fog_shapes TEXT DEFAULT '[]'` *(array JSON de operações `{ id, op: 'reveal' | 'hide', kind: 'rect' | 'polygon', points: number[] }` em coordenadas do mapa)*.
    - Adicionar rota `PATCH /api/scenes/:id/fog` (exposta no Swagger/MCP) e evento Socket.io `scene:updateFog` (restritos ao Guardião).
  - [ ] **15.2. Camada WebGL no PixiJS (`client/components/canvas/BoardCanvas/components/FogLayer.tsx`):**
    - Renderizar `FogLayer` acima de `Sprite` (mapa), `Graphics` (grade) e `TokenLayer`:
      - **Visão do Jogador (`!isKeeper`):** retângulo cobrindo `0..boundWidth × 0..boundHeight` em `#050706` com `alpha = 1.0`, recortando as regiões reveladas (`beginHole()` / máscara `PIXI.Graphics`) e ocultando tokens cujos centros `(x, y)` estejam dentro da névoa ativa.
      - **Visão do Guardião (`isKeeper`):** mesmo recorte renderizado com `alpha = 0.45`, permitindo ver o mapa e posicionar monstros ocultos sob a névoa.
  - [ ] **15.3. Ferramentas de Névoa na `BoardToolRail.tsx`:**
    - Adicionar ferramentas exclusivas do Guardião: **Toggle Fog ON/OFF**, **Revelar Retângulo/Polígono**, **Cobrir Área** e **Resetar Tudo (Cobrir Mapa)**.

### 16. Soundboard Customizável & Gatilhos de Áudio na Transição de Cena
- **Objetivo:** Permitir que o Guardião suba seus próprios arquivos de áudio e dispare trilhas automaticamente ao trocar de cena.
- **Plano de Implementação:**
  - [ ] **16.1. Upload & Persistência de Áudio (`server/db/schema.ts`, `server/services/uploadService.ts`, `server/routes/audio.ts`):**
    - Criar tabela `audio_tracks (id TEXT PRIMARY KEY, name TEXT, icon TEXT, kind TEXT, category TEXT, file_url TEXT, default_volume REAL DEFAULT 0.4, sort_order INTEGER DEFAULT 0)` populada inicialmente com os 24 áudios nativos de `AMBIENT_TRACKS_CONFIG` e `SOUND_EFFECTS_CONFIG`.
    - Criar `POST /api/audio/upload` aceitando `audio/mpeg`, `audio/ogg` e `audio/wav` (validando *magic bytes*), salvando em `/public/uploads/audio/` e transmitindo `soundboard:tracksUpdated` via Socket.io.
  - [ ] **16.2. Vínculo Cena ↔ Áudio (`scenes` + `SceneModal.tsx`):**
    - Adicionar colunas em `scenes`: `ambient_track_id TEXT DEFAULT NULL`, `ambient_volume REAL DEFAULT 0.4`, `ambient_auto_play INTEGER DEFAULT 0` e `enter_sfx_id TEXT DEFAULT NULL`.
    - No modal de criação/edição de cena (`SceneModal.tsx`), incluir seção **"🎵 Áudio ao Entrar na Cena"** (seleção de loop ambiente + checkbox *"Trocar trilha automaticamente ao ativar cena"* + SFX opcional de transição).
  - [ ] **16.3. Engine de *Crossfade* Sincronizado (`client/store/soundboardStore.ts` + `useSocketSync.ts`):**
    - Adicionar método `transitionToTrack(trackId, targetVolume, durationMs = 900)` em `soundboardStore.ts` usando interpolação gradual de volume (`requestAnimationFrame` / `setInterval` a cada 50ms) para fazer *fade-out* dos loops anteriores e *fade-in* da trilha da nova cena quando `scene:activeChanged` for recebido com `ambientAutoPlay === true`.
