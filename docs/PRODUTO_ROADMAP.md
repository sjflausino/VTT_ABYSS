# 🧭 Validação de Produto, Posicionamento & Roadmap — Abyss VTT

> Documento vivo de descoberta de produto (*User Research*), diretrizes de UX, roadmap funcional e estratégia de distribuição/monetização.
> Complementa o [PRD.md](./PRD.md) (requisitos da v1.0) e o [MELHORIAS.md](./MELHORIAS.md) (arquitetura, segurança e plano técnico).

---

## 1. Síntese da Entrevista de Validação (Playtest / Demo com Mestre)

**Contexto da demonstração:** Apresentação de uma aventura *one-shot* de *Call of Cthulhu* (*Um Farol na Escuridão* / *Beacon Island*) montada integralmente por IA via MCP a partir do PDF (cenas, mapas extraídos, grid, fichas de investigadores, pistas do diário e geração ao vivo de um handout ilustrado em SVG — *"Chapéu Fedora perdido do Agente Warren Thomas"*).

### O que foi validado positivamente
1. **Aceleração brutal de preparo (*Prep Time*):** Gerar cenas, recortes de mapas, investigadores e pistas direto de um PDF ou prompt resolve uma dor real — especialmente para mestres de mundos abertos (*West Marches*, *sandbox*, exploração) e *one-shots*.
2. **Transição rápida de mapas durante a narração:** Poder sair de uma visão geral (ex.: vista aérea da ilha) para o interior de um local (ex.: planta do casarão/farol) em 1 clique mantém o ritmo cinematográfico da sessão.
3. **Adoção real:** Mesmo mestres que não têm hábito de usar IA afirmaram que **usariam o Abyss VTT no dia a dia** desde que ele seja leve, rápido de configurar mapas/fichas manualmente e sem fricção de rede.

### Principais críticas e alertas levantados
1. **Excesso de informação na tela (UI verbosa):** Há texto, botões e listas demais visíveis ao mesmo tempo (especialmente na barra lateral esquerda e nas barras sobre o mapa). O mestre precisa conseguir limpar a tela e abrir apenas o que está consultando no momento.
2. **Barreira técnica dos mestres e jogadores:** Grande parte do público de RPG tem dificuldade até com ferramentas básicas (configurar extensões, abrir portas no roteador, usar Radmin VPN ou configurar clientes externos de IA/MCP). A IA **precisa viver embutida num chat simples dentro do próprio VTT**.
3. **Dependência zero obrigatória da IA:** A IA jamais pode ser pré-requisito para aprender ou operar a mesa. Todo fluxo essencial (criar investigador, subir mapa, alinhar grade, criar handout/criatura e rolar dados) precisa ser direto e autossuficiente na UI.

---

## 2. Benchmarking Competitivo (Visão Prática de Mesa)

| Plataforma | Ponto Forte Percebido | Fricção / Oportunidade para o Abyss VTT |
| :--- | :--- | :--- |
| **Foundry VTT** | Poderoso, extensível, excelente automação de áudio por cena e módulos pagos (ex.: *hex crawl* automatizado). | **Curva de aprendizado íngreme** que assusta iniciantes; depende de compra/caça de módulos e exige Radmin VPN / abertura de porta quando auto-hospedado. |
| **Owlbear Rodeo** | Extremamente leve e imediato; muita gente usa apenas por não exigir configuração. | Recursos rasos ("meme" para campanhas densas). **Meta direta:** se o Abyss for tão simples de abrir quanto o Owlbear e entregar fichas + handouts + IA, conquista esse público. |
| **Roll20** | Gratuito para começar e conhecido pelo público. | Interface datada; recursos táticos e espaço de armazenamento travados em assinatura mensal em dólar. |
| **RPG Firecast** | Forte presença nacional e recursos clássicos. | Exige programar fichas e macros em Lua/SQL para sistemas fora do padrão, inviável para o mestre comum. |

---

## 3. Princípios Norteadores de Produto

1. **Manual First, AI Accelerated:** O VTT deve ser excelente mesmo com a IA desligada. A IA atua como copiloto opcional para cortar trabalho braçal (extrair PDF, gerar handout/mapa, cadastrar NPCs).
2. **IA Exclusiva do Guardião (Mestre):** Ferramentas generativas e chat de agente são restritos ao papel `keeper`. Jogadores interagem apenas com a mesa, fichas, dados, chat de jogo e quadro de investigação.
3. **IA como Onboarding Integrado:** O chat lateral do Guardião também responde dúvidas operacionais do próprio software (*"onde crio um investigador?"*, *"como ajusto o grid?"*), apontando o botão/documentação ou executando a ação com confirmação.
4. **Clean Canvas (Menos é Mais):** Prioridade total de área útil para o mapa. Menus funcionam por **ícones com gavetas retráteis** e contam com um modo de tela limpa (**apenas Mapa + Chat**).
5. **CoC 7e First → Core Agnóstico:** Manter *Call of Cthulhu 7ª Edição* como sistema-âncora da V1 (para validar em mesas reais e refinar a UX), estruturando o código para desacoplar fichas e regras em templates genéricos nas versões seguintes.

---

## 4. Roadmap Funcional Orientado por Versão

### 🟢 V1.0 — MVP Enxuto, Seguro & Assistido por IA (Foco Atual)
- **Segurança Multiplayer (P0):** Autenticação real em REST/Socket.io e filtragem estrita de segredos do Guardião no servidor (ver [MELHORIAS.md](./MELHORIAS.md)).
- **Redesign UX "Clean Canvas":**
  - Substituição da sidebar verbosa por **Icon Rail (`48px`) + Gavetas sob demanda**.
  - Compactação das barras flutuantes do tabuleiro e **Modo Imersivo (Clean HUD)**.
- **Fluxo Manual Redondo:** Transição instantânea de cenas, fichas CoC 7e clicáveis, handouts sincronizados e rolagem de dados/Roleta D100 sem fricção.
- **Chat Nativo do Co-Guardião (IA Embutida):**
  - Aba exclusiva do Guardião na lateral direita (sem exigir setup externo de MCP/Antigravity).
  - Anexo de imagens/PDFs para gerar cenas, NPCs e pistas ocultas + confirmação *Human-in-the-Loop* + suporte a chave própria (**BYOK** / Ollama).
- **Fog of War Essencial (Névoa de Guerra Manual):**
  - Pincel/polígono para revelar e ocultar áreas do mapa (oculto/opaco para jogadores, translúcido para o Guardião).

### 🟡 V1.5 — Atmosfera, Áudio Dinâmico & Visão Tática
- **Soundboard Customizável:** Upload de trilhas e efeitos sonoros próprios do mestre (`.mp3`/`.ogg`), organizáveis por pasta/categoria.
- **Gatilhos de Áudio na Transição de Cena:** Vincular uma trilha ambiente e/ou SFX a cada cena para tocar automaticamente (com *crossfade*) assim que o Guardião trocar de mapa.
- **Campo de Visão (LOS) & Visão no Escuro:** Paredes/portas bloqueando visão por token e configuração de alcance de visão no escuro.
- **Iluminação Dinâmica:** Fontes de luz acopladas a tokens (tochas, lanternas) e ao cenário (cristais, postes, luz da lua).

### 🔵 V2.0 — VTT Genérico, Nuvem & Monetização
- **Motor Multi-Sistema / Genérico:** Desacoplamento do `coc7eRules.ts` em `SystemAdapter`, permitindo mesas genéricas (D20, Fantasia, *West Marches*, OSR) e criação de templates de ficha assistida pela própria IA.
- **Plataforma Cloud & Créditos (Plano Pro):** Hospedagem gerenciada de mesas e IA integrada por créditos.

---

## 5. Estratégia de Distribuição & Monetização (Modelo Híbrido)

O objetivo é manter **barreira zero para jogadores e mesas gratuitas**, monetizando **conveniência, infraestrutura em nuvem e poder computacional de IA** para o Mestre:

| Camada | Público | O que inclui | Custo |
| :--- | :--- | :--- | :--- |
| **Community (Local-First)** | Mestres auto-hospedados e todos os Jogadores | App Desktop/Server completo rodando na máquina do mestre, mesas SQLite ilimitadas, fichas, dados, handouts, Fog of War básico e conexão de IA própria (**BYOK** / Ollama local). Botão opcional de apoio (*Buy Me a Coffee*). | **Gratuito** |
| **Créditos de IA (Pay-as-you-go)** | Mestres que não querem configurar API Keys externas | Cota gratuita de boas-vindas no cadastro + recarga acessível de créditos para usar a IA oficial do Abyss (extração de PDFs, geração de handouts, NPCs e mapas direto no chat do VTT). | **Pré-pago por uso** |
| **Abyss Pro (Managed Cloud + VIP)** | Mestres que buscam zero configuração de rede e recursos avançados | **Hospedagem na nuvem 24/7 com link/domínio fixo da mesa** (sem Radmin VPN, sem abrir portas, jogadores acessam fichas a qualquer hora) + franquia mensal de créditos de IA + armazenamento expandido de mídia + recursos VIP (iluminação dinâmica avançada e automações de cena/áudio). | **Assinatura mensal** |

---

## 6. Roteiro para o Próximo Estudo de UX (Tour Foundry VTT com Mestre)

Checklist de pontos para observar quando seu amigo compartilhar a tela do **Foundry VTT (visão de Mestre)**:
- [ ] **Disposição de HUD:** Como os botões laterais esquerdos (ferramentas de cena/camadas) e as abas direitas (Chat, Combate, Cenas, Atores, Itens, Diário, Playlists) se comportam quando recolhidos.
- [ ] **Troca e Pré-visualização de Cenas:** Diferença entre *visualizar/preparar* uma cena como mestre vs. *ativar/puxar todos os jogadores* para a cena.
- [ ] **Gatilhos de Cena:** Onde e como o mestre configura a playlist/faixa que dispara automaticamente ao ativar o mapa.
- [ ] **Fluxo de Handouts:** Quantos cliques levam para abrir uma nota/imagem e clicar em *"Show to Players"*.
- [ ] **Fog of War & Iluminação:** Quais controles o mestre realmente usa no meio da sessão sem travar o ritmo da narrativa.
