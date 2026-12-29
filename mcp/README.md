# ABYSS VTT — Servidor MCP (Model Context Protocol)

Servidor **MCP** construído diretamente sobre a especificação **OpenAPI 3.0 / Swagger** (`/api/openapi.json`) do **Abyss Virtual Tabletop (Call of Cthulhu 7ª Edição)**.

Todas as **64 operações REST** do Swagger são compiladas automaticamente em **Tools MCP**, além de **Resources** (`abyss://*`) e **Prompts** para o Guardião, mantendo sincronização instantânea com o tabuleiro via Socket.io.

---

## 🚀 Modos de Conexão

### 1. Streamable HTTP / SSE Integrado (Recomendado — sobe junto com `npm run dev`)
Ao rodar `npm run dev`, o servidor Express já expõe o MCP na porta `3000`:

- **Streamable HTTP (`POST`/`GET`/`DELETE`):** `http://localhost:3000/mcp`
- **SSE Legacy (`GET` + `POST`):** `http://localhost:3000/mcp/sse`
- **Inspeção das Tools geradas do Swagger:** `http://localhost:3000/mcp/info`

Exemplo de configuração HTTP no **Antigravity** (`C:\Users\MAD\.gemini\config\mcp_config.json`):
```json
{
  "mcpServers": {
    "abyss-vtt": {
      "url": "http://localhost:3000/mcp"
    }
  }
}
```

### 2. Transporte `stdio` (Claude Desktop, Cursor, Antigravity, VS Code)
Para clientes que iniciam o processo localmente via `stdio` (certifique-se de que a API do Abyss VTT esteja rodando em `http://localhost:3000`):

```json
{
  "mcpServers": {
    "abyss-vtt": {
      "command": "node",
      "args": [
        "c:/Users/MAD/Desktop/PROJECTS/ABYSS_VTT/node_modules/tsx/dist/cli.mjs",
        "c:/Users/MAD/Desktop/PROJECTS/ABYSS_VTT/mcp/index.ts"
      ],
      "env": {
        "ABYSS_API_URL": "http://localhost:3000"
      }
    }
  }
}
```

### 3. Servidor MCP HTTP Standalone (Porta separada)
Caso queira rodar o MCP HTTP isolado em outra porta (padrão `3001`):
```bash
npm run mcp:http
```

---

## 🛠️ Grupos de Tools Expostas (via Swagger)

- **Worlds (`Mesas & Campanhas`):** `list_worlds`, `get_world`, `create_world`, `update_world`, `switch_world`, `export_world`, `clear_world_history`, `delete_world`
- **Investigators (`Fichas CoC 7e`):** `list_investigators`, `get_investigator`, `create_investigator`, `update_investigator`, `reorder_investigators`, `delete_investigator`
- **Scenes (`Cenas & Mapas`):** `list_scenes`, `get_scene`, `get_active_scene`, `set_active_scene`, `create_scene`, `update_scene`, `set_scene_visibility`, `reorder_scenes`, `delete_scene`
- **Tokens (`Tabuleiro Tático`):** `list_tokens`, `get_token`, `create_token`, `update_token`, `delete_token`
- **Journal (`NPCs, Pistas, Itens & Handouts`):** `list_journal_entries`, `get_journal_entry`, `create_journal_entry`, `update_journal_entry`, `set_journal_visibility`, `reorder_journal_entries`, `delete_journal_entry`
- **Notes (`Quadro de Investigação`):** `list_notes`, `get_note`, `create_note`, `update_note`, `delete_note`
- **Chat (`Mensagens & Rolagens`):** `list_chat_messages`, `get_chat_message`, `send_chat_message`, `update_chat_message`, `delete_chat_message`, `clear_chat_messages`
- **Users & Auth:** `list_users`, `get_user`, `create_user`, `update_user`, `assign_user_investigator`, `delete_user`, `auth_login`, `auth_register`, `auth_me`, `auth_logout`, `auth_change_password`
- **Settings & Uploads:** `list_settings`, `get_setting`, `set_setting`, `delete_setting`, `list_uploads`, `upload_image`, `delete_upload`
