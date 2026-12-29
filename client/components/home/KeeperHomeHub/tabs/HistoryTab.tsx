import React, { useState } from 'react';
import { WorldInfo } from '../../../../store/worldStore';

interface HistoryTabProps {
  isKeeper: boolean;
  worlds: WorldInfo[];
  inspectedWorld: WorldInfo | undefined;
  inspectedWorldId: string;
  setInspectedWorldId: (id: string) => void;
  liveMessages: Array<{ id: string; sender: string; content: string; isRoll?: boolean; timestamp: number }>;
  onClearHistory: (world: WorldInfo) => void;
}

const HistoryTab: React.FC<HistoryTabProps> = ({
  isKeeper,
  worlds,
  inspectedWorld,
  inspectedWorldId,
  setInspectedWorldId,
  liveMessages,
  onClearHistory,
}) => {
  const [historyFilter, setHistoryFilter] = useState<'all' | 'rolls' | 'chat'>('all');

  const rawHistoryLogs =
    inspectedWorld?.isActive && liveMessages.length > 0
      ? [...liveMessages].reverse()
      : inspectedWorld?.stats.recentLogs || [];

  const filteredHistoryLogs = rawHistoryLogs.filter((m) => {
    if (historyFilter === 'rolls') return Boolean(m.isRoll);
    if (historyFilter === 'chat') return !m.isRoll;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-[#0e1411] border border-[#1f2c24] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs font-mono uppercase text-[#86a68f]">📜 História Selecionada:</span>
          <select
            value={inspectedWorld?.id || ''}
            onChange={(e) => setInspectedWorldId(e.target.value)}
            className="bg-[#141d18] border border-[#2b4234] rounded-lg px-3 py-1.5 text-sm text-[#e2e8e4] font-medium focus:outline-none focus:border-[#3fa35e]"
          >
            {worlds.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.dbFile}) — {w.stats.chatMessagesCount} registros
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-[#0a0e0c] p-1 rounded-lg border border-[#1d2821] text-xs">
            <button
              type="button"
              onClick={() => setHistoryFilter('all')}
              className={`px-2.5 py-1 rounded ${
                historyFilter === 'all' ? 'bg-[#25362a] text-white' : 'text-[#6b7d72]'
              }`}
            >
              Tudo
            </button>
            <button
              type="button"
              onClick={() => setHistoryFilter('rolls')}
              className={`px-2.5 py-1 rounded ${
                historyFilter === 'rolls' ? 'bg-[#25362a] text-white' : 'text-[#6b7d72]'
              }`}
            >
              🎲 Rolagens
            </button>
            <button
              type="button"
              onClick={() => setHistoryFilter('chat')}
              className={`px-2.5 py-1 rounded ${
                historyFilter === 'chat' ? 'bg-[#25362a] text-white' : 'text-[#6b7d72]'
              }`}
            >
              💬 Diálogos
            </button>
          </div>

          {isKeeper && inspectedWorld && (
            <button
              type="button"
              onClick={() => onClearHistory(inspectedWorld)}
              className="px-3 py-1.5 rounded-lg bg-red-950/50 hover:bg-red-900/70 border border-red-800/60 text-xs text-red-200 transition-colors"
            >
              🗑️ Limpar Histórico
            </button>
          )}
        </div>
      </div>

      {/* Lista de Logs do Histórico */}
      <div className="bg-[#0c110e] border border-[#1d2822] rounded-xl p-4 space-y-2.5 max-h-[60vh] overflow-y-auto custom-scrollbar">
        {filteredHistoryLogs.length === 0 ? (
          <div className="text-center py-12 text-xs text-[#5a6b61] italic">
            Nenhum registro de histórico encontrado neste banco de dados.
          </div>
        ) : (
          filteredHistoryLogs.map((log) => (
            <div
              key={log.id}
              className={`p-3 rounded-lg border text-xs flex flex-col gap-1 ${
                log.isRoll
                  ? 'bg-[#121c16] border-[#25392c] text-[#a7f3d0]'
                  : 'bg-[#111513] border-[#1c2420] text-[#d0d8d2]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#86a68f]">
                  {log.isRoll ? '🎲 ' : '💬 '}
                  {log.sender}
                </span>
                <span className="font-mono text-[#5a6b61]">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="whitespace-pre-wrap leading-relaxed">{log.content}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryTab;
