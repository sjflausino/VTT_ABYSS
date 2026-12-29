import React, { useCallback, useEffect, useState } from 'react';
import * as PIXI from 'pixi.js';
import { Socket } from 'socket.io-client';
import { TokenData, Investigator, JournalEntry, Scene } from '../../../../types';
import { useJournalStore } from '../../../../store/journalStore';

interface UseBoardInteractionsParams {
  tokens: Record<string, TokenData>;
  investigators: Investigator[];
  journalEntries: Record<string, JournalEntry>;
  isKeeper: boolean;
  assignedInvestigatorId?: string | null;
  activeTool: string;
  socket: Socket | null;
  activeScene: Scene | undefined;
  cell: number;
  offsetX: number;
  offsetY: number;
  showGrid: boolean;
  snapToGrid: boolean;
  boundWidth: number;
  boundHeight: number;
  scale: number;
  position: { x: number; y: number };
  wrapperRef: React.RefObject<HTMLDivElement>;
  updateTokenPosition: (id: string, x: number, y: number, investigatorId?: string, sceneId?: string) => void;
  removeToken: (id: string) => void;
  showToast: (msg: string) => void;
}

export function useBoardInteractions({
  tokens,
  investigators,
  journalEntries,
  isKeeper,
  assignedInvestigatorId,
  activeTool,
  socket,
  activeScene,
  cell,
  offsetX,
  offsetY,
  showGrid,
  snapToGrid,
  boundWidth,
  boundHeight,
  scale,
  position,
  wrapperRef,
  updateTokenPosition,
  removeToken,
  showToast,
}: UseBoardInteractionsParams) {
  const [draggingTokenId, setDraggingTokenId] = useState<string | null>(null);
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);

  // Remoção de token existente no canvas
  const handleRemoveToken = useCallback(
    (tokenId: string) => {
      const token = tokens[tokenId];
      if (!token) return;
      const isOwner = isKeeper || (token.investigatorId === assignedInvestigatorId);
      if (!isOwner) {
        showToast('⚠️ Você só pode remover o token do seu próprio investigador!');
        return;
      }
      const inv = investigators.find((i) => i.id === token.investigatorId);
      const npc = !inv ? journalEntries[token.investigatorId] : undefined;
      removeToken(tokenId);
      socket?.emit('board:removeToken', tokenId);
      showToast(`Token de ${inv?.name || npc?.title || 'Personagem'} removido do mapa`);
    },
    [tokens, isKeeper, assignedInvestigatorId, investigators, journalEntries, removeToken, socket, showToast]
  );

  // Atalho de teclado: Delete ou Backspace remove o token em hover
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && hoveredTokenId) {
        handleRemoveToken(hoveredTokenId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hoveredTokenId, handleRemoveToken]);

  // Início de arrasto de token existente no canvas (APENAS O PRÓPRIO INVESTIGADOR OU GUARDIÃO)
  const handleTokenPointerDown = (e: PIXI.FederatedPointerEvent, tokenId: string) => {
    if (activeTool !== 'select' || e.button !== 0) return;
    e.stopPropagation();

    const token = tokens[tokenId];
    if (!token) return;

    // Regra: cada jogador só pode mover seu próprio token
    const isOwner = isKeeper || (token.investigatorId === assignedInvestigatorId);
    if (!isOwner) {
      const inv = investigators.find((i) => i.id === token.investigatorId);
      showToast(`⚠️ Você só pode mover o token do seu próprio investigador (${inv?.name || 'outro jogador'})!`);
      return;
    }

    setDraggingTokenId(tokenId);
    if (isKeeper && journalEntries[token.investigatorId]?.category === 'npc') {
      setSelectedNpcId(token.investigatorId);
    } else {
      setSelectedNpcId(null);
    }
  };

  // Movimento de Arraste de Tokens (retorna true quando tratou o evento)
  const handleTokenMouseMove = (e: React.MouseEvent) => {
    if (!draggingTokenId || !wrapperRef.current || !activeScene) return false;

    const rect = wrapperRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - position.x) / scale;
    const worldY = (mouseY - position.y) / scale;

    const shouldSnap = snapToGrid || (activeScene?.type === 'grid' && showGrid);
    const rawX = shouldSnap
      ? Math.floor((worldX - offsetX) / cell) * cell + cell / 2 + offsetX
      : Math.round(worldX);
    const rawY = shouldSnap
      ? Math.floor((worldY - offsetY) / cell) * cell + cell / 2 + offsetY
      : Math.round(worldY);

    // Limita o token aos limites exatos da imagem
    const finalX = Math.max(cell / 2, Math.min(boundWidth - cell / 2, rawX));
    const finalY = Math.max(cell / 2, Math.min(boundHeight - cell / 2, rawY));

    const currentToken = tokens[draggingTokenId];
    if (!currentToken || currentToken.x !== finalX || currentToken.y !== finalY) {
      const investigatorId = currentToken?.investigatorId ?? 'inv-01';
      updateTokenPosition(draggingTokenId, finalX, finalY, investigatorId, activeScene.id);
      socket?.emit('board:moveToken', {
        id: draggingTokenId,
        investigatorId,
        x: finalX,
        y: finalY,
        sceneId: activeScene.id,
      });
    }
    return true;
  };

  // DRAG AND DROP DO INVESTIGADOR DIRETO DO MENU LATERAL
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const entityId = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text/journal-entry-id');
    if (!entityId || !wrapperRef.current || !activeScene) return;

    // Regra: cada jogador só pode adicionar o token da sua própria ficha; Guardião pode posicionar Investigadores e NPCs
    const isOwner = isKeeper || (entityId === assignedInvestigatorId);
    if (!isOwner) {
      showToast('⚠️ Você só pode posicionar no tabuleiro o token da sua própria ficha!');
      return;
    }

    const inv = investigators.find((i) => i.id === entityId);
    const npc = !inv ? journalEntries[entityId] : undefined;
    if (!inv && (!npc || npc.category !== 'npc')) return;

    const displayName = inv ? inv.name : npc!.title;

    const rect = wrapperRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const worldX = (mouseX - position.x) / scale;
    const worldY = (mouseY - position.y) / scale;

    const shouldSnap = snapToGrid || (activeScene?.type === 'grid' && showGrid);
    const rawX = shouldSnap
      ? Math.floor((worldX - offsetX) / cell) * cell + cell / 2 + offsetX
      : Math.round(worldX);
    const rawY = shouldSnap
      ? Math.floor((worldY - offsetY) / cell) * cell + cell / 2 + offsetY
      : Math.round(worldY);

    // Limita o token aos limites exatos da imagem
    const finalX = Math.max(cell / 2, Math.min(boundWidth - cell / 2, rawX));
    const finalY = Math.max(cell / 2, Math.min(boundHeight - cell / 2, rawY));

    // Se já existe um token desse personagem nesta cena, move para o ponto solto; senão, cria novo
    const existingToken = Object.values(tokens).find(
      (t) => t.investigatorId === entityId && (t.sceneId === activeScene.id || !t.sceneId)
    );
    const tokenId = existingToken ? existingToken.id : `token-${entityId}`;

    updateTokenPosition(tokenId, finalX, finalY, entityId, activeScene.id);
    socket?.emit('board:moveToken', {
      id: tokenId,
      investigatorId: entityId,
      x: finalX,
      y: finalY,
      sceneId: activeScene.id,
    });

    // Se for um NPC, atualiza a cena dele para a cena ativa e o revela automaticamente se estava oculto
    if (npc) {
      if (npc.sceneId !== activeScene.id) {
        useJournalStore.getState().moveEntryToScene(npc.id, activeScene.id, socket);
      }
      if (!npc.visibleToPlayers) {
        useJournalStore.getState().toggleVisibility(npc.id, socket);
      }
    }

    // Feedback
    showToast(`Token de "${displayName}" posicionado no tabuleiro!`);
  };

  // Filtra tokens da cena ativa
  const sceneTokens = Object.values(tokens).filter(
    (t) => !t.sceneId || t.sceneId === activeScene?.id
  );

  return {
    draggingTokenId,
    setDraggingTokenId,
    hoveredTokenId,
    setHoveredTokenId,
    selectedNpcId,
    setSelectedNpcId,
    handleRemoveToken,
    handleTokenPointerDown,
    handleTokenMouseMove,
    handleDragOver,
    handleDrop,
    sceneTokens,
  };
}
