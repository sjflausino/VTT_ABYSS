import React, { useState } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { useGameStore } from '../../../../store/gameStore';
import { UserRole } from '../../../../types/user';

interface RegisterTabProps {
  onBack: () => void;
}

const RegisterTab: React.FC<RegisterTabProps> = ({ onBack }) => {
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const investigators = useGameStore((state) => state.investigators);

  // Form de novo registro
  const [regUsername, setRegUsername] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regRole, setRegRole] = useState<UserRole>('player');
  const [regInvestigatorId, setRegInvestigatorId] = useState<string>('');

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim()) return;
    await register({
      username: regUsername.trim(),
      password: regPassword || undefined,
      role: regRole,
      assignedInvestigatorId: regInvestigatorId || null,
    });
  };

  return (
    <form onSubmit={handleRegisterSubmit} className="space-y-4">
      <div className="text-xs text-stone-400">
        Cadastre um novo usuário ou investigador para participar da mesa.
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-[#86a68f] mb-1">
            Nome do Usuário / Jogador: *
          </label>
          <input
            type="text"
            required
            placeholder="Ex: Arthur Hastings"
            value={regUsername}
            onChange={(e) => setRegUsername(e.target.value)}
            className="w-full bg-[#0b120f] border border-[#2c4035] rounded px-3 py-2 text-xs text-[#e1e7e4] focus:outline-none focus:border-[#86a68f]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#86a68f] mb-1">
            Papel na Mesa:
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRegRole('player')}
              className={`p-2.5 rounded border text-left flex items-center space-x-2 transition-all ${
                regRole === 'player'
                  ? 'bg-[#1b3326] border-[#86a68f] text-emerald-300'
                  : 'bg-[#121c17] border-[#223329] text-stone-400 hover:bg-[#16231d]'
              }`}
            >
              <span className="text-base">👤</span>
              <div>
                <div className="text-xs font-bold">Jogador</div>
                <div className="text-[10px] text-stone-400">Acesso à sua ficha e pistas públicas</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRegRole('keeper')}
              className={`p-2.5 rounded border text-left flex items-center space-x-2 transition-all ${
                regRole === 'keeper'
                  ? 'bg-amber-950/40 border-amber-500/80 text-amber-300'
                  : 'bg-[#121c17] border-[#223329] text-stone-400 hover:bg-[#16231d]'
              }`}
            >
              <span className="text-base">👑</span>
              <div>
                <div className="text-xs font-bold">Guardião</div>
                <div className="text-[10px] text-stone-400">Acesso mestre e controle total</div>
              </div>
            </button>
          </div>
        </div>

        {regRole === 'player' && (
          <div>
            <label className="block text-xs font-semibold text-[#86a68f] mb-1">
              Vincular a um Investigador Existente:
            </label>
            <select
              value={regInvestigatorId}
              onChange={(e) => setRegInvestigatorId(e.target.value)}
              className="w-full bg-[#0b120f] border border-[#2c4035] rounded px-3 py-2 text-xs text-[#e1e7e4] focus:outline-none focus:border-[#86a68f]"
            >
              <option value="">-- Nenhum / Criar depois --</option>
              {investigators.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.name} ({inv.occupation || 'Investigador'})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#86a68f] mb-1">
            Senha de Acesso (Opcional):
          </label>
          <input
            type="password"
            placeholder="Deixe em branco para acesso livre"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            className="w-full bg-[#0b120f] border border-[#2c4035] rounded px-3 py-2 text-xs text-[#e1e7e4] focus:outline-none focus:border-[#86a68f]"
          />
          <p className="text-[10px] text-stone-500 mt-1">
            Se deixar em branco, o jogador poderá entrar com 1 clique.
          </p>
        </div>
      </div>

      <div className="pt-2 flex justify-end space-x-2">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded text-xs text-stone-400 hover:text-stone-200"
        >
          Voltar
        </button>
        <button
          type="submit"
          disabled={isLoading || !regUsername.trim()}
          className="bg-[#86a68f] hover:bg-[#9cbfa6] text-[#0f1713] font-bold px-5 py-2 rounded text-xs transition-colors flex items-center space-x-1.5"
        >
          <span>{isLoading ? 'Registrando...' : 'Criar e Entrar'}</span>
          <span>→</span>
        </button>
      </div>
    </form>
  );
};

export default RegisterTab;
