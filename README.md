# ABYSS VIRTUAL TABLETOP

Mesa virtual (*Virtual Tabletop*) **local-first** focada em atmosfera, privacidade e automação de regras para campanhas de **Call of Cthulhu (7ª Edição)** — projetada para rodar nativamente via Electron para o Guardião (*Keeper*) e no navegador para os Investigadores.

---

## ✨ Destaques

* **Local-First & Multi-Mesa:** Cada campanha é um banco SQLite isolado (`worlds/<slug>.db` em modo WAL) com backup/exportação em JSON e controle estrito de visibilidade entre Guardião e Jogadores.
* **Regras Nativas de CoC 7e:** Assistente de criação de investigador em 5 etapas, cálculo automático de derivados/finanças, níveis de sucesso D100 e dados de bônus/penalidade.
* **Tabuleiro WebGL & Investigação:** Canvas tático em PixiJS com calibração fina de grade, tokens proporcionais, Diário integrado às cenas e Quadro de Investigação (*corkboard*).
* **Integração Nativa com IA (MCP):** Servidor Model Context Protocol compilado automaticamente da especificação OpenAPI 3.0 (`/api/openapi.json`), expondo as operações da mesa para agentes de IA.

---

## 🛠️ Stack Tecnológico

* **Frontend (`/client`):** React 18, Vite, PixiJS 7 (WebGL Canvas), Zustand, Tailwind CSS, TypeScript.
* **Backend (`/server`):** Node.js, Express 4, Socket.io 4 (Multiplayer RTC), `better-sqlite3` (WAL), OpenAPI 3.0.
* **Desktop Shell (`/desktop`):** Electron 26 (`contextIsolation: true`, `nodeIntegration: false`).
* **IA & Automação (`/mcp`):** Servidor MCP em TypeScript (Streamable HTTP, SSE e `stdio`).

---

## 📐 Estrutura do Repositório

```text
├── client/     # Interface React, stores Zustand, canvas PixiJS, fichas e journal
├── server/     # API REST (Express), eventos Socket.io, serviços e persistência SQLite
├── desktop/    # Processo principal do aplicativo Electron (visão do Guardião)
├── mcp/        # Servidor Model Context Protocol integrado ao OpenAPI do servidor
├── public/     # Assets estáticos (mapas e uploads locais)
├── worlds/     # Bancos SQLite (.db) das campanhas e registry.json (gerados em runtime)
└── docs/       # Documentação de produto, roadmap, arquitetura e backlog técnico
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
* **Node.js** `v18+`

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar Servidor + Cliente Web (Desenvolvimento)
Sobe a API/Socket.io na porta `3000` e o cliente Vite na porta `5173`:
```bash
npm run dev
```
*(Jogadores remotos podem acessar a porta `5173` ou `3000` em build estático quando exposta na rede local ou via túnel como Cloudflare/Tailscale).*

### 3. Iniciar o Aplicativo Desktop (Guardião — Opcional)
Em outro terminal, com o `npm run dev` ativo:
```bash
npm run dev:desktop
```

### Outros Comandos Úteis
| Comando | Descrição |
| :--- | :--- |
| `npm run typecheck` | Valida a tipagem TypeScript (`tsc --noEmit`) em toda a stack |
| `npm run build` | Compila frontend, shell Electron e gera instaladores via `electron-builder` |
| `npm run mcp` | Inicia o servidor MCP em modo `stdio` |
| `npm run mcp:http` | Inicia o servidor MCP standalone via HTTP/SSE |

---

## 📚 Documentação

Toda a especificação detalhada do projeto está organizada em [`/docs`](./docs):

* **[PRD — Requisitos de Produto (`docs/PRD.md`)](./docs/PRD.md):** Escopo funcional completo de *Call of Cthulhu 7e*, checklist de status (`[x]` implementado / `[ ]` pendente), arquitetura, dimensionamento Docker e critérios de aceitação.
* **[Validação & Roadmap de Produto (`docs/PRODUTO_ROADMAP.md`)](./docs/PRODUTO_ROADMAP.md):** Pesquisa e validação com mestres, benchmarking competitivo, diretrizes de UX, evolução V1.0 → V2.0 e estratégia de monetização.
* **[Melhorias Técnicas & Plano de Implementação (`docs/MELHORIAS.md`)](./docs/MELHORIAS.md):** Diagnóstico de segurança (P0), refatoração arquitetural, suíte de testes (QA) e plano técnico para UX *Clean Canvas*, Chat de IA embutido, *Fog of War* e áudio por cena.
* **[Guia do Servidor MCP (`mcp/README.md`)](./mcp/README.md):** Configuração de clientes MCP, variáveis de ambiente, *tools*, *resources* e *prompts*.
# VTT_ABYSS
