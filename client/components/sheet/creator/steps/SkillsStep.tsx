import React from 'react';
import { getSkillBase } from '../../../../utils/coc7eRules';
import { useCreatorContext } from '../context';

const SkillsStep: React.FC = () => {
  const {
    spentOccPoints,
    maxOccPoints,
    selectedOccupation,
    spentPersPoints,
    maxPersPoints,
    handleAutoDistributeSkills,
    eraSkills,
    effectiveStats,
    occAllocations,
    persAllocations,
    setOccAllocations,
    setPersAllocations,
  } = useCreatorContext();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#121615] border border-[#1a201e] p-4 rounded">
        <div className="space-y-1">
          <h4 className="text-sm font-medium text-[#d0d8d2]">
            Etapa 3: Distribuir Pontos Ocupacionais e Interesses Pessoais
          </h4>
          <div className="flex gap-6 text-xs font-mono">
            <span className={spentOccPoints > maxOccPoints ? 'text-red-400' : 'text-[#86a68f]'}>
              Ocupacionais ({selectedOccupation.formulaLabel}): {spentOccPoints} / {maxOccPoints}
            </span>
            <span className={spentPersPoints > maxPersPoints ? 'text-red-400' : 'text-blue-400'}>
              Interesses Pessoais (INT×2): {spentPersPoints} / {maxPersPoints}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAutoDistributeSkills}
          className="px-3 py-1.5 bg-[#25362a] hover:bg-[#314738] text-[#d0d8d2] border border-[#4a5b51] rounded text-xs font-medium transition-colors"
        >
          ⚡ Distribuir Automaticamente
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {eraSkills.map((skillDef) => {
          const isOcc = selectedOccupation.skills.includes(skillDef.name);
          const base = getSkillBase(skillDef.name, effectiveStats);
          const occVal = occAllocations[skillDef.name] || 0;
          const persVal = persAllocations[skillDef.name] || 0;
          const total = Math.min(99, base + occVal + persVal);

          return (
            <div
              key={skillDef.name}
              className={`flex items-center justify-between px-3 py-2 rounded border text-xs ${
                isOcc ? 'bg-[#16201a] border-[#25362a]' : 'bg-[#121615] border-[#1a201e]'
              }`}
            >
              <div className="min-w-0 flex-1 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#d0d8d2] font-medium truncate">{skillDef.name}</span>
                  {isOcc && (
                    <span className="text-[9px] uppercase px-1.5 py-0.2 bg-[#25362a] text-[#86a68f] rounded">
                      Ocup.
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#5a6b61] font-mono">
                  Base {base}% → Total {total}% ({Math.floor(total / 2)}/{Math.floor(total / 5)})
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0 font-mono">
                {isOcc && (
                  <label className="flex flex-col items-center text-[9px] text-[#86a68f]">
                    Ocup
                    <input
                      type="number"
                      min={skillDef.name === 'Nível de Crédito' ? selectedOccupation.creditMin : 0}
                      max={skillDef.name === 'Nível de Crédito' ? selectedOccupation.creditMax : 99}
                      step={5}
                      value={occVal}
                      onChange={(e) => {
                        const v = Math.max(0, Number(e.target.value) || 0);
                        setOccAllocations((prev) => ({ ...prev, [skillDef.name]: v }));
                      }}
                      className="w-14 bg-[#0d1110] border border-[#25362a] rounded px-1.5 py-0.5 text-xs text-[#d0d8d2]"
                    />
                  </label>
                )}
                <label className="flex flex-col items-center text-[9px] text-blue-400">
                  Pess
                  <input
                    type="number"
                    min={0}
                    max={99}
                    step={5}
                    value={persVal}
                    onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      setPersAllocations((prev) => ({ ...prev, [skillDef.name]: v }));
                    }}
                    className="w-14 bg-[#0d1110] border border-[#1a201e] rounded px-1.5 py-0.5 text-xs text-[#d0d8d2]"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SkillsStep;
