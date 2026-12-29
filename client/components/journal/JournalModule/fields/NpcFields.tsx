import React from 'react';
import { JournalFormState } from '../hooks/useJournalForm';

interface NpcFieldsProps {
  form: JournalFormState;
}

const NpcFields: React.FC<NpcFieldsProps> = ({ form }) => {
  const {
    formNpcRole,
    setFormNpcRole,
    formNpcAttitude,
    setFormNpcAttitude,
    formNpcHp,
    setFormNpcHp,
    formNpcHpMax,
    setFormNpcHpMax,
    formNpcSanLoss,
    setFormNpcSanLoss,
    formNpcCombat,
    setFormNpcCombat,
    formNpcSkills,
    setFormNpcSkills,
  } = form;

  return (
    <div className="p-4 bg-[#141215] border border-rose-900/50 rounded-lg space-y-4">
      <div className="text-xs font-mono uppercase tracking-wider text-rose-300 flex items-center gap-2">
        <span>👤</span>
        <span>Estatísticas e Papel do NPC (Call of Cthulhu 7e)</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Ocupação / Papel na Cena</label>
          <input
            type="text"
            value={formNpcRole}
            onChange={(e) => setFormNpcRole(e.target.value)}
            placeholder="Ex: Vizinho Curioso, Cultista..."
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Atitude Inicial</label>
          <select
            value={formNpcAttitude}
            onChange={(e) => setFormNpcAttitude(e.target.value as 'friendly' | 'neutral' | 'hostile' | 'unknown')}
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          >
            <option value="friendly">🟢 Amigável / Aliado</option>
            <option value="neutral">🟡 Neutro / Cauteloso</option>
            <option value="hostile">🔴 Hostil / Ameaça</option>
            <option value="unknown">🟣 Desconhecido / Misterioso</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#8a9990]">Pontos de Vida</label>
            <input
              type="number"
              min={0}
              max={200}
              value={formNpcHp}
              onChange={(e) => {
                const val = Number(e.target.value) || 0;
                setFormNpcHp(val);
                setFormNpcHpMax(Math.max(val, formNpcHpMax));
              }}
              className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2] font-mono"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#8a9990]">Perda de SAN</label>
            <input
              type="text"
              value={formNpcSanLoss}
              onChange={(e) => setFormNpcSanLoss(e.target.value)}
              placeholder="0 / 1D6"
              className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2] font-mono"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Ataques & Combate</label>
          <input
            type="text"
            value={formNpcCombat}
            onChange={(e) => setFormNpcCombat(e.target.value)}
            placeholder="Ex: Revólver .38 45% (1D10), Esquivar 30%"
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Perícias Relevantes</label>
          <input
            type="text"
            value={formNpcSkills}
            onChange={(e) => setFormNpcSkills(e.target.value)}
            placeholder="Ex: Psicologia 50%, Ocultismo 65%, Lábia 45%"
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          />
        </div>
      </div>
    </div>
  );
};

export default NpcFields;
