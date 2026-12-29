import React, { useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { useGameStore } from '../../../store/gameStore';
import ProfilesTab from './tabs/ProfilesTab';
import RegisterTab from './tabs/RegisterTab';

export const LoginModal: React.FC = () => {
  const {
    currentUser,
    users,
    isLoginModalOpen,
    setIsLoginModalOpen,
    error,
    setError,
  } = useAuthStore();

  const investigators = useGameStore((state) => state.investigators);

  const [activeTab, setActiveTab] = useState<'profiles' | 'register'>('profiles');

  const getInvestigatorName = (invId?: string | null) => {
    if (!invId) return null;
    const inv = investigators.find((i) => i.id === invId);
    return inv ? inv.name : invId;
  };

  if (!isLoginModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-[#0f1713] border-2 border-[#2c4035] rounded-xl shadow-2xl overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header estilo Chamado de Cthulhu */}
        <div className="bg-gradient-to-r from-[#14231b] via-[#1a2e23] to-[#14231b] px-6 py-4 border-b border-[#2c4035] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-[#86a68f]/20 border border-[#86a68f]/50 flex items-center justify-center text-lg">
              👁️
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-[#e1e7e4] tracking-wider uppercase">
                Autenticação de Mesa
              </h2>
              <p className="text-xs text-[#86a68f]/80 font-mono">
                Chamado de Cthulhu 7ª Ed. • Selecione sua identidade
              </p>
            </div>
          </div>
          {currentUser && (
            <button
              onClick={() => setIsLoginModalOpen(false)}
              className="text-[#86a68f] hover:text-white p-1 rounded-lg hover:bg-[#203328] transition-colors"
              title="Fechar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Status atual se já autenticado */}
        {currentUser && (
          <div className="bg-[#182a20]/60 px-6 py-2.5 border-b border-[#2c4035]/60 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-stone-400">Logado atualmente:</span>
              <span className="font-semibold text-emerald-300">
                {currentUser.role === 'keeper' ? '👑 Guardião' : `👤 ${currentUser.username}`}
              </span>
              {currentUser.assignedInvestigatorId && (
                <span className="bg-[#12241b] text-amber-300/90 px-2 py-0.5 rounded border border-amber-800/50">
                  Ficha: {getInvestigatorName(currentUser.assignedInvestigatorId)}
                </span>
              )}
            </div>
            <span className="text-[#86a68f]/60 font-mono text-[11px]">Papel: {currentUser.role.toUpperCase()}</span>
          </div>
        )}

        {/* Abas */}
        <div className="flex border-b border-[#2c4035] bg-[#0c1310]">
          <button
            onClick={() => {
              setActiveTab('profiles');
              setError(null);
            }}
            className={`flex-1 py-3 text-xs font-semibold tracking-wider uppercase transition-colors flex items-center justify-center space-x-2 ${
              activeTab === 'profiles'
                ? 'bg-[#182b21] text-[#86a68f] border-b-2 border-[#86a68f]'
                : 'text-stone-400 hover:text-stone-200 hover:bg-[#121c17]'
            }`}
          >
            <span>📜 Perfis na Mesa ({users.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setError(null);
            }}
            className={`flex-1 py-3 text-xs font-semibold tracking-wider uppercase transition-colors flex items-center justify-center space-x-2 ${
              activeTab === 'register'
                ? 'bg-[#182b21] text-[#86a68f] border-b-2 border-[#86a68f]'
                : 'text-stone-400 hover:text-stone-200 hover:bg-[#121c17]'
            }`}
          >
            <span>➕ Novo Jogador / Investigador</span>
          </button>
        </div>

        {/* Erro */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200 flex items-center space-x-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Conteúdo */}
        <div className="p-6">
          {activeTab === 'profiles' && <ProfilesTab />}
          {activeTab === 'register' && <RegisterTab onBack={() => setActiveTab('profiles')} />}
        </div>

        {/* Footer com regras e atalho */}
        <div className="bg-[#0b120f] px-6 py-3 border-t border-[#223329] flex flex-col md:flex-row items-center justify-between text-[11px] text-stone-500">
          <span>
            🛡️ <strong>Regra CoC 7e:</strong> Guardiões têm acesso irrestrito; Jogadores têm acesso aos seus próprios arquivos.
          </span>
          <span className="font-mono text-stone-400">Abyssal VTT v0.1</span>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
