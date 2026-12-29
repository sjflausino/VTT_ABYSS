import React from 'react';
import { Container, Graphics, Sprite, Text } from '@pixi/react';
import * as PIXI from 'pixi.js';
import { TokenData, Investigator, JournalEntry, Scene } from '../../../../types';
import { useAuthStore } from '../../../../store/authStore';
import { getInvestigatorColor } from '../../../../utils/investigatorColor';
import { drawTokenMedallion, getTokenLetterStyle, getTokenNameStyle } from '../utils/canvasDraw';

interface TokenLayerProps {
  sceneTokens: TokenData[];
  investigators: Investigator[];
  journalEntries: Record<string, JournalEntry>;
  isKeeper: boolean;
  assignedInvestigatorId?: string | null;
  activeScene: Scene | undefined;
  draggingTokenId: string | null;
  hoveredTokenId: string | null;
  setHoveredTokenId: React.Dispatch<React.SetStateAction<string | null>>;
  handleTokenPointerDown: (e: PIXI.FederatedPointerEvent, tokenId: string) => void;
  handleRemoveToken: (tokenId: string) => void;
}

const TokenLayer: React.FC<TokenLayerProps> = ({
  sceneTokens,
  investigators,
  journalEntries,
  isKeeper,
  assignedInvestigatorId,
  activeScene,
  draggingTokenId,
  hoveredTokenId,
  setHoveredTokenId,
  handleTokenPointerDown,
  handleRemoveToken,
}) => {
  const tokenRadius = activeScene?.tokenSize ?? 24;

  return (
    <Container>
      {sceneTokens.map((token) => {
        const inv = investigators.find((i) => i.id === token.investigatorId);
        const npc = !inv ? journalEntries[token.investigatorId] : undefined;

        // Se for token de um NPC que ainda está oculto e o usuário não for o Guardião, não exibe
        if (npc && !npc.visibleToPlayers && !isKeeper) {
          return null;
        }

        const baseName = inv?.name || npc?.title || 'Personagem';
        const npcHpSuffix =
          isKeeper && npc && npc.metadata?.hp !== undefined
            ? ` [NPC • PV ${npc.metadata.hp}/${npc.metadata.hpMax ?? npc.metadata.hp}]`
            : isKeeper && npc
            ? ' [NPC]'
            : '';
        const name = `${baseName}${npcHpSuffix}`;
        const letter = baseName.trim().charAt(0).toUpperCase() || (npc ? 'N' : 'I');
        const avatarUrl = inv?.avatarUrl || npc?.imageUrl;
        const isDragging = draggingTokenId === token.id;
        const isHovered = isDragging || hoveredTokenId === token.id;
        const isMyToken = isKeeper || (assignedInvestigatorId === token.investigatorId);

        // Resolução de cor vibrante: NPCs usam cor baseada na atitude (Hostil = Vermelho, Aliado = Esmeralda, Neutro = Âmbar)
        const userOfInv = useAuthStore.getState().users.find((u) => u.assignedInvestigatorId === inv?.id);
        const npcAttitudeColor =
          npc?.metadata?.attitude === 'hostile'
            ? '#ef4444'
            : npc?.metadata?.attitude === 'friendly'
            ? '#10b981'
            : npc?.metadata?.attitude === 'unknown'
            ? '#a855f7'
            : '#f59e0b';
        const invColor = npc
          ? npcAttitudeColor
          : getInvestigatorColor(inv?.id, inv?.name, userOfInv?.avatarColor);

        const removeBadgeOffset = Math.max(tokenRadius * 0.78, 14);

        const interactiveHandlers = {
          interactive: true,
          cursor: isMyToken ? 'grab' : 'pointer',
          pointerdown: (e: PIXI.FederatedPointerEvent) => {
            if (e.button === 2) {
              e.stopPropagation();
              handleRemoveToken(token.id);
            } else {
              handleTokenPointerDown(e, token.id);
            }
          },
          pointerover: () => setHoveredTokenId(token.id),
          pointerout: () => setHoveredTokenId((prev) => (prev === token.id ? null : prev)),
        };

        return (
          <Container
            key={token.id}
            x={token.x}
            y={token.y}
            interactive={true}
            hitArea={new PIXI.Circle(0, 0, Math.max(12, tokenRadius))}
            cursor={isMyToken ? 'grab' : 'pointer'}
            pointerdown={interactiveHandlers.pointerdown}
            pointerover={interactiveHandlers.pointerover}
            pointerout={interactiveHandlers.pointerout}
          >
            {/* Medalhão gráfico do Token com aro colorido identificador */}
            <Graphics
              draw={(g) =>
                drawTokenMedallion(g, {
                  isDragging,
                  isMyToken,
                  invColor,
                  radius: tokenRadius,
                  isHovered,
                  isKeeper,
                })
              }
              interactive={true}
              cursor={isMyToken ? 'grab' : 'pointer'}
              pointerdown={interactiveHandlers.pointerdown}
              pointerover={interactiveHandlers.pointerover}
              pointerout={interactiveHandlers.pointerout}
            />

            {/* Conteúdo central: Foto do Investigador/NPC (se houver) ou Letra Única estilizada */}
            {avatarUrl ? (
              <Sprite
                image={avatarUrl}
                anchor={0.5}
                width={tokenRadius * 1.75}
                height={tokenRadius * 1.75}
                interactive={true}
                cursor={isMyToken ? 'grab' : 'pointer'}
                pointerdown={interactiveHandlers.pointerdown}
                pointerover={interactiveHandlers.pointerover}
                pointerout={interactiveHandlers.pointerout}
              />
            ) : (
              <Text
                text={letter}
                anchor={0.5}
                style={getTokenLetterStyle(tokenRadius, invColor)}
                pointerdown={interactiveHandlers.pointerdown}
                interactive={true}
                cursor={isMyToken ? 'grab' : 'pointer'}
                pointerover={interactiveHandlers.pointerover}
                pointerout={interactiveHandlers.pointerout}
              />
            )}

            {/* Botão de remoção rápida (✕) no topo do token em hover (visível ao dono ou Guardião) */}
            {isHovered && isMyToken && (
              <Container
                x={removeBadgeOffset}
                y={-removeBadgeOffset}
                interactive={true}
                cursor="pointer"
                pointerdown={(e) => {
                  e.stopPropagation();
                  handleRemoveToken(token.id);
                }}
              >
                <Graphics
                  draw={(g) => {
                    g.clear();
                    g.beginFill(0xb91c1c, 0.95);
                    g.lineStyle(1.5, 0xfca5a5, 0.9);
                    g.drawCircle(0, 0, Math.max(7, Math.round(tokenRadius * 0.3)));
                    g.endFill();
                  }}
                />
                <Text
                  text="✕"
                  anchor={0.5}
                  style={
                    new PIXI.TextStyle({
                      fontFamily: 'system-ui, sans-serif',
                      fontSize: Math.max(8, Math.round(tokenRadius * 0.32)),
                      fontWeight: 'bold',
                      fill: '#ffffff',
                    })
                  }
                />
              </Container>
            )}

            {/* Nome / Legenda do Investigador (Aparece SOMENTE ao passar o mouse por cima) */}
            {isHovered && (
              <Text
                text={name}
                anchor={{ x: 0.5, y: 0 }}
                y={tokenRadius + 5}
                style={getTokenNameStyle(tokenRadius)}
                interactive={true}
                pointerover={() => setHoveredTokenId(token.id)}
                pointerout={() => setHoveredTokenId((prev) => (prev === token.id ? null : prev))}
              />
            )}
          </Container>
        );
      })}
    </Container>
  );
};

export default TokenLayer;
