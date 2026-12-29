# PRD — Abyss Virtual Tabletop (Abyss VTT)

> Documento de Requisitos de Produto (Product Requirements Document)
> Versão: 1.0 · Data: 2026-12-29 · Status: Em desenvolvimento ativo (v0.1.0)

---

## 1. Visão Geral

**Abyss VTT** é uma mesa virtual (*Virtual Tabletop*) **local-first** para campanhas de **Call of Cthulhu 7ª Edição**, focada em atmosfera de horror, privacidade dos dados e automação de regras. O Guardião (Keeper) roda a aplicação nativamente via **Electron**, enquanto os Investigadores (jogadores) acessam pelo **navegador**, sincronizados em tempo real por WebSockets.

Diferencial central: o Guardião tem controle total sobre o servidor local e os bancos de dados SQLite (uma mesa = um arquivo `.db`), sem depender de serviços de terceiros. O projeto também expõe todas as suas 66 operações REST como **ferramentas MCP**, permitindo que agentes de IA (locais ou orquestrados via n8n) auxiliem o Guardião na condução da mesa.

---

## 2. Problema & Oportunidade

| Problema | Oportunidade |
| :--- | :--- |
| VTTs genéricos (Roll20, Foundry) exigem configuração pesada, são orientados a D20 e não automatizam as regras específicas de CoC 7e (níveis de sucesso, dados de bônus/penalidade, sanidade, lesão grave). | Motor de regras nativo de CoC 7e com cálculo automático de perícias, derivados, sanidade e combate. |
| Dados da campanha ficam em servidores de terceiros; privacidade e propriedade do conteúdo são limitadas. | Arquitetura local-first: SQLite (WAL) no disco do Guardião, backup/exportação em JSON, mesas multi-banco isoladas. |
| Ferramentas de IA para RPG são desconectadas da mesa (não conseguem rolar dados, revelar pistas, trocar cenas ou tocar áudio). | Integração MCP + APIs internas com *Human-in-the-Loop* para o Guardião delegar ações à IA com confirmação. |
| Preparar sessões de horror exige gerenciar pistas, handouts, NPCs, mapas e trilha sonora em ferramentas separadas. | Ambiente unificado: canvas tático (PixiJS), diário, quadro de investigação, soundboard e chat persistente sincronizados. |

---

## 3. Objetivos & Métricas de Sucesso

### Objetivos do Produto
1. Tornar a condução de uma sessão de CoC 7e mais fluida e imersiva, reduzindo consultas manuais ao livro.
2. Garantir que segredos do Guardião (cenas ocultas, pistas não reveladas, atributos de NPCs) nunca cheguem ao cliente dos jogadores.
3. Permitir que um Guardião sem conhecimento técnico opere a mesa (criar mundo, criar investigador, rodar cena, tocar áudio) sem editar arquivos.
4. Habilitar automação assistida por IA (MCP/agentes) sem comprometer o controle do Guardião sobre ações visíveis aos jogadores.

### Métricas de Sucesso (Propostas)
- **Tempo de setup de mesa:** < 5 min para criar um mundo, um investigador e iniciar a primeira cena.
- **Tempo de resolução de teste:** 1 clique da ficha até card de rolagem no chat (ou roleta animada).
- **Cobertura de regras:** 100% das regras do Capítulo 3–6 do livro aplicadas automaticamente (derivados, níveis de sucesso, sanidade, ferimentos).
- **Isolamento de dados:** 0 vazamentos de dados ocultos para o papel `player` (validado por teste de integração e inspeção de payload).
- **Qualidade:** `tsc --noEmit` sem erros; suíte de testes unitários para `coc7eRules.ts` e serviços; E2E Playwright multi-sessão verde.

---

## 4. Público-Alvo & Personas

| Persona | Papel | Necessidades |
| :--- | :--- | :--- |
| **Keeper / Guardião** | Administrador da mesa; roda Electron | Controle absoluto de cenas, pistas, NPCs, áudio e regras; painel de visão geral; automação de dados e sanidade; ferramentas de IA. |
| **Investigador** | Jogador; acessa via navegador | Ficha própria editável e clicável; mover apenas seu token; diário e pistas liberadas; rolagens visíveis/ocultas; anotações no quadro de investigação. |
| **Observador / Convidado** | Jogador sem personagem atribuído | Acesso somente leitura ao acervo liberado. |
| **Agente de IA / n8n** | Consumidor das APIs internas e MCP | Ler estado da mesa (resources) e executar ações (tools) com autorização e confirmação do Guardião. |

---

## 5. Arquitetura & Stack

```
+-----------------------------+      +-----------------------------+
|  Desktop (Electron)         |      |  Browser (Jogadores)        |
|  Keeper · Client React      |<---->|  Client React               |
+--------------+--------------+      +--------------+--------------+
               |                                    |
               +----------------+-------------------+
                                | Socket.io (RTC) + REST
                                v
                 +-------------------------------+
                 |  Server (Node.js + Express)   |
                 |  Services · Routes · Sockets  |
                 |  better-sqlite3 (WAL)         |
                 +---------------+---------------+
                                 |  worlds/<slug>.db, public/uploads
                                 v
                 +-------------------------------+
                 |  MCP (Streamable HTTP/SSE)    |
                 |  OpenAPI 3.0 -> Tools (66)    |
                 +-------------------------------+
```

### Stack Tecnológico

| Camada | Tecnologias |
| :--- | :--- |
| **Client** | React 18, Vite, PixiJS 7 (`@pixi/react`) para canvas WebGL, Zustand (9 stores), Tailwind CSS, TypeScript |
| **Server** | Node.js, Express 4, Socket.io 4, better-sqlite3 (WAL), TypeScript |
| **Desktop Shell** | Electron 26 (`contextIsolation: true`, `nodeIntegration: false`) |
| **MCP** | TypeScript, `@modelcontextprotocol/sdk`, Streamable HTTP + SSE + stdio, compilado a partir da spec OpenAPI 3.0 |
| **Mídia & Áudio** | Uploads base64 → arquivos físicos em `/public/uploads`; Web Audio API (Roleta D100); PeerJS (WebRTC opcional) |
| **Distribuição** | `electron-builder` (Windows/Linux/macOS); servidor compatível com Docker/Traefik (~1 vCPU / 1 GB RAM) |

### Estrutura de Pastas (Atual)

```text
/client   → UI React, regras CoC 7e (utils/coc7eRules.ts), stores Zustand, componentes
/server   → Express + Socket.io; routes/ (11), services/ (9), sockets/, db/ (connection, schema, seed)
/desktop  → main.ts (Electron shell)
/mcp      → Servidor MCP (core, http, index) + README
/worlds   → Bancos SQLite isolados por mesa + registry.json (runtime)
/public   → Assets e uploads de usuários
/server/swagger.ts → 66 operações OpenAPI 3.0
```

---

## 6. Escopo Funcional & Status de Implementação

### 6.1 Gestão de Campanhas, Usuários e Permissões
- [x] **Persistência Local-First & Tempo Real:** SQLite (WAL) e sincronização multiusuário via Socket.io.
- [x] **Papéis Autenticados & Simulação de Visão:** Distinção formal entre `keeper` (acesso total e visão irrestrita) e `player` (restrito ao seu investigador atribuído e materiais liberados), com alternância/simulação de visão na interface.
- [x] **Página Inicial do Guardião (`KeeperHomeHub`) & Mesas Multi-Banco (`.db`):** Criação de histórias isoladas (`worlds/<slug>.db`), alternância em tempo real, metadados (sessão, data no jogo, era), inspetor/limpeza de histórico, gestão de senhas (Guardião e jogadores) e **backup/exportação JSON**.
- [x] **Permissões Granulares (modelo FoundryVTT — Proprietário / Observador / Oculto):**
  - **Cenas (`Scenes`):** Só aparecem aos investigadores mediante liberação explícita (`👁️ Liberada` / `🔒 Oculta`), com overlay de bloqueio caso o Guardião esteja preparando uma cena oculta.
  - **NPCs e Tokens:** PV e bloco tático de combate permanecem 100% ocultos para jogadores (hover do mapa, Diário e barra lateral).
  - **Fichas e Documentos:** *Proprietário* (edita e rola a própria ficha), *Observador* (somente leitura) e *Oculto* (handouts e pistas secretas).
- [x] **Ambientação / Era (1920 Clássica vs. Moderna):** Filtra automaticamente perícias exclusivas da Era Moderna (*Usar Computadores*, *Eletrônica*) e ajusta tabelas financeiras do Nível de Crédito.

### 6.2 Motor de Dados e Regras (CoC 7e)
- [x] **Rolador Poliedral & D100 (`DiceRollerPopover`):** D100 (dezena + unidade), D4, D6, D8, D10, D12, D20, Fudge, fórmulas compostas (`1D6+1+2D4+DX`), perícias integradas e matriz rápida de multiplicadores (1 a 6).
- [x] **Cálculo Automático de Níveis de Sucesso:**
  - **Crítico:** `01` · **Extremo:** $\le 1/5$ · **Difícil (Sólido):** $\le 1/2$ · **Regular:** $\le$ valor · **Falha:** $>$ valor · **Desastre (Fumble):** `96–100` (ou `100` conforme a faixa de perícia).
- [x] **Dados de Bônus (+1B/+2B) e Penalidade (+1P/+2P):** Rolagem de dezenas extras selecionando automaticamente o menor (bônus) ou maior (penalidade) resultado.
- [x] **Roleta D100 Sincronizada:** Modal Canvas 2D de 100 setores com física de frenagem cúbica, áudio mecânico/impacto/horror via Web Audio API, disparo via `DiceRollerPopover` ou ficha (`CharacterSheet`), transmissão `roulette:spin`, **Ponteiro Duplo** (latão dourado na dezena vencedora + ponteiro espectral na descartada), modo carmesim com pitch grave para **Testes Forçados (Pushed Rolls)** e **5 velocidades** (*Relâmpago* 1.2s, *Rápido* 2.5s, *Normal* 4.5s [padrão], *Tenso* 6.5s e *Dramático* 9s).
- [x] **Modos de Visibilidade:** Público (`Todos`), Guardião (`DM`) e Rolagem Cega (`Segredo` — essencial para *Psicologia*, *Navegação*, *Encontrar* e *Escutar*).
- [ ] **Forçar o Teste (*Pushing Rolls*) no Chat:** Botão interativo no card após falha elegível (bloqueado para combate, Sanidade, Sorte e dano) com aviso de consequências.
- [ ] **Gasto de Sorte Pós-Rolagem:** Redução do resultado do dado gastando pontos de Sorte até atingir o limiar de sucesso (quando permitido pelo Guardião).
- [ ] **Testes Combinados e Resistidos:** Comparação de uma rolagem contra duas perícias simultâneas e resolução de disputas comparando níveis de sucesso.

### 6.3 Fichas de Investigador, NPCs e Criaturas
- [x] **Assistente de Criação em 5 Etapas (Capítulo 3):** Métodos do livro (`3D6×5`, `(2D6+6)×5`, Comprar Pontos, Tiro Rápido, distribuição livre), modificadores automáticos de idade (15–90 anos, penalidades em atributos/MOV e melhorias de EDU), ocupações e distribuição de pontos.
- [x] **Cálculos Automáticos da Ficha:** Metades ($\lfloor v/2 \rfloor$) e quintos ($\lfloor v/5 \rfloor$), **PV Máx** ($\lfloor(CON+TAM)/10\rfloor$), **PM Máx** ($\lfloor POD/5\rfloor$), **SAN Inicial** ($= POD$), **SAN Máxima** ($99 - \text{Mythos de Cthulhu}$), **Dano Extra (DX)**, **Corpo**, **MOV** e finanças por Nível de Crédito e Era (Dinheiro em Mãos, Patrimônio, Nível de Gastos).
- [x] **Ficha Interativa (`CharacterSheet.tsx`):** Rolagens clicáveis em atributos e perícias, especializações customizadas (*Arte e Ofício*, *Ciência*, *Lutar*, *Armas de Fogo*, *Língua*, *Pilotar*, *Sobrevivência*), upload físico de retrato (`avatarUrl`) e antecedentes completos com destaque da **Conexão-Chave** (`*`).
- [x] **Fichas Táticas de NPCs e Criaturas no Journal:** Vinculadas a cenas com Ocupação/Papel, PV ajustável em tempo real (`-/+`), Perda de Sanidade (`1/1D10`), Atitude (*Aliado, Neutro, Hostil, Desconhecido*), ataques, perícias e retrato.
- [ ] **Checkboxes de Melhoria & Fase de Desenvolvimento:** Marcação automática em sucessos (exceto *Mythos de Cthulhu* e *Nível de Crédito*) e botão de rolagem em lote ao fim do cenário.
- [ ] **Modal de Combate de NPCs/Monstros:** Rolagem direta de ataques e perda de SAN em 1 clique.

### 6.4 Sanidade, Combate, Ferimentos e Perseguições
- [x] **Rastreamento Contínuo:** PV, SAN, PM e atributos de combate (Corpo, DX, Esquiva).
- [ ] **Teste de Sanidade Automatizado:** Entrada `sucesso/falha` (ex.: `1/1D10`) com dedução imediata e alertas de **Insanidade Temporária** (perda $\ge 5$ pts num único teste → dispara teste de INT) e **Insanidade Indefinida** (perda $\ge 1/5$ da SAN atual num dia de jogo), além de registro rápido de Fobias/Manias.
- [ ] **Rastreador de Combate (Turn Tracker):** Ordenação por **DES** (+50 para arma de fogo sacada), suporte a Lutar vs. Contra-atacar/Esquivar, Manobras de Luta (comparando Corpo) e Desvantagem Numérica.
- [ ] **Armas de Fogo:** Munição, taxa de tiro, defeito (falha mecânica), alcance, rajadas e bônus/penalidade por queima-roupa ou cobertura.
- [ ] **Ferimentos e Cura:** Marcação automática de **Lesão Grave** (dano único $\ge 1/2$ PV Máx), **Inconsciente** (0 PV sem Lesão Grave) e **Morrendo** (0 PV com Lesão Grave); controle de limite de **Primeiros Socorros** (+1 PV / estabilização) e **Medicina** (+1D3 PV) por ferimento.
- [ ] **Módulo de Perseguições (Chase Tracker):** Trilha visual de pontos/obstáculos e Ações de Movimento baseadas em **MOV**.

### 6.5 Mesa Virtual (Canvas), Mapas, Iluminação e Tokens
- [x] **Canvas PixiJS (WebGL) & Dois Tipos de Cena:** Pan/zoom fluido, cenas `grid` (grade tática com *snap-to-grid*) e `image` (plantas arquitetônicas, fotos e mapas regionais; presets *Casa Corbitt* e *Arkham 1920* + upload físico em `/public/uploads` com buffer Socket.io de 50 MB).
- [x] **Calibração Fina de Grade & Proporções (`📐 Ajustar Grade`):** Grade estritamente delimitada às dimensões da imagem carregada, *Offset X/Y* pixel a pixel, opacidade dinâmica (5%–95%), 5 densidades de célula (`60`, `45`, `35`, `25`, `15` px) casadas com 5 predefinições de token (`12`, `18`, `24`, `32`, `44` px) mantendo ~80% de ocupação da célula e botão `Auto`.
- [x] **Tokens & Permissões Estritas:** Medalhões circulares com retrato e anel colorido único por investigador (espelhado na sidebar), adição/remoção rápida (`[ + Mapa ]`, drag-and-drop, botão direito, `✕` no hover, `Delete`/`Backspace`). Jogador move apenas o token do seu `assignedInvestigatorId`; Guardião move todos.
- [x] **Tokens Automáticos de NPCs ao Revelar:** Revelar NPC no Journal (`🔒 Oculto` → `👁️ Revelado`) ou arrastá-lo posiciona automaticamente seu token na cena associada com aro colorido por atitude (Vermelho Hostil, Âmbar Neutro, Esmeralda Aliado, Roxo Desconhecido); ocultá-lo remove o token.
- [x] **Gestão de Cenas, Reordenação & Ferramentas:** Contadores `👤X 🔍Y` por cena, drag-and-drop (`sort_order` no SQLite) para Cenas/Investigadores/Journal, controles rápidos (Grid ON/OFF, Snap ON/OFF, Centralizar Câmera) e ferramentas de medição, desenho livre e seleção.
- [ ] **Fog of War, LOS e Iluminação Dinâmica:** Névoa de guerra manual/automática, paredes, portas interativas (abrir/fechar/trancar), janelas e fontes de luz acopláveis a tokens/cenário.
- [ ] **Camadas & Status em Tokens:** Separação Mapa/Tokens/Objetos/Desenho/Camada do Guardião; barras configuráveis (PV, SAN, PM), marcadores de condição e rotação/visão direcional; integração dos botões de zoom da `BottomBar` e pings de atenção.

### 6.6 Investigação, Pistas, Diários e Áudio
- [x] **Mesa de Som (Soundboard):** 8 loops contínuos de ambiência, 16 SFX pontuais, gritos aleatórios e controle de volume sincronizados via Socket.io (controle exclusivo do Guardião).
- [x] **Journal Integrado às Cenas:** NPCs, Itens/Pistas (`Clues`) e Handouts vinculados a `sceneId`, filtros por Cena Ativa/categoria, vínculo por drag-and-drop sobre cena, reordenação persistida e botão **`📌 Enviar ao Quadro de Pistas`**.
- [x] **Quadro de Investigação (`InvestigationBoard`) & Chat:** Mural colaborativo (*corkboard*) com post-its sincronizados; chat persistente em SQLite com cards de rolagem e comando `/r`.
- [ ] **Evoluções de Investigação & Comunicação:** Exibição de handouts em pop-up tela cheia sincronizado (para todos ou jogadores específicos); linhas/barbantes e upload direto de evidências no Quadro; editor rich-text com links internos; sussurros privados (`/w`), falas como personagem e WebRTC opcional; playlists customizáveis e gatilhos de áudio por cena.

### 6.7 Compêndios e Ferramentas do Guardião
- [x] **Base Compilada em TypeScript:** Regras, ocupações e perícias da 7ª Edição + `DiceRollerPopover`.
- [ ] **Compêndios Pesquisáveis (Drag-and-Drop):** Ocupações, Armas (1920/Modernas), Equipamentos, Monstros/Deuses do Mythos, Tomos/Grimório e tabelas aleatórias (Antecedentes, Fobias, Manias, Surtos), com importação/exportação.
- [ ] **Keeper Screen & Macros:** Painel condensado em tempo real (PV, SAN, Sorte, *Encontrar*, *Escutar*, *Psicologia* de todos os investigadores) e personalização da Barra de Macros (`1` a `0`).

### 6.8 Chat do Guardião (IA), APIs Internas e MCP
- [x] **Servidor MCP Base (`/mcp`):** Streamable HTTP/SSE/stdio (`http://localhost:3000/mcp`, `/mcp/info`), 66 operações REST compiladas automaticamente do OpenAPI 3.0 em Tools, resources `abyss://*` e prompts CoC 7e.
- [ ] **APIs Internas (`/server`):** Middleware `INTERNAL_API_TOKEN`; `POST /api/keeper-agent/chat` (texto, imagem, áudio → motor local/BYOK ou webhook n8n); rotas internas `POST /internal/scenes`, `/internal/handouts`, `/internal/soundboard`, `/internal/roulette`, `/internal/corkboard`.
- [ ] **Servidores/Agentes MCP Especializados & Resources Readonly:**
  - Conexão SQLite `readonly` (WAL) expondo `abyss://keeper/screen`, `abyss://chat/recent`, `abyss://journal/handouts`, `abyss://corkboard/notes`.
  - `mcp-abyss-director`: `set_ambience_loop`, `play_sfx`, `switch_scene`, `trigger_roulette`.
  - `mcp-abyss-keeper`: `roll_blind_check`, `apply_sanity_loss`, `create_quick_npc`.
  - `mcp-abyss-scribe`: `transcribe_session_audio` (Whisper), `draft_handout`, `reveal_handout`, `pin_corkboard_note`.
  - `mcp-abyss-media`: `generate_scene_image` (ComfyUI/API), `describe_scene_sensory` (Ollama), `roll_insanity_table`.
- [ ] **Interface do Chat do Guardião (`/client` & Electron):** Painel exclusivo do Guardião com envio de arquivos (áudio para transcrição, imagens/PDFs para cenas e handouts), confirmação **Human-in-the-Loop** (`[Confirmar]` / `[Cancelar]`) antes de ações visíveis aos jogadores e configuração de provedor (Ollama/BYOK/n8n).

### 6.9 Segurança & Controle de Acesso (P0 — bloqueador para multiplayer remoto)
Detalhado em [MELHORIAS.md](./MELHORIAS.md). Itens obrigatórios:
- Middleware `requireAuth`/`requireKeeper` em REST e `io.use(...)` em Socket.io, validando token e papel no servidor (hoje a checagem é apenas na UI).
- Serialização por papel no `state:init` / broadcast (players recebem apenas cenas/Journal liberados; atributos de NPCs omitidos).
- Permissão por omissão (*deny by default*) no cliente (`isKeeper = currentUser?.role === 'keeper'`, sem fallback para `null`).
- Hash de senha com `scrypt` + salt aleatório + `timingSafeEqual` (migração transparente do formato legado).
- Uploads restritos a raster (com validação de *magic bytes*), bloqueio de SVG, CSP em `/uploads`, limite JSON global 1–2 MB (50 MB só em upload), CORS configurável via env.

### 6.10 Qualidade & Arquitetura Técnica (P1–P3)
- Serviços e rotas já extraídos de `server/index.ts` (`services/`, `routes/`, `sockets/`, `db/`).
- Pendente: decomposição dos componentes > 1.000 linhas (`LeftSidebar`, `JournalModule`, `BoardCanvas`, `InvestigatorCreator`, `KeeperHomeHub`), hook `useSocketSync`, diretório `shared/types` + validação `zod`, tipagem Socket.io ponta a ponta, migrações versionadas (`PRAGMA user_version`) + índices, ESLint/Prettier, limpeza de deps (`nodemon`, `ts-node`).
- Pendente: **suíte de testes** — Vitest (unitários de `coc7eRules` e stores), Vitest + Supertest + socket.io-client (integração de serviços/rotas/sockets/MCP), Playwright (E2E multi-sessão Keeper + Jogador).

---

## 7. Requisitos Não Funcionais

| Categoria | Requisito |
| :--- | :--- |
| **Privacidade & Local-first** | Dados persistidos localmente (SQLite WAL em `worlds/`), sem telemetria obrigatória; backup exportável em JSON. Em produção, bancos em `~/.abyssal-vtt`. |
| **Segurança** | Autorização validada no servidor; segredos do Guardião nunca serializados para `player`; senhas com `scrypt`; uploads sanitizados. |
| **Desempenho** | Renderização pesada na GPU do cliente (PixiJS/WebGL); servidor leve (~1 vCPU / 1 GB RAM para mesa ativa); imagens fora do payload WebSocket (limite 50 MB). |
| **Confiabilidade** | SQLite em WAL, prepared statements, transações atômicas; volume de dados em disco local (não SMB/NFS). |
| **Compatibilidade** | Node.js 18+; Electron 26 (Windows/Linux/macOS); navegadores modernos (WebGL). |
| **Portabilidade** | Servidor isolável em Docker/Traefik; acesso remoto via Cloudflare Tunnel/Tailscale. |
| **Extensibilidade** | Contratos OpenAPI 3.0 como fonte única para REST e MCP; regras CoC isoladas em `coc7eRules.ts`. |
| **Tipagem** | TypeScript estrito (`strict: true`) em toda a stack. |
| **Implantação** | `npm run dev` (server + client), `npm run dev:desktop` (Electron), `npm run build` (instaladores). |
| **Observabilidade** | (A definir) logs estruturados no servidor e tratamento centralizado de erros. |

### Dimensionamento Recomendado para Container (Docker / Traefik)
Como toda a renderização pesada (`PixiJS / WebGL`) ocorre na GPU do cliente, o container do servidor (`Node.js + Socket.io + better-sqlite3 WAL`) é extremamente leve:

| Cenário | vCPU (Núcleos) | Memória RAM (Limite / Reserva) | Armazenamento |
| :--- | :--- | :--- | :--- |
| **Mínimo** *(1 mesa, 4–6 jogadores)* | `0.5 vCPU` | `512 MB` / `256 MB` | `2 GB` SSD local |
| **Recomendado** *(Mesa ativa + uploads de mapas/áudio)* | **`1.0 a 2.0 vCPU`** | **`1 GB` / `512 MB`** | **`10–20 GB` SSD/NVMe local** |
| **Com IA Local** *(Container `ollama` separado)* | `+4 a 8 vCPUs` | `+8 a 16 GB RAM` *(ou GPU 6–8 GB VRAM)* | `+15 GB` para modelos 7B/8B |

> **Nota para SQLite WAL:** Monte sempre o volume de dados (`worlds/*.db`, `.db-wal`, `.db-shm` e `/public/uploads`) em disco local SSD/NVMe do host — evite volumes de rede SMB/NFS.

---

## 8. Experiência do Usuário (Fluxos-Chave)

1. **Abertura de Mesa (Keeper):** Electron → `KeeperHomeHub` → criar mundo / selecionar mesa → definir era → abrir cena → liberar aos jogadores.
2. **Criação de Investigador (Jogador):** login → assistente 5 etapas → ficha gerada com derivados e finanças → atribuição do token no mapa.
3. **Cena de Investigação:** Guardião cria cena (`grid`/`image`), calibra grade, adiciona NPCs no Journal → revelar NPC cria token; arrastar pista para o quadro; tocar ambiência na soundboard.
4. **Teste de Perícia:** clicar na perícia → `DiceRollerPopover` (ou modo Roleta) → seleção de bônus/penalidade e visibilidade → resultado classificado exibido como card no chat (ou roleta sincronizada).
5. **Assistência por IA:** Guardião conversa no Chat do Guardião → agente consulta resources MCP → propõe ação (ex.: revelar handout, trocar cena, aplicar perda de SAN) → `[Confirmar]` → execução via API interna → broadcast Socket.io.

---

## 9. Roadmap Priorizado

| Fase | Escopo | Resultado Esperado |
| :--- | :--- | :--- |
| **Fase 0 — Segurança (P0)** | Auth/autorização em REST e Socket.io, serialização por papel, deny-by-default no cliente, hash `scrypt`, hardening de uploads/CORS. | Pronto para exposição remota segura. |
| **Fase 1 — Regras Completas** | Pushed Rolls no chat, Gasto de Sorte, Testes Combinados/Resistidos, Teste de Sanidade + insanidades, Turn Tracker, armas de fogo, ferimentos/cura, Fase de Desenvolvimento e checkboxes de melhoria. | Mesa funcional de ponta a ponta para combate, horror e progressão. |
| **Fase 2 — Mesa Tática Avançada** | Fog of War + LOS, iluminação dinâmica, paredes/portas/janelas, camadas, barras/marcadores nos tokens, zoom da `BottomBar`, Chase Tracker. | Atmosfera tática comparável a VTTs de referência. |
| **Fase 3 — Investigação & Compêndios** | Compêndios pesquisáveis com drag-and-drop, Keeper Screen, macros, barbantes no quadro, upload de evidências, `/w`, editor rich-text. | Ferramentas completas de preparo e condução. |
| **Fase 4 — IA & MCP** | `INTERNAL_API_TOKEN`, endpoints internos, Chat do Guardião com HITL, 4 agentes MCP especializados (director/keeper/scribe/media). | Automação assistida por IA segura e sincronizada. |
| **Fase 5 — Qualidade & DX** | Decomposição de componentes, `shared/` + `zod`, tipagem Socket.io, migrações versionadas + índices, ESLint/Prettier, testes Vitest/Supertest/Playwright. | Base sustentável para evolução contínua. |

---

## 10. Fora de Escopo (nesta versão)

- Sistemas de regras além de Call of Cthulhu 7ª Edição *(previsto apenas para a V2.0 — ver [PRODUTO_ROADMAP.md](./PRODUTO_ROADMAP.md))*.
- Hospedagem SaaS gerenciada ou sistema de créditos de IA em nuvem *(previsto para evolução comercial V2.0 — ver [PRODUTO_ROADMAP.md](./PRODUTO_ROADMAP.md); a V1.0 permanece local-first com BYOK)*.
- Loja de conteúdo/mercado integrado.
- Vídeo/WebRTC como requisito obrigatório (opcional, com integração limpa ao Discord).
- Aplicativo mobile nativo.

---

## 11. Riscos & Mitigações

| Risco | Impacto | Mitigação |
| :--- | :--- | :--- |
| Permissões apenas no cliente (P0 aberto) → jogador acessa dados ocultos via DevTools/requisições diretas. | Alto | Priorizar Fase 0 antes de qualquer uso remoto; testes de integração de autorização. |
| Monolitos e ausência de testes dificultam evolução. | Médio | Decomposição incremental + `shared/` e suíte Vitest. |
| Uploads maliciosos (SVG/Stored XSS) e CORS aberto. | Alto | Hardening P0 e CSP na rota de uploads. |
| SQLite em volumes de rede corrompe/degrada. | Médio | Documentar requisito de disco local SSD/NVMe; WAL. |
| Dependência de LLM local exige hardware (GPU/VRAM). | Médio | Suportar modo webhook n8n/API externa como alternativa; IA é opcional. |
| Regras de CoC 7e complexas e sujeitas a erro de interpretação. | Médio | Isolar em `coc7eRules.ts` com testes unitários contra o livro. |

---

## 12. Critérios de Aceitação (Release 1.0)

- [ ] **Segurança:** todas as rotas REST e eventos Socket.io exigem autenticação; `player` não recebe dados ocultos em nenhum payload; senhas em `scrypt`; uploads restritos a raster com CSP.
- [ ] **Regras:** Teste de Sanidade, Pushed Rolls, Gasto de Sorte, Turn Tracker e lesões funcionando com cards de chat e sincronização.
- [ ] **Mesa:** Fog of War + LOS, iluminação e portas funcionais; tokens com barras PV/SAN/PM e condições.
- [ ] **Investigação:** Quadro de Investigação com conexões; Journal com rich-text e handouts em tela cheia sincronizados.
- [ ] **IA:** Chat do Guardião com HITL e 4 agentes MCP operando sobre a mesa com confirmação.
- [ ] **Qualidade:** `tsc --noEmit` limpo, ESLint/Prettier configurados, testes unitários/integração/E2E verdes, build `electron-builder` reproduzível.
- [ ] **Operação:** Docker/Traefik documentado e validado; exportação/backup por mesa corrigida e testada.

---

## 13. Glossário

- **VTT:** Virtual Tabletop — mesa virtual para RPG.
- **Keeper / Guardião:** Mestre de jogo em Call of Cthulhu.
- **Pushed Roll (Forçar Teste):** segunda tentativa após falha, com consequências.
- **Fog of War / LOS:** Névoa de guerra e linha de visão.
- **HITL (Human-in-the-Loop):** confirmação humana antes de ações críticas da IA.
- **MCP:** Model Context Protocol — protocolo de integração de ferramentas para agentes de IA.
- **WAL:** Write-Ahead Logging do SQLite, modo de persistência concorrente.

---

## 14. Referências

- [`README.md`](../README.md) — visão geral do repositório, stack, instalação e comandos de execução.
- [`MELHORIAS.md`](./MELHORIAS.md) — diagnóstico técnico, segurança, plano de refatoração e especificação técnica de UX/features validadas.
- [`PRODUTO_ROADMAP.md`](./PRODUTO_ROADMAP.md) — síntese de pesquisa/validação com mestres, benchmarking competitivo, roadmap V1→V2 e estratégia de monetização.
- [`mcp/README.md`](../mcp/README.md) — configuração e tools do servidor MCP.
- [`server/swagger.ts`](../server/swagger.ts) — contrato OpenAPI 3.0 (66 operações).
- [`client/utils/coc7eRules.ts`](../client/utils/coc7eRules.ts) — motor de regras de Call of Cthulhu 7e.
