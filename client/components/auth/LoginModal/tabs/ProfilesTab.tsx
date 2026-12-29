import React, { useState } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { useGameStore } from '../../../../store/gameStore';
import { useWorldStore } from '../../../../store/worldStore';
import { User } from '../../../../types/user';

const ProfilesTab: React.FC = () => {
  const { currentUser, users, login, isLoading, setError } = useAuthStore();
  const investigators = useGameStore((state) => state.investigators);

  const [selectedUserToLogin, setSelectedUserToLogin] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState<string>('');

  const handleSelectUser = async (u: User) => {
    setError(null);
    if (u.hasPassword) {
      setSelectedUserToLogin(u.username);
      // Pre-fill 'keeper' if it's keeper to make testing seamless
      if (u.username === 'Guardião' && !passwordInput) {
        setPasswordInput('keeper');
      }
    } else {
      // Login direto sem senha
      await login(u.username, '');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserToLogin) return;
    const ok = await login(selectedUserToLogin, passwordInput);
    if (ok && useAuthStore.getState().currentUser?.role === 'keeper') {
      useWorldStore.getState().setIsHubOpen(true);
    }
  };

  const getInvestigatorName = (invId?: string | null) => {
    if (!invId) return null;
    const inv = investigators.find((i) => i.id === invId);
    return inv ? inv.name : invId;
  };

  return (
    <div className="space-y-4">
      <div className="text-xs text-stone-400">
        Selecione seu perfil para assumir o controle do jogo ou de seu investigador:
      </div>

      {/* Lista de Perfis */}
      <div className="grid grid-cols-1 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
        {users.map((u) => {
          const isCurrent = currentUser?.id === u.id;
          const isKeeperUser = u.role === 'keeper';
          const assignedName = getInvestigatorName(u.assignedInvestigatorId);

          return (
            <div
              key={u.id}
              className={`p-3.5 rounded-lg border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                isCurrent
                  ? 'bg-[#1a3325] border-[#86a68f] shadow-lg'
                  : isKeeperUser
                  ? 'bg-[#16221b]/90 border-amber-900/40 hover:border-amber-700/60 hover:bg-[#1b2b23]'
                  : 'bg-[#131d17] border-[#223329] hover:border-[#3a5444] hover:bg-[#18251e]'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border shrink-0"
                  style={{
                    backgroundColor: `${u.avatarColor || '#86a68f'}22`,
                    borderColor: u.avatarColor || '#86a68f',
                    color: u.avatarColor || '#86a68f',
                  }}
                >
                  {isKeeperUser ? '👑' : '👤'}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-sm text-[#e1e7e4]">{u.username}</span>
                    {isKeeperUser ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-700/50">
                        GUARDIÃO
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#1e3427] text-emerald-400 border border-[#2d4d3a]">
                        JOGADOR
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/40">
                        Ativo
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-400 mt-0.5">
                    {isKeeperUser ? (
                      <span className="text-amber-200/80">Controle total, handouts ocultos e mestre</span>
                    ) : assignedName ? (
                      <span className="text-stone-300">
                        Vinculado a: <strong className="text-emerald-300">{assignedName}</strong>
                      </span>
                    ) : (
                      <span className="text-stone-500 italic">Nenhum investigador vinculado</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end">
                {isCurrent ? (
                  <span className="text-xs text-emerald-400 font-medium px-3 py-1.5 bg-emerald-950/40 rounded border border-emerald-800/40">
                    ✓ Conectado
                  </span>
                ) : (
                  <button
                    onClick={() => handleSelectUser(u)}
                    disabled={isLoading}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors flex items-center space-x-1.5 ${
                      isKeeperUser
                        ? 'bg-amber-600/80 hover:bg-amber-600 text-stone-900 shadow-md font-bold'
                        : 'bg-[#223d2e] hover:bg-[#2c4e3b] text-emerald-200 border border-[#3b634d]'
                    }`}
                  >
                    <span>{u.hasPassword ? 'Digitar Senha...' : 'Entrar'}</span>
                    <span>→</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Senha se usuário selecionado requer senha */}
      {selectedUserToLogin && (
        <form
          onSubmit={handlePasswordSubmit}
          className="mt-4 p-4 rounded-lg bg-[#14231b] border border-[#2f4a3a] space-y-3 animate-in fade-in duration-150"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#86a68f]">
              Insira a senha de <strong className="text-white">{selectedUserToLogin}</strong>:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedUserToLogin(null);
                setPasswordInput('');
              }}
              className="text-stone-400 hover:text-stone-200 text-xs"
            >
              Cancelar
            </button>
          </div>
          <div className="flex space-x-2">
            <input
              type="password"
              autoFocus
              placeholder="Senha do usuário (Guardião padrão: keeper)"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="flex-1 bg-[#0b120f] border border-[#2c4035] rounded px-3 py-2 text-xs text-[#e1e7e4] focus:outline-none focus:border-[#86a68f]"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#86a68f] hover:bg-[#9cbfa6] text-[#0f1713] font-bold px-4 py-2 rounded text-xs transition-colors shrink-0"
            >
              {isLoading ? 'Autenticando...' : 'Confirmar'}
            </button>
          </div>
          {selectedUserToLogin === 'Guardião' && (
            <p className="text-[11px] text-stone-400">
              💡 <em>Senha padrão da mesa: <code>keeper</code></em>
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default ProfilesTab;
