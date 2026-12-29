import React from 'react';
import { Investigator } from '../../../../types';
import { getSkillBase } from '../../../../utils/coc7eRules';

interface SkillsTabProps {
  investigator: Investigator;
  c: Investigator['characteristics'];
  eraSkills: ReturnType<typeof import('../../../../utils/coc7eRules').getSkillsForEra>;
  canEdit: boolean;
  handleRollCheck: (label: string, target: number) => void;
}

const SkillsTab: React.FC<SkillsTabProps> = ({
  investigator,
  c,
  eraSkills,
  canEdit,
  handleRollCheck,
}) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-xs uppercase tracking-widest text-[#5a6b61]">
          Perícias do Investigador {canEdit ? '(Clique para rolar 1D100)' : '(Modo Observador - Apenas Leitura)'}
        </h4>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#4a5b51]">Total (½ / ⅕)</span>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {eraSkills.map((def) => {
          const val = investigator.skills?.[def.name] ?? getSkillBase(def.name, c);
          return (
            <button
              key={def.name}
              type="button"
              disabled={!canEdit}
              onClick={() => canEdit && handleRollCheck(def.name, val)}
              title={
                canEdit
                  ? `Rolar teste de ${def.name} (${val}%)`
                  : `Modo Observador: rolagem restrita ao proprietário`
              }
              className={`flex items-center justify-between px-3 py-2 rounded border text-left transition-colors ${
                canEdit
                  ? 'bg-[#121615] hover:bg-[#16201a] border-[#1a201e] hover:border-[#4a5b51] cursor-pointer'
                  : 'bg-[#101412] border-[#161c19] cursor-default opacity-75'
              }`}
            >
              <span className="text-xs text-[#d0d8d2] truncate pr-2">{def.name}</span>
              <span className="text-xs font-mono text-[#86a68f] shrink-0">
                {val}%{' '}
                <span className="text-[10px] text-[#5a6b61]">
                  ({Math.floor(val / 2)}/{Math.floor(val / 5)})
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SkillsTab;
