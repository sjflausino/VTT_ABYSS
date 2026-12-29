import React, { useEffect, useState } from 'react';
import { useWorldStore } from '../../../store/worldStore';
import { useAuthStore } from '../../../store/authStore';
import { useChatStore } from '../../../store/chatStore';
import { useIsKeeper } from '../../../hooks/useIsKeeper';
import { useKeeperWorlds } from './hooks/useKeeperWorlds';
import { useKeeperSecurity } from './hooks/useKeeperSecurity';
import WorldsTab from './tabs/WorldsTab';
import HistoryTab from './tabs/HistoryTab';
import SecurityTab from './tabs/SecurityTab';
import CreateWorldModal from './modals/CreateWorldModal';
import EditWorldModal from './modals/EditWorldModal';

export const KeeperHomeHub: React.FC = () => {
  const {
    worlds,
    activeWorld,
    isHubOpen,
    isLoading,
    setIsHubOpen,
    fetchWorlds,
  } = useWorldStore();

  const currentUser = useAuthStore((state) => state.currentUser);
  const setIsLoginModalOpen = useAuthStore((state) => state.setIsLoginModalOpen);
  const isKeeper = useIsKeeper();
  const liveMessages = useChatStore((state) => state.messages);

  const [activeTab, setActiveTab] = useState<'worlds' | 'history' | 'security'>('worlds');
  const [toast, setToast] = useState<string | null>(null);

  // Estado do inspetor de histórico
  const [inspectedWorldId, setInspectedWorldId] = useState<string>('');

  useEffect(() => {
    if (isHubOpen) {
      fetchWorlds();
    }
  }, [isHubOpen, fetchWorlds]);

  useEffect(() => {
    if (activeWorld && !inspectedWorldId) {
      setInspectedWorldId(activeWorld.id);
    }
  }, [activeWorld, inspectedWorldId]);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const worldsState = useKeeperWorlds({ showNotice });
  const security = useKeeperSecurity({ showNotice });

  if (!isHubOpen) return null;

  const inspectedWorld = worlds.find((w) => w.id === inspectedWorldId) || activeWorld || worlds[0];

  const handleInspectHistory = (worldId: string) => {
    setInspectedWorldId(worldId);
    setActiveTab('history');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#070a08]/95 backdrop-blur-md flex flex-col overflow-hidden text-gray-200 font-sans animate-in fade-in duration-200">
      {/* TOAST DE NOTIFICAÇÃO */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#172a1f] border border-[#3fa35e] text-[#a7f3d0] px-5 py-2.5 rounded-lg shadow-2xl text-xs font-medium flex items-center gap-2">
          <span>{toast}</span>
        </div>
      )}

      {/* CABEÇALHO DA PÁGINA INICIAL DO GUARDIÃO */}
      <header className="bg-gradient-to-r from-[#0d1410] via-[#131f18] to-[#0d1410] border-b border-[#223328] px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#18291f] border border-[#3fa35e]/50 flex items-center justify-center text-2xl shadow-inner">
            🐙
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-serif text-[#e2e8e4] tracking-wider">
                ABYSS VTT — PÁGINA INICIAL DO GUARDIÃO
              </h1>
              {activeWorld && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-[11px] font-mono">
                  Mesa Ativa: {activeWorld.name} ({activeWorld.dbFile})
                </span>
              )}
            </div>
            <p className="text-xs text-[#73877b] mt-0.5">
              Gerencie suas histórias, bancos de dados SQLite (.db) independentes, histórico de sessões e senhas de acesso
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsLoginModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#141e18] hover:bg-[#1c2b22] border border-[#2a3d31] text-xs text-[#a8b8ad] hover:text-white transition-colors flex items-center gap-2"
          >
            <span>{isKeeper ? '👑' : '👤'}</span>
            <span>Trocar Perfil ({currentUser?.username || 'Guardião'})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsHubOpen(false)}
            className="px-4 py-2 rounded-lg bg-[#25362a] hover:bg-[#314738] border border-[#3fa35e] text-xs font-semibold text-white shadow-lg transition-all flex items-center gap-2"
          >
            <span>🗺️</span>
            <span>Ir para o Tabuleiro da Mesa Ativa →</span>
          </button>
        </div>
      </header>

      {/* BARRA DE NAVEGAÇÃO DE ABAS DA PÁGINA INICIAL */}
      <div className="bg-[#0b100d] border-b border-[#1b2620] px-6 flex items-center justify-between shrink-0">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('worlds')}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'worlds'
                ? 'border-[#4ea36e] text-[#a7f3d0] bg-[#131d17]'
                : 'border-transparent text-[#6b7d72] hover:text-[#d0d8d2]'
            }`}
          >
            <span>📚</span>
            <span>Mesas & Histórias ({worlds.length} Bancos .db)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'history'
                ? 'border-[#4ea36e] text-[#a7f3d0] bg-[#131d17]'
                : 'border-transparent text-[#6b7d72] hover:text-[#d0d8d2]'
            }`}
          >
            <span>📜</span>
            <span>Histórico & Crônicas das Mesas</span>
          </button>

          {isKeeper && (
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'security'
                  ? 'border-[#4ea36e] text-[#a7f3d0] bg-[#131d17]'
                  : 'border-transparent text-[#6b7d72] hover:text-[#d0d8d2]'
              }`}
            >
              <span>🔐</span>
              <span>Senha do Guardião & Acessos</span>
            </button>
          )}
        </div>

        {isKeeper && activeTab === 'worlds' && (
          <button
            type="button"
            onClick={() => worldsState.setIsCreateModalOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#1e3325] hover:bg-[#284733] border border-[#3fa35e] text-xs font-semibold text-[#d0d8d2] hover:text-white transition-colors flex items-center gap-1.5"
          >
            <span>+</span>
            <span>Nova História / Mesa (Novo Banco .db)</span>
          </button>
        )}
      </div>

      {/* CONTEÚDO PRINCIPAL */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
        <div className="max-w-6xl mx-auto">
          {/* ABA 1: MESAS & HISTÓRIAS (CADA UMA COM SEU BANCO .DB E HISTÓRICO) */}
          {activeTab === 'worlds' && (
            <WorldsTab
              isKeeper={isKeeper}
              worlds={worlds}
              isLoading={isLoading}
              onEditWorld={worldsState.setEditingWorld}
              onExportWorld={worldsState.handleExportWorld}
              onDeleteWorld={worldsState.handleDeleteWorld}
              onSwitchWorld={worldsState.handleSwitchWorld}
              onInspectHistory={handleInspectHistory}
              onContinue={() => setIsHubOpen(false)}
            />
          )}

          {/* ABA 2: HISTÓRICO & CRÔNICAS DAS MESAS */}
          {activeTab === 'history' && (
            <HistoryTab
              isKeeper={isKeeper}
              worlds={worlds}
              inspectedWorld={inspectedWorld}
              inspectedWorldId={inspectedWorldId}
              setInspectedWorldId={setInspectedWorldId}
              liveMessages={liveMessages}
              onClearHistory={worldsState.handleClearHistory}
            />
          )}

          {/* ABA 3: SENHA DO GUARDIÃO & ACESSOS DA MESA */}
          {activeTab === 'security' && isKeeper && <SecurityTab security={security} />}
        </div>
      </div>

      {/* MODAL DE CRIAÇÃO DE NOVA MESA / HISTÓRIA (NOVO BANCO .DB) */}
      <CreateWorldModal
        isOpen={worldsState.isCreateModalOpen}
        isLoading={isLoading}
        newName={worldsState.newName}
        setNewName={worldsState.setNewName}
        newEra={worldsState.newEra}
        setNewEra={worldsState.setNewEra}
        newSessionLabel={worldsState.newSessionLabel}
        setNewSessionLabel={worldsState.setNewSessionLabel}
        newInGameDate={worldsState.newInGameDate}
        setNewInGameDate={worldsState.setNewInGameDate}
        newDescription={worldsState.newDescription}
        setNewDescription={worldsState.setNewDescription}
        newSeedStarter={worldsState.newSeedStarter}
        setNewSeedStarter={worldsState.setNewSeedStarter}
        onSubmit={worldsState.handleCreateWorld}
        onClose={() => worldsState.setIsCreateModalOpen(false)}
      />

      {/* MODAL DE EDIÇÃO DE METADADOS DA MESA */}
      <EditWorldModal
        editingWorld={worldsState.editingWorld}
        setEditingWorld={worldsState.setEditingWorld}
        onSubmit={worldsState.handleSaveEditWorld}
        onClose={() => worldsState.setEditingWorld(null)}
      />
    </div>
  );
};

export default KeeperHomeHub;
