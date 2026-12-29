import React from 'react';
import { WorldInfo } from '../../../../store/worldStore';

interface WorldsTabProps {
  isKeeper: boolean;
  worlds: WorldInfo[];
  isLoading: boolean;
  onEditWorld: (world: WorldInfo) => void;
  onExportWorld: (world: WorldInfo) => void;
  onDeleteWorld: (world: WorldInfo) => void;
  onSwitchWorld: (world: WorldInfo) => void;
  onInspectHistory: (worldId: string) => void;
  onContinue: () => void;
}

const WorldsTab: React.FC<WorldsTabProps> = ({
  isKeeper,
  worlds,
  isLoading,
  onEditWorld,
  onExportWorld,
  onDeleteWorld,
  onSwitchWorld,
  onInspectHistory,
  onContinue,
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {worlds.map((world) => {
          const isCurrent = world.isActive;
          return (
            <div
              key={world.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                isCurrent
                  ? 'bg-[#121c16] border-[#3fa35e] shadow-[0_0_25px_rgba(63,163,94,0.18)]'
                  : 'bg-[#0e1411] border-[#1f2c24] hover:border-[#32473a]'
              }`}
            >
              <div className="space-y-3">
                {/* Topo do Card: Título, Era e Badge Ativa */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-serif text-[#e2e8e4] font-bold">{world.name}</h2>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded bg-emerald-900/80 border border-emerald-600 text-emerald-200 text-[10px] font-mono uppercase font-bold">
                          ● Em Execução
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#86a68f] font-mono mt-1">
                      <span>{world.era}</span>
                      <span>•</span>
                      <span className="text-amber-300/90">{world.sessionLabel}</span>
                      <span>•</span>
                      <span className="text-[#8a9990]">{world.inGameDate}</span>
                    </div>
                  </div>

                  {isKeeper && (
                    <button
                      type="button"
                      onClick={() => onEditWorld({ ...world })}
                      className="px-2.5 py-1 rounded bg-[#16201a] hover:bg-[#223328] border border-[#283b2e] text-xs text-[#8a9990] hover:text-white transition-colors"
                      title="Editar nome, sessão ou data da história"
                    >
                      ✏️ Editar
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#94a39a] leading-relaxed">
                  {world.description || 'Campanha de Chamado de Cthulhu 7ª Edição.'}
                </p>

                {/* Badge do Arquivo SQLite (.db) */}
                <div className="p-2.5 rounded-lg bg-[#090d0b] border border-[#1a241e] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-emerald-400">🗄️ Banco SQLite:</span>
                    <code className="text-[#d0d8d2] truncate">{world.dbFile}</code>
                  </div>
                  <span className="text-[#6b7d72] shrink-0">{world.stats.dbSizeKB} KB</span>
                </div>

                {/* Estatísticas do Banco e Histórico da História */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
                  <div className="p-2 rounded bg-[#0c110e] border border-[#19231d]">
                    <div className="text-sm font-mono font-bold text-[#d0d8d2]">
                      {world.stats.investigatorsCount}
                    </div>
                    <div className="text-[10px] text-[#6b7d72]">👥 Fichas</div>
                  </div>
                  <div className="p-2 rounded bg-[#0c110e] border border-[#19231d]">
                    <div className="text-sm font-mono font-bold text-[#d0d8d2]">{world.stats.scenesCount}</div>
                    <div className="text-[10px] text-[#6b7d72]">🗺️ Cenas</div>
                  </div>
                  <div className="p-2 rounded bg-[#0c110e] border border-[#19231d]">
                    <div className="text-sm font-mono font-bold text-rose-300">{world.stats.npcsCount}</div>
                    <div className="text-[10px] text-[#6b7d72]">👤 NPCs</div>
                  </div>
                  <div className="p-2 rounded bg-[#0c110e] border border-[#19231d]">
                    <div className="text-sm font-mono font-bold text-cyan-300">{world.stats.journalCount}</div>
                    <div className="text-[10px] text-[#6b7d72]">📖 Diário</div>
                  </div>
                  <div className="p-2 rounded bg-[#0c110e] border border-[#19231d]">
                    <div className="text-sm font-mono font-bold text-amber-300">
                      {world.stats.chatMessagesCount}
                    </div>
                    <div className="text-[10px] text-[#6b7d72]">💬 Histórico</div>
                  </div>
                </div>
              </div>

              {/* Rodapé de Ações do Card da Mesa */}
              <div className="pt-3 border-t border-[#1b2720] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectHistory(world.id)}
                    className="px-3 py-1.5 rounded bg-[#151f19] hover:bg-[#1e2d24] border border-[#26382c] text-xs text-[#a6b5ac] hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span>📜</span>
                    <span>Ver Histórico ({world.stats.chatMessagesCount})</span>
                  </button>

                  {isKeeper && (
                    <button
                      type="button"
                      onClick={() => onExportWorld(world)}
                      className="px-2.5 py-1.5 rounded bg-[#151f19] hover:bg-[#1e2d24] border border-[#26382c] text-xs text-[#86a68f] hover:text-white transition-colors"
                      title="Exportar backup JSON completo desta história"
                    >
                      💾 Backup
                    </button>
                  )}

                  {isKeeper && world.dbFile !== 'abyssal.db' && (
                    <button
                      type="button"
                      onClick={() => onDeleteWorld(world)}
                      className="px-2.5 py-1.5 rounded bg-[#1a1313] hover:bg-red-950/70 border border-red-900/40 text-xs text-red-300 transition-colors"
                      title="Excluir mesa e seu arquivo .db"
                    >
                      🗑️
                    </button>
                  )}
                </div>

                {isCurrent ? (
                  <button
                    type="button"
                    onClick={onContinue}
                    className="px-4 py-1.5 rounded-lg bg-[#25362a] hover:bg-[#314738] border border-[#3fa35e] text-xs font-semibold text-white shadow transition-all"
                  >
                    ▶ Continuar Mesa →
                  </button>
                ) : (
                  isKeeper && (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => onSwitchWorld(world)}
                      className="px-4 py-1.5 rounded-lg bg-[#18291f] hover:bg-[#243d2e] border border-[#3b634a] text-xs font-semibold text-emerald-200 hover:text-white transition-all"
                    >
                      🔄 Carregar Banco & Ativar Mesa
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorldsTab;
