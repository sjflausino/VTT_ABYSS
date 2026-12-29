import React from 'react';
import { useBoardStore } from '../../../../store/boardStore';
import { useGameStore } from '../../../../store/gameStore';
import { useJournalStore } from '../../../../store/journalStore';
import { useAuthStore } from '../../../../store/authStore';
import { JournalEntry } from '../../../../types';
import { getInvestigatorColor } from '../../../../utils/investigatorColor';

interface InvestigatorsTabProps {
  isKeeper: boolean;
  journalList: JournalEntry[];
  onOpenSheet?: (investigatorId: string) => void;
  onCreateInvestigator?: () => void;
  setActiveTab: (tab: string) => void;
}

const InvestigatorsTab: React.FC<InvestigatorsTabProps> = ({
  isKeeper,
  journalList,
  onOpenSheet,
  onCreateInvestigator,
  setActiveTab,
}) => {
  const investigators = useGameStore((state) => state.investigators);
  const socket = useGameStore((state) => state.socket);
  const {
    scenes,
    activeSceneId,
    setActiveSceneId,
    tokens,
  } = useBoardStore();
  const { setIsCreating, setSelectedEntryId, toggleVisibility, moveEntryToScene } = useJournalStore();
  const currentUser = useAuthStore((state) => state.currentUser);
  const users = useAuthStore((state) => state.users);
  const assignedInvestigatorId = currentUser?.assignedInvestigatorId;

  const handleMoveInvestigator = (index: number, delta: number) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= investigators.length) return;
    const newInvs = [...investigators];
    const [moved] = newInvs.splice(index, 1);
    newInvs.splice(targetIndex, 0, moved);
    const orderedIds = newInvs.map((i) => i.id);
    useGameStore.getState().reorderInvestigators(orderedIds);
    socket?.emit('investigators:reorder', orderedIds);
  };

  const handleAddTokenToMap = (invId: string) => {
    const tokenId = `token-${invId}-${Date.now()}`;
    const activeSc = scenes.find((s) => s.id === activeSceneId) || scenes[0];
    const posX = activeSc?.gridSize ? Math.round(activeSc.gridSize / 2) : 1500;
    const posY = activeSc?.gridSize ? Math.round(activeSc.gridSize / 2) : 1500;
    const newToken = {
      id: tokenId,
      investigatorId: invId,
      x: posX,
      y: posY,
      sceneId: activeSceneId,
    };
    useBoardStore.getState().addToken(newToken);
    socket?.emit('board:moveToken', newToken);
  };

  const handleRemoveTokenFromMap = (tokenId: string) => {
    useBoardStore.getState().removeToken(tokenId);
    socket?.emit('board:removeToken', tokenId);
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => onCreateInvestigator && onCreateInvestigator()}
        className="w-full py-2 px-3 rounded bg-[#16201a] hover:bg-[#25362a] border border-[#25362a] text-xs text-[#86a68f] hover:text-[#d0d8d2] font-medium transition-colors flex items-center justify-center gap-2"
      >
        <span>+</span> Criar Investigador (CoC 7e)
      </button>

      {/* Banner de instrução de drag & drop */}
      <div className="bg-[#121c15] border border-[#25362a] rounded p-2 text-[11px] text-[#86a68f] flex items-center gap-2 shadow-inner">
        <span className="text-sm">♟️</span>
        <span className="leading-tight">
          {isKeeper ? (
            <><strong>Guardião:</strong> Arraste qualquer investigador para o tabuleiro para adicionar ou mover seu token!</>
          ) : (
            <>Arraste a <strong>sua própria ficha</strong> para colocar ou mover seu token no tabuleiro!</>
          )}
        </span>
      </div>

      {investigators.map((inv, idx) => {
        const isAssignedToUser = assignedInvestigatorId === inv.id;
        const canDragToken = isKeeper || isAssignedToUser;
        const userOfInv = users.find((u) => u.assignedInvestigatorId === inv.id);
        const invColor = getInvestigatorColor(inv.id, inv.name, userOfInv?.avatarColor);

        // Verifica se já existe token deste investigador na cena ativa
        const tokenOnScene = Object.values(tokens).find(
          (t) => t.investigatorId === inv.id && (t.sceneId === activeSceneId || (!t.sceneId && activeSceneId === scenes[0]?.id))
        );

        return (
          <div
            key={inv.id}
            draggable={canDragToken}
            onDragStart={(e) => {
              if (!canDragToken) {
                e.preventDefault();
                return;
              }
              e.dataTransfer.setData('text/plain', inv.id);
              e.dataTransfer.effectAllowed = 'copyMove';
            }}
            onClick={() => onOpenSheet && onOpenSheet(inv.id)}
            title={
              canDragToken
                ? 'Clique para abrir a ficha ou ARRASTE para posicionar o token no mapa'
                : 'Ficha de outro investigador (você só pode arrastar o seu próprio token)'
            }
            className={`flex gap-2.5 items-center p-2 rounded transition-colors group border select-none ${
              canDragToken ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
            } ${
              isAssignedToUser
                ? 'bg-[#1b2f23] border-[#3b7550] shadow-sm'
                : 'border-transparent hover:bg-[#161a18]'
            }`}
          >
            {/* Avatar do Investigador (Foto se tiver, ou inicial colorida) */}
            <div
              className="w-8 h-8 rounded-full shrink-0 overflow-hidden flex items-center justify-center text-[12px] font-bold shadow-sm transition-transform group-hover:scale-105"
              style={{
                border: `2.5px solid ${invColor}`,
                backgroundColor: isAssignedToUser ? '#1a2920' : '#141816',
                color: invColor,
              }}
            >
              {inv.avatarUrl ? (
                <img src={inv.avatarUrl} alt={inv.name} className="w-full h-full object-cover" />
              ) : (
                inv.name.trim().charAt(0).toUpperCase() || 'I'
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm text-[#d0d8d2] truncate group-hover:text-white transition-colors">
                  {inv.name}
                </h4>
                {isAssignedToUser ? (
                  <span className="text-[9px] bg-emerald-900/80 text-emerald-300 px-1 py-0.2 rounded border border-emerald-600/50 font-bold">
                    SUA FICHA
                  </span>
                ) : !isKeeper ? (
                  <span className="text-[9px] text-stone-500">Observar</span>
                ) : null}
              </div>
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-[#8a9990] truncate">{inv.occupation}</span>
                {isKeeper && (
                  <span className="text-[#5a6b61] font-mono">
                    HP {inv.hp.current}/{inv.hp.max}
                  </span>
                )}
              </div>
            </div>

            {/* Ações de Reordenação e Adicionar/Remover Token */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Botões de reordenar investigador (▲ / ▼) */}
              {investigators.length > 1 && (
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveInvestigator(idx, -1);
                    }}
                    className="w-5 h-5 flex items-center justify-center rounded text-[#8a9990] hover:text-white hover:bg-[#25362a] disabled:opacity-20 disabled:hover:bg-transparent text-[10px]"
                    title="Mover investigador para cima"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    disabled={idx === investigators.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveInvestigator(idx, 1);
                    }}
                    className="w-5 h-5 flex items-center justify-center rounded text-[#8a9990] hover:text-white hover:bg-[#25362a] disabled:opacity-20 disabled:hover:bg-transparent text-[10px]"
                    title="Mover investigador para baixo"
                  >
                    ▼
                  </button>
                </div>
              )}

              {/* Botão de Adicionar / Remover Token do Mapa */}
              {canDragToken ? (
                tokenOnScene ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveTokenFromMap(tokenOnScene.id);
                    }}
                    title="Remover token do mapa ativo"
                    className="px-1.5 py-1 rounded bg-red-950/70 hover:bg-red-900 border border-red-800/60 text-red-300 text-[10px] font-mono flex items-center gap-1 transition-colors"
                  >
                    <span>✕</span>
                    <span className="text-[8px] uppercase tracking-wider font-bold">Mapa</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddTokenToMap(inv.id);
                    }}
                    title="Adicionar token ao centro do mapa ativo (ou arraste)"
                    className="px-1.5 py-1 rounded bg-[#16201a] hover:bg-[#25362a] border border-[#25362a] hover:border-[#3b5945] text-[#86a68f] hover:text-[#d0d8d2] text-[10px] font-mono flex items-center gap-1 shadow-sm transition-colors"
                  >
                    <span>+</span>
                    <span className="text-[8px] uppercase tracking-wider font-bold">Mapa</span>
                  </button>
                )
              ) : (
                <div
                  title="Apenas o proprietário ou Guardião pode posicionar este token"
                  className="px-1.5 py-1 rounded bg-[#141816] text-[#4a5b51] text-[10px] font-mono"
                >
                  🔒
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* SEÇÃO DE NPCs & CRIATURAS PARA O GUARDIÃO (Mover entre Cenas / Posicionar no Mapa) */}
      {isKeeper && (
        <div className="pt-3 mt-3 border-t border-[#1a201e] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-rose-300 font-mono font-semibold">
              👤 NPCs & Criaturas ({journalList.filter((e) => e.category === 'npc').length})
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCreating(true, 'npc', activeSceneId);
                setActiveTab('journal');
              }}
              className="text-[10px] text-[#86a68f] hover:text-white font-mono"
            >
              + Novo NPC
            </button>
          </div>

          {journalList
            .filter((e) => e.category === 'npc')
            .map((npc) => {
              const npcToken = Object.values(tokens).find((t) => t.investigatorId === npc.id);
              return (
                <div
                  key={npc.id}
                  draggable={true}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', npc.id);
                    e.dataTransfer.setData('text/journal-entry-id', npc.id);
                    e.dataTransfer.effectAllowed = 'copyMove';
                  }}
                  className="p-2 rounded bg-[#141716] border border-[#222b26] hover:border-rose-900/60 flex flex-col gap-1.5 text-xs cursor-grab active:cursor-grabbing"
                  title="Arraste para o mapa ou troque a cena abaixo"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div
                      onClick={() => {
                        setSelectedEntryId(npc.id);
                        setActiveTab('journal');
                      }}
                      className="flex items-center gap-1.5 min-w-0 cursor-pointer"
                    >
                      <span>👤</span>
                      <span className="font-medium text-[#d0d8d2] truncate hover:text-white">
                        {npc.title}
                      </span>
                      {npc.metadata?.hp !== undefined && (
                        <span className="text-[10px] font-mono text-red-300 shrink-0">
                          PV {npc.metadata.hp}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleVisibility(npc.id, socket)}
                        title={
                          npc.visibleToPlayers
                            ? 'Revelado no mapa (clique para ocultar)'
                            : 'Oculto (clique para revelar e colocar token na cena)'
                        }
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                          npc.visibleToPlayers
                            ? 'bg-[#1b3323] border-[#2b5c36] text-[#6ee7b7]'
                            : 'bg-[#1c1816] border-[#382a24] text-[#a87a68]'
                        }`}
                      >
                        {npc.visibleToPlayers ? '👁️ Mapa' : '🔒 Oculto'}
                      </button>
                    </div>
                  </div>

                  {/* Seletor para o Guardião mover o NPC entre diferentes Scenes */}
                  <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#1c2420]">
                    <span className="text-[9px] font-mono text-[#6b7d72] shrink-0">🗺️ Cena:</span>
                    <select
                      value={npc.sceneId || ''}
                      onChange={(e) => moveEntryToScene(npc.id, e.target.value, socket)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 bg-[#0d110f] border border-[#25362a] rounded px-1.5 py-0.5 text-[10px] text-[#a7f3d0] font-mono truncate focus:outline-none focus:border-[#3fa35e] cursor-pointer"
                      title="Mover este NPC (e seu token) para outra Cena"
                    >
                      <option value="">🌐 Geral</option>
                      {scenes.map((sc) => (
                        <option key={sc.id} value={sc.id}>
                          {sc.name}
                        </option>
                      ))}
                    </select>
                    {npc.sceneId !== activeSceneId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveEntryToScene(npc.id, activeSceneId, socket);
                          if (!npc.visibleToPlayers) {
                            toggleVisibility(npc.id, socket);
                          }
                        }}
                        title="Trazer este NPC imediatamente para a Cena Ativa atual"
                        className="px-1.5 py-0.5 rounded bg-[#16201a] hover:bg-[#25362a] border border-[#3b5945] text-[9px] font-mono text-[#86a68f] hover:text-white shrink-0"
                      >
                        ↳ Trazer
                      </button>
                    )}
                    {npcToken && npc.sceneId && npc.sceneId !== activeSceneId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveSceneId(npc.sceneId!);
                          socket?.emit('scene:select', npc.sceneId!);
                        }}
                        title="Ir para a cena onde este NPC está"
                        className="px-1 py-0.5 rounded bg-[#18221c] text-[9px] text-[#6ee7b7] hover:underline shrink-0"
                      >
                        Ir
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

export default InvestigatorsTab;
