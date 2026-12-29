import React from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { useGameStore } from '../../../../store/gameStore';
import { useWorldStore } from '../../../../store/worldStore';
import { KeeperSecurityState } from '../hooks/useKeeperSecurity';

interface SecurityTabProps {
  security: KeeperSecurityState;
}

const SecurityTab: React.FC<SecurityTabProps> = ({ security }) => {
  const users = useAuthStore((state) => state.users);
  const investigators = useGameStore((state) => state.investigators);
  const activeWorld = useWorldStore((state) => state.activeWorld);

  const {
    currentKeeperPass,
    setCurrentKeeperPass,
    newKeeperPass,
    setNewKeeperPass,
    confirmKeeperPass,
    setConfirmKeeperPass,
    userPasswordEdits,
    setUserPasswordEdits,
    handleChangeKeeperPassword,
    handleUpdateUserPassword,
  } = security;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Card 1: Alterar Senha Mestre do Guardião */}
      <form
        onSubmit={handleChangeKeeperPassword}
        className="bg-[#0e1411] border border-[#24362b] rounded-xl p-6 space-y-4 self-start"
      >
        <div className="flex items-center gap-3 border-b border-[#1c2a21] pb-3">
          <span className="text-2xl">👑</span>
          <div>
            <h3 className="text-base font-serif font-bold text-[#e2e8e4]">
              Senha Mestre do Guardião
            </h3>
            <p className="text-xs text-[#6b7d72]">
              Protege o acesso ao painel de Guardião em todas as histórias/mesas
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">
              Senha Atual do Guardião (Padrão: <code className="text-amber-300">keeper</code>)
            </label>
            <input
              type="password"
              value={currentKeeperPass}
              onChange={(e) => setCurrentKeeperPass(e.target.value)}
              placeholder="Digite a senha atual..."
              className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-3 py-2 text-sm text-[#e2e8e4] focus:outline-none focus:border-[#3fa35e]"
            />
          </div>

          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Nova Senha do Guardião</label>
            <input
              type="password"
              value={newKeeperPass}
              onChange={(e) => setNewKeeperPass(e.target.value)}
              placeholder="Digite a nova senha..."
              className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-3 py-2 text-sm text-[#e2e8e4] focus:outline-none focus:border-[#3fa35e]"
            />
          </div>

          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Confirmar Nova Senha</label>
            <input
              type="password"
              value={confirmKeeperPass}
              onChange={(e) => setConfirmKeeperPass(e.target.value)}
              placeholder="Repita a nova senha..."
              className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-3 py-2 text-sm text-[#e2e8e4] focus:outline-none focus:border-[#3fa35e]"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#25362a] hover:bg-[#314738] border border-[#3fa35e] text-xs font-semibold text-white shadow transition-all"
          >
            🔐 Salvar Nova Senha do Guardião
          </button>
        </div>
      </form>

      {/* Card 2: Gerenciar Senhas e Vínculos dos Jogadores na Mesa Ativa */}
      <div className="bg-[#0e1411] border border-[#24362b] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3 border-b border-[#1c2a21] pb-3">
          <span className="text-2xl">👥</span>
          <div>
            <h3 className="text-base font-serif font-bold text-[#e2e8e4]">
              Acessos & Senhas dos Jogadores ({activeWorld?.name})
            </h3>
            <p className="text-xs text-[#6b7d72]">
              Defina ou remova senhas individuais dos jogadores vinculados a esta mesa
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {users.map((u) => {
            const inv = investigators.find((i) => i.id === u.assignedInvestigatorId);
            const draftPass = userPasswordEdits[u.id] ?? '';
            return (
              <div
                key={u.id}
                className="p-3 rounded-lg bg-[#121915] border border-[#1f2d24] flex flex-col gap-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{u.role === 'keeper' ? '👑' : '👤'}</span>
                    <strong className="text-[#e2e8e4]">{u.username}</strong>
                    {inv && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#18261e] text-emerald-300 font-mono">
                        Ficha: {inv.name}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      u.hasPassword
                        ? 'bg-amber-950/60 border-amber-700/60 text-amber-300'
                        : 'bg-[#16261c] border-[#294734] text-[#86a68f]'
                    }`}
                  >
                    {u.hasPassword ? '🔒 Protegido por Senha' : '🔓 Acesso Livre (1-Clique)'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={draftPass}
                    onChange={(e) =>
                      setUserPasswordEdits((prev) => ({ ...prev, [u.id]: e.target.value }))
                    }
                    placeholder="Nova senha para este perfil..."
                    className="flex-1 bg-[#090d0b] border border-[#223328] rounded px-2.5 py-1 text-xs text-[#d0d8d2]"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateUserPassword(u.id, u.username, draftPass)}
                    className="px-3 py-1 rounded bg-[#25362a] hover:bg-[#314738] text-white text-[11px] font-medium"
                  >
                    Definir Senha
                  </button>
                  {u.hasPassword && u.role !== 'keeper' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateUserPassword(u.id, u.username, '')}
                      className="px-2.5 py-1 rounded bg-[#1a1414] hover:bg-red-950 text-red-300 text-[11px]"
                      title="Remover senha (permitir login com 1 clique)"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SecurityTab;
