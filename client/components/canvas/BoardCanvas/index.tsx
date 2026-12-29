import React, { useCallback, useMemo, useState } from 'react';
import { Stage, Graphics, Container, Sprite } from '@pixi/react';
import * as PIXI from 'pixi.js';
import { useBoardStore } from '../../../store/boardStore';
import { useGameStore } from '../../../store/gameStore';
import { useAuthStore } from '../../../store/authStore';
import { useJournalStore } from '../../../store/journalStore';
import { useGridCalibration } from './hooks/useGridCalibration';
import { useCanvasCamera } from './hooks/useCanvasCamera';
import { useBoardInteractions } from './hooks/useBoardInteractions';
import { drawGridGraphic } from './utils/canvasDraw';
import TokenLayer from './components/TokenLayer';
import BoardToolbar from './components/BoardToolbar';
import GridCalibrationPanel from './components/GridCalibrationPanel';
import NpcSceneTransferPanel from './components/NpcSceneTransferPanel';
import RestrictedSceneOverlay from './components/RestrictedSceneOverlay';
import BoardToolRail from './components/BoardToolRail';

export { INVESTIGATOR_PALETTE, getInvestigatorColor } from '../../../utils/investigatorColor';

interface BoardCanvasProps {
  isLeftSidebarOpen?: boolean;
  onOpenDiceRoller?: () => void;
}

const BoardCanvas: React.FC<BoardCanvasProps> = ({ isLeftSidebarOpen = true, onOpenDiceRoller }) => {
  const {
    scenes,
    activeSceneId,
    setActiveSceneId,
    tokens,
    snapToGrid,
    toggleSnapToGrid,
    updateTokenPosition,
    upsertScene,
    toggleSceneVisibility,
    removeToken,
  } = useBoardStore();

  const investigators = useGameStore((state) => state.investigators);
  const journalEntries = useJournalStore((state) => state.entries);
  const socket = useGameStore((state) => state.socket);

  // Usuário Autenticado & Permissões
  const { currentUser } = useAuthStore();
  const isKeeper = !currentUser || currentUser.role === 'keeper';
  const assignedInvestigatorId = currentUser?.assignedInvestigatorId;

  // Cena Ativa
  const activeScene = useMemo(() => {
    return scenes.find((s) => s.id === activeSceneId) || scenes[0];
  }, [scenes, activeSceneId]);

  const [activeTool, setActiveTool] = useState('select');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mostra toast temporário
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3500);
  }, []);

  const grid = useGridCalibration({ activeScene, upsertScene, socket, showToast });
  const camera = useCanvasCamera(grid.mapDimensions);

  const interactions = useBoardInteractions({
    tokens,
    investigators,
    journalEntries,
    isKeeper,
    assignedInvestigatorId,
    activeTool,
    socket,
    activeScene,
    cell: grid.cell,
    offsetX: grid.offsetX,
    offsetY: grid.offsetY,
    showGrid: grid.showGrid,
    snapToGrid,
    boundWidth: grid.boundWidth,
    boundHeight: grid.boundHeight,
    scale: camera.scale,
    position: camera.position,
    wrapperRef: camera.wrapperRef,
    updateTokenPosition,
    removeToken,
    showToast,
  });

  // Desenho da Grade Tática (A grade NUNCA ultrapassa a imagem upada)
  const drawGrid = useCallback(
    (g: PIXI.Graphics) =>
      drawGridGraphic(g, {
        showGrid: grid.showGrid,
        cell: grid.cell,
        gridOpacity: grid.gridOpacity,
        offsetX: grid.offsetX,
        offsetY: grid.offsetY,
        boundWidth: grid.boundWidth,
        boundHeight: grid.boundHeight,
        mapDimensions: grid.mapDimensions,
      }),
    [
      grid.showGrid,
      grid.cell,
      grid.gridOpacity,
      grid.offsetX,
      grid.offsetY,
      grid.boundWidth,
      grid.boundHeight,
      grid.mapDimensions,
    ]
  );

  // Movimento de Pan e Arraste de Tokens
  const handleMouseMove = (e: React.MouseEvent) => {
    if (interactions.handleTokenMouseMove(e)) return;
    camera.handlePanMove(e);
  };

  const handleMouseUp = () => {
    camera.setIsPanning(false);
    interactions.setDraggingTokenId(null);
  };

  return (
    <div
      ref={camera.wrapperRef}
      className={`w-full h-full relative select-none ${interactions.draggingTokenId ? 'cursor-grabbing' : 'cursor-crosshair'}`}
      onMouseDown={camera.handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={(e) => e.preventDefault()}
      onDragOver={interactions.handleDragOver}
      onDrop={interactions.handleDrop}
    >
      <Stage
        width={camera.stageSize.width}
        height={camera.stageSize.height}
        options={{
          backgroundColor: activeScene?.backgroundColor ? parseInt(activeScene.backgroundColor.replace('#', '0x')) : 0x0a0c0a,
          antialias: true,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
        }}
      >
        <Container scale={{ x: camera.scale, y: camera.scale }} position={{ x: camera.position.x, y: camera.position.y }}>
          {/* BACKGROUND DE MAPA / FOTO / IMAGEM DE GRID (DIMENSÕES EXATAS) */}
          {activeScene?.imageUrl && (
            <Sprite
              image={activeScene.imageUrl}
              x={0}
              y={0}
              width={grid.boundWidth}
              height={grid.boundHeight}
            />
          )}

          {/* GRADE TÁTICA COM PROPORÇÃO E OFFSET */}
          <Graphics draw={drawGrid} />

          {/* TOKENS DOS INVESTIGADORES E NPCs/CRIATURAS COM BORDAS COLORIDAS E ESCALA ESTÁVEL */}
          <TokenLayer
            sceneTokens={interactions.sceneTokens}
            investigators={investigators}
            journalEntries={journalEntries}
            isKeeper={isKeeper}
            assignedInvestigatorId={assignedInvestigatorId}
            activeScene={activeScene}
            draggingTokenId={interactions.draggingTokenId}
            hoveredTokenId={interactions.hoveredTokenId}
            setHoveredTokenId={interactions.setHoveredTokenId}
            handleTokenPointerDown={interactions.handleTokenPointerDown}
            handleRemoveToken={interactions.handleRemoveToken}
          />
        </Container>
      </Stage>

      {/* HEADER FLUTUANTE DA CENA ATIVA & CONTROLES DE PROPORÇÃO E CALIBRAÇÃO */}
      <BoardToolbar
        isLeftSidebarOpen={isLeftSidebarOpen}
        activeScene={activeScene}
        isKeeper={isKeeper}
        socket={socket}
        toggleSceneVisibility={toggleSceneVisibility}
        showToast={showToast}
        currentCols={grid.currentCols}
        cell={grid.cell}
        handleAdjustCols={grid.handleAdjustCols}
        handleAdjustTokenSize={grid.handleAdjustTokenSize}
        showGrid={grid.showGrid}
        handleToggleSceneGrid={grid.handleToggleSceneGrid}
        snapToGrid={snapToGrid}
        toggleSnapToGrid={toggleSnapToGrid}
        isGridCalibrationOpen={grid.isGridCalibrationOpen}
        setIsGridCalibrationOpen={grid.setIsGridCalibrationOpen}
        handleResetCamera={camera.handleResetCamera}
      />

      {/* PAINEL FLUTUANTE DE CALIBRAÇÃO DE GRADE À IMAGEM */}
      {grid.isGridCalibrationOpen && (
        <GridCalibrationPanel
          isLeftSidebarOpen={isLeftSidebarOpen}
          activeScene={activeScene}
          mapDimensions={grid.mapDimensions}
          currentCols={grid.currentCols}
          cell={grid.cell}
          boundWidth={grid.boundWidth}
          offsetX={grid.offsetX}
          offsetY={grid.offsetY}
          gridOpacity={grid.gridOpacity}
          handleUpdateGridProps={grid.handleUpdateGridProps}
          showToast={showToast}
          onClose={() => grid.setIsGridCalibrationOpen(false)}
        />
      )}

      {/* PAINEL FLUTUANTE DE TRANSFERÊNCIA DE CENA DO NPC SELECIONADO NO MAPA (APENAS GUARDIÃO) */}
      <NpcSceneTransferPanel
        isKeeper={isKeeper}
        selectedNpcId={interactions.selectedNpcId}
        journalEntries={journalEntries}
        scenes={scenes}
        activeScene={activeScene}
        socket={socket}
        showToast={showToast}
        onClose={() => interactions.setSelectedNpcId(null)}
      />

      {/* BLOQUEIO DE CENA NÃO LIBERADA PARA INVESTIGADORES (JOGADORES SÓ VEEM CENAS COM PERMISSÃO DO GUARDIÃO) */}
      <RestrictedSceneOverlay
        isKeeper={isKeeper}
        activeScene={activeScene}
        scenes={scenes}
        setActiveSceneId={setActiveSceneId}
      />

      {/* TOAST / NOTIFICAÇÃO DE FEEDBACK */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#16201a] border border-[#3b7550] text-[#d0d8d2] text-xs px-4 py-2 rounded-lg shadow-2xl backdrop-blur-md flex items-center gap-2 animate-bounce">
          <span>♟️</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* DICA DE ARRASTO DISCRETA NO RODAPÉ */}
      <div className="absolute bottom-3 right-4 z-20 pointer-events-none bg-black/50 border border-white/5 backdrop-blur-sm px-2.5 py-1 rounded text-[11px] text-[#5a6b61]">
        {isKeeper
          ? 'Guardião: arraste qualquer investigador para o tabuleiro'
          : 'Você só pode mover e posicionar o token da sua própria ficha'}
      </div>

      {/* BARRA FLUTUANTE ESQUERDA (Ferramentas de Medição, Desenho e Rolo) */}
      <BoardToolRail
        isLeftSidebarOpen={isLeftSidebarOpen}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onOpenDiceRoller={onOpenDiceRoller}
      />
    </div>
  );
};

export default BoardCanvas;
