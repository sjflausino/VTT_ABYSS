import React from 'react';
import { JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';
import { ATTITUDE_BADGES, CATEGORY_MAP, ITEM_TYPE_LABELS } from '../constants';

interface JournalViewerProps {
  selectedEntry: JournalEntry;
  isKeeper: boolean;
  effectivePlayerView: boolean;
  scenes: Scene[];
  getSceneName: (sceneId?: string) => string;
  onToggleVisibility: () => void;
  onPinToBoard: () => void;
  onShareInChat: () => void;
  onStartEdit: () => void;
  onDelete: () => void;
  onAdjustHp: (delta: number) => void;
  onMoveEntryToScene: (sceneId: string) => void;
  onPreviewImage: (url: string | null) => void;
}

const JournalViewer: React.FC<JournalViewerProps> = ({
  selectedEntry,
  isKeeper,
  effectivePlayerView,
  scenes,
  getSceneName,
  onToggleVisibility,
  onPinToBoard,
  onShareInChat,
  onStartEdit,
  onDelete,
  onAdjustHp,
  onMoveEntryToScene,
  onPreviewImage,
}) => {
  return (
    <div className="max-w-3xl w-full mx-auto flex flex-col gap-6">
      {/* Barra de Ações do Registro */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1e2723]">
        {isKeeper ? (
          <button
            onClick={onToggleVisibility}
            className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-2 ${
              selectedEntry.visibleToPlayers
                ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7]'
                : 'bg-red-950/60 border-red-800 text-red-300'
            }`}
          >
            <span>{selectedEntry.visibleToPlayers ? '👁️' : '🔒'}</span>
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              {selectedEntry.visibleToPlayers ? 'DISPONÍVEL AOS JOGADORES' : 'OCULTO (SEGREDO DO GUARDIÃO)'}
            </span>
          </button>
        ) : (
          <div className="px-3 py-1.5 rounded-full border border-[#2b5c36] bg-[#162a1c] text-[#6ee7b7] text-xs font-medium flex items-center gap-2">
            <span>👁️</span>
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              REVELADO AO SEU INVESTIGADOR
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {/* Fixar no Quadro de Investigação (Post-it / Evidência) */}
          {isKeeper && (
            <button
              onClick={onPinToBoard}
              className="px-3 py-1.5 rounded bg-cyan-950/60 border border-cyan-800/70 text-xs text-cyan-200 hover:bg-cyan-900/70 transition-colors flex items-center gap-1.5"
              title="Criar Post-it desta pista/NPC no Quadro de Investigação"
            >
              <span>📌</span>
              <span>Enviar ao Quadro de Pistas</span>
            </button>
          )}

          {/* Compartilhar no Chat */}
          <button
            onClick={onShareInChat}
            className="px-3 py-1.5 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#86a68f] hover:text-white hover:bg-[#25362a] transition-colors flex items-center gap-1.5"
          >
            <span>📢</span>
            <span>No Chat</span>
          </button>

          {isKeeper && (
            <>
              <button
                onClick={onStartEdit}
                className="px-3 py-1.5 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#8a9990] hover:text-white hover:bg-[#25362a] transition-colors flex items-center gap-1.5"
              >
                <span>✏️</span>
                <span>Editar</span>
              </button>

              <button
                onClick={onDelete}
                className="px-3 py-1.5 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#8a9990] hover:text-red-400 hover:border-red-900 transition-colors"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>

      {/* CARTÃO DO REGISTRO */}
      <article className="bg-[#121614] border border-[#25332a] rounded-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col gap-6">
        {/* Cabeçalho com Categoria, Título e Cena Associada */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#1e2a22] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#86a68f]">
                {CATEGORY_MAP[selectedEntry.category]?.icon}{' '}
                {CATEGORY_MAP[selectedEntry.category]?.label ?? 'Documento'}
              </span>
              {isKeeper ? (
                <label
                  className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#16231b] border border-[#2b4234] text-[#a7f3d0] flex items-center gap-1.5"
                  title="Mover este registro/NPC para outra Cena"
                >
                  <span>🗺️ Cena:</span>
                  <select
                    value={selectedEntry.sceneId || ''}
                    onChange={(e) => onMoveEntryToScene(e.target.value)}
                    className="bg-[#0e1712] text-[#a7f3d0] border border-[#2b4234] rounded px-1.5 py-0.5 text-[11px] focus:outline-none focus:border-[#3fa35e] cursor-pointer"
                  >
                    <option value="">🌐 Geral (Todas as Cenas)</option>
                    {scenes.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#16231b] border border-[#2b4234] text-[#a7f3d0]">
                  🗺️ {getSceneName(selectedEntry.sceneId)}
                </span>
              )}
              {selectedEntry.category === 'npc' && selectedEntry.visibleToPlayers && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/70 text-emerald-300 flex items-center gap-1">
                  <span>♟️</span>
                  <span>Token Posicionado na Cena</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif text-[#e2e8e4] tracking-wide mt-2">
              {selectedEntry.title}
            </h1>
          </div>

          <div className="text-right shrink-0 font-serif">
            {selectedEntry.date && <div className="text-xs text-[#8a9990]">{selectedEntry.date}</div>}
            {(selectedEntry.metadata?.role || selectedEntry.author) && (
              <div className="text-sm text-[#86a68f] italic mt-0.5">
                {selectedEntry.metadata?.role || selectedEntry.author}
              </div>
            )}
          </div>
        </div>

        {/* BLOCO TÁTICO EXCLUSIVO PARA NPC (VISÍVEL SOMENTE AO GUARDIÃO) */}
        {!effectivePlayerView && selectedEntry.category === 'npc' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0d1110] border border-rose-900/40 rounded-lg p-4">
            <div className="flex flex-col justify-between p-2.5 bg-[#141917] rounded border border-[#1f2924]">
              <span className="text-[10px] uppercase tracking-wider text-[#8a9990]">Pontos de Vida (PV)</span>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xl font-mono text-red-400 font-bold">
                  {selectedEntry.metadata?.hp ?? 10} / {selectedEntry.metadata?.hpMax ?? 10}
                </span>
                {isKeeper && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustHp(-1)}
                      className="w-6 h-6 rounded bg-[#1c2420] hover:bg-red-950 text-xs text-gray-200"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustHp(1)}
                      className="w-6 h-6 rounded bg-[#1c2420] hover:bg-emerald-950 text-xs text-gray-200"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between p-2.5 bg-[#141917] rounded border border-[#1f2924]">
              <span className="text-[10px] uppercase tracking-wider text-[#8a9990]">Perda de Sanidade</span>
              <span className="text-lg font-mono text-blue-300 mt-1">
                {selectedEntry.metadata?.sanityLoss || '0 / 0'}
              </span>
            </div>

            <div className="flex flex-col justify-between p-2.5 bg-[#141917] rounded border border-[#1f2924]">
              <span className="text-[10px] uppercase tracking-wider text-[#8a9990]">Atitude</span>
              <span
                className={`text-xs font-medium px-2 py-1 rounded border mt-1 inline-block text-center ${
                  ATTITUDE_BADGES[selectedEntry.metadata?.attitude || 'neutral']?.cls
                }`}
              >
                {ATTITUDE_BADGES[selectedEntry.metadata?.attitude || 'neutral']?.label}
              </span>
            </div>

            {selectedEntry.metadata?.combatStats && (
              <div className="sm:col-span-3 p-2.5 bg-[#141917] rounded border border-[#1f2924] text-xs">
                <strong className="text-rose-300 uppercase tracking-wider text-[10px] block mb-0.5">
                  ⚔️ Ataques & Combate:
                </strong>
                <span className="font-mono text-[#d0d8d2]">{selectedEntry.metadata.combatStats}</span>
              </div>
            )}

            {selectedEntry.metadata?.skills && (
              <div className="sm:col-span-3 p-2.5 bg-[#141917] rounded border border-[#1f2924] text-xs">
                <strong className="text-[#86a68f] uppercase tracking-wider text-[10px] block mb-0.5">
                  🎲 Perícias Principais:
                </strong>
                <span className="font-mono text-[#d0d8d2]">{selectedEntry.metadata.skills}</span>
              </div>
            )}
          </div>
        )}

        {/* BLOCO EXCLUSIVO PARA ITEM / CLUE */}
        {(selectedEntry.category === 'item' || selectedEntry.category === 'clue') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#0d1213] border border-cyan-900/40 rounded-lg p-4">
            <div className="p-2.5 bg-[#141a1b] rounded border border-[#1f2b2d]">
              <span className="text-[10px] uppercase tracking-wider text-[#8a9990] block">
                Classificação do Item / Pista
              </span>
              <span className="text-xs font-semibold text-cyan-300 mt-1 block">
                {ITEM_TYPE_LABELS[selectedEntry.metadata?.itemType || 'clue'] ?? '🔍 Pista Investigativa'}
              </span>
            </div>

            <div className="p-2.5 bg-[#141a1b] rounded border border-[#1f2b2d]">
              <span className="text-[10px] uppercase tracking-wider text-[#8a9990] block">
                📍 Localização na Cena
              </span>
              <span className="text-xs text-[#d0d8d2] mt-1 block">
                {selectedEntry.metadata?.foundLocation || selectedEntry.author || 'Não especificado'}
              </span>
            </div>

            {selectedEntry.metadata?.mechanicalEffect && (
              <div className="sm:col-span-2 p-2.5 bg-[#141a1b] rounded border border-[#1f2b2d] text-xs">
                <strong className="text-amber-300 uppercase tracking-wider text-[10px] block mb-0.5">
                  ⚙️ Efeito Mecânico / Regras:
                </strong>
                <span className="font-mono text-[#d0d8d2]">{selectedEntry.metadata.mechanicalEffect}</span>
              </div>
            )}
          </div>
        )}

        {/* Imagem Anexada */}
        {selectedEntry.imageUrl && (
          <div className="flex flex-col items-center gap-2 bg-[#0a0d0c] p-4 rounded-lg border border-[#1a231e]">
            <img
              src={selectedEntry.imageUrl}
              alt={selectedEntry.title}
              onClick={() => onPreviewImage(selectedEntry.imageUrl ?? null)}
              className="max-h-96 rounded shadow-lg object-contain cursor-zoom-in hover:opacity-95 transition-opacity"
            />
            <span className="text-[10px] text-[#5a6b61] italic">Clique na imagem para ampliar</span>
          </div>
        )}

        {/* Texto / Transcrição */}
        <div className="prose prose-invert max-w-none text-sm sm:text-base leading-relaxed text-[#c8d4cc] font-serif whitespace-pre-wrap">
          {selectedEntry.content}
        </div>

        {/* Rodapé do Documento */}
        <div className="pt-4 border-t border-[#1a231e] flex items-center justify-between text-[11px] text-[#5a6b61] font-mono">
          <span>ID: {selectedEntry.id}</span>
          <span>Ordem: #{(selectedEntry.sortOrder ?? 0) + 1}</span>
        </div>
      </article>
    </div>
  );
};

export default JournalViewer;
