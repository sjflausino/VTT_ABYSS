import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useGameStore } from '../../store/gameStore';
import { useWorldStore } from '../../store/worldStore';

interface TopBarProps {
  connected: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ connected, onToggleLeft, onToggleRight }) => {
  const { currentUser, setIsLoginModalOpen } = useAuthStore();
  const investigators = useGameStore((state) => state.investigators);
  const { activeWorld, setIsHubOpen } = useWorldStore();

  const assignedInvestigator = currentUser?.assignedInvestigatorId
    ? investigators.find((i) => i.id === currentUser.assignedInvestigatorId)
    : null;

  const isKeeper = currentUser?.role === 'keeper';

  return (
    <header className="h-16 shrink-0 bg-[#0d1110] border-b border-[#1a201e] flex items-center justify-between px-6 z-20 shadow-md">
      
      {/* Esquerda: Toggle, Logo e Informações da Cena */}
      <div className="flex items-center gap-6">
        <button 
          onClick={onToggleLeft}
          className="text-[#5a6b61] hover:text-[#d0d8d2] transition-colors flex items-center justify-center p-1 rounded hover:bg-[#1a201e]"
          title="Alternar Menu Principal"
        >
          {/* Ícone de Painel Esquerdo Menor */}
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="9" y1="3" x2="9" y2="21"></line>
          </svg>
        </button>

        <div className="flex items-center gap-8">
          <div
            onClick={() => setIsHubOpen(true)}
            className="cursor-pointer group"
            title="Abrir Página Inicial do Guardião (Gestão de Mesas, Bancos e Senha)"
          >
            <h1 className="text-2xl font-serif text-[#d0d8d2] group-hover:text-white leading-none transition-colors">
              ABYSS
            </h1>
            <h2 className="text-[8px] tracking-[0.25em] text-[#5a6b61] group-hover:text-[#86a68f] mt-1 transition-colors">
              VIRTUAL TABLETOP
            </h2>
          </div>
          
          <div className="w-px h-8 bg-[#1a201e]"></div>
          
          <button
            type="button"
            onClick={() => setIsHubOpen(true)}
            className="flex flex-col justify-center text-left group hover:bg-[#141c18] px-2.5 py-1 rounded-lg border border-transparent hover:border-[#25362a] transition-all"
            title="Clique para trocar de História/Mesa, gerenciar banco SQLite, histórico ou senha"
          >
            <div className="flex items-baseline gap-2">
              <h2 className="text-lg font-medium text-[#d0d8d2] group-hover:text-white">
                {activeWorld?.name || 'The Haunting'}
              </h2>
              <span className="text-xs text-[#86a68f] group-hover:translate-x-0.5 transition-transform">
                🏛️ Mesas &gt;
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-[#5a6b61]">
              {activeWorld?.era || 'Call of Cthulhu 7E'}
            </span>
          </button>
        </div>
      </div>

      {/* Centro: Status da Sessão */}
      <div className="hidden md:flex items-center gap-4 text-xs">
        <div
          onClick={() => setIsHubOpen(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#121615] hover:bg-[#17211c] border border-[#1a201e] cursor-pointer transition-colors"
          title="Gerenciar sessão e histórico"
        >
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-600' : 'bg-red-600'} animate-pulse`}></span>
          <span className="text-[#a6b1a8] tracking-widest uppercase text-[10px]">
            {activeWorld?.sessionLabel || 'Session 04'}
          </span>
        </div>
        <span className="text-[#5a6b61]">{activeWorld?.inGameDate || 'Wednesday, October 14, 1925'}</span>
      </div>

      {/* Direita: Controles e Toggle do Chat */}
      <div className="flex items-center gap-4 text-xs font-medium">
        {/* Badge de Papel e Identidade do Usuário */}
        <div className="flex items-center gap-2">
          {currentUser ? (
            <div className="flex items-center bg-[#121615] rounded border border-[#1a201e] p-1 gap-1.5">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className={`px-3 py-1 rounded shadow-sm text-xs flex items-center gap-1.5 transition-colors ${
                  isKeeper
                    ? 'bg-[#25362a] text-[#86a68f] hover:bg-[#2e4234] border border-[#3b5944]'
                    : 'bg-[#18262f] text-[#60a5fa] hover:bg-[#1e3240] border border-[#2b4c63]'
                }`}
                title="Clique para alternar ou gerenciar perfis"
              >
                <span>{isKeeper ? '👑' : '👤'}</span>
                <span className="font-semibold">
                  {isKeeper ? 'GUARDIÃO' : currentUser.username.toUpperCase()}
                </span>
                {assignedInvestigator && (
                  <span className="text-[10px] bg-black/40 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                    [{assignedInvestigator.name.split(' ')[0]}]
                  </span>
                )}
              </button>

              {/* Status do Investigador se for Jogador com ficha */}
              {assignedInvestigator && (
                <div className="hidden xl:flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono bg-black/30 rounded border border-white/5">
                  <span className="text-red-400 font-bold" title="Pontos de Vida">
                    PV: {assignedInvestigator.hp.current}/{assignedInvestigator.hp.max}
                  </span>
                  <span className="text-stone-600">|</span>
                  <span className="text-blue-400 font-bold" title="Sanidade">
                    SAN: {assignedInvestigator.sanity.current}/{assignedInvestigator.sanity.max}
                  </span>
                </div>
              )}

              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="text-[#5a6b61] hover:text-[#d0d8d2] px-1.5 py-1 text-[11px] rounded hover:bg-[#1a201e] transition-colors"
                title="Trocar perfil"
              >
                ⇄
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-3 py-1.5 bg-[#86a68f] hover:bg-[#9cbfa6] text-[#0d1110] font-bold rounded shadow transition-colors flex items-center gap-1.5"
            >
              <span>🔑</span>
              <span>Identificar-se</span>
            </button>
          )}
        </div>

        <button
          onClick={() => {
            navigator.clipboard?.writeText(window.location.origin);
            alert(`Link da mesa copiado para a área de transferência!\nCompartilhe com seus jogadores: ${window.location.origin}`);
          }}
          className="px-3 py-1.5 bg-[#18241d] hover:bg-[#203027] text-[#a6b1a8] hover:text-white border border-[#223329] rounded transition-colors flex items-center gap-2 font-medium text-xs"
          title="Copiar link da mesa para jogadores"
        >
          <span>👥</span>
          <span className="hidden sm:inline">Convidar Jogadores</span>
        </button>

        <div className="w-px h-6 bg-[#1a201e] mx-2"></div>

        <button 
          onClick={onToggleRight}
          className="text-[#5a6b61] hover:text-[#d0d8d2] transition-colors flex items-center justify-center p-1 rounded hover:bg-[#1a201e]"
          title="Alternar Log de Sessão"
        >
          {/* Ícone de Painel Direito Menor */}
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="15" y1="3" x2="15" y2="21"></line>
          </svg>
        </button>
      </div>

    </header>
  );
};

export default TopBar;