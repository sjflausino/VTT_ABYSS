import React from 'react';

interface RollInputPanelProps {
  customFormula: string;
  setCustomFormula: (v: string) => void;
  handleCustomRoll: (e: React.FormEvent) => void;
  modifierBonus: 'none' | 'bonus' | 'penalty';
  setModifierBonus: (v: 'none' | 'bonus' | 'penalty') => void;
}

const RollInputPanel: React.FC<RollInputPanelProps> = ({
  customFormula,
  setCustomFormula,
  handleCustomRoll,
  modifierBonus,
  setModifierBonus,
}) => {
  return (
    <div className="p-3 bg-[#0c100e] border-t border-[#1c2420] flex flex-col gap-2.5">
      <form onSubmit={handleCustomRoll} className="flex gap-1.5">
        <input
          type="text"
          value={customFormula}
          onChange={(e) => setCustomFormula(e.target.value)}
          placeholder="Fórmula ex: 3d6+2 ou pericia ex: 50"
          className="flex-1 min-w-0 bg-[#141a17] border border-[#25302a] rounded px-2.5 py-1 text-xs text-[#d0d8d2] focus:outline-none focus:border-[#86a68f] font-mono placeholder-[#4a5b51]"
        />
        <button
          type="submit"
          className="px-2.5 py-1 bg-[#233128] hover:bg-[#314438] border border-[#3b4f42] text-xs text-[#d0d8d2] hover:text-white rounded font-medium transition-colors shrink-0"
          title="Rolar rápido no chat"
        >
          Rolar
        </button>
      </form>

      {/* Modificadores CoC 7E: Dado de Bônus / Penalidade */}
      <div className="flex items-center justify-between text-[11px] text-[#8a9990] pt-0.5">
        <span>CoC 7E d100:</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setModifierBonus(modifierBonus === 'bonus' ? 'none' : 'bonus')}
            className={`px-2 py-0.5 rounded border text-[10px] font-mono transition-colors ${
              modifierBonus === 'bonus'
                ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7]'
                : 'bg-[#141a17] border-[#222b26] text-[#6b7b71] hover:text-[#a6b1a8]'
            }`}
            title="Dado de Bônus (+1B): joga 2 dados de dezenas e escolhe o menor ao rolar"
          >
            +1 Bônus
          </button>
          <button
            type="button"
            onClick={() => setModifierBonus(modifierBonus === 'penalty' ? 'none' : 'penalty')}
            className={`px-2 py-0.5 rounded border text-[10px] font-mono transition-colors ${
              modifierBonus === 'penalty'
                ? 'bg-red-950/70 border-red-700 text-red-300'
                : 'bg-[#141a17] border-[#222b26] text-[#6b7b71] hover:text-[#a6b1a8]'
            }`}
            title="Dado de Penalidade (+1P): joga 2 dados de dezenas e escolhe o maior ao rolar"
          >
            +1 Penalidade
          </button>
        </div>
      </div>
    </div>
  );
};

export default RollInputPanel;
