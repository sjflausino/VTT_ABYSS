import React from 'react';
import { useDiceRoller } from './hooks/useDiceRoller';
import VisibilitySelector from './components/VisibilitySelector';
import DiceMatrix from './components/DiceMatrix';
import RollInputPanel from './components/RollInputPanel';

export { DICE_CONFIG } from './constants';

interface DiceRollerPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  anchorPosition?: 'right' | 'left' | 'center';
  isRightSidebarOpen?: boolean;
  isLeftSidebarOpen?: boolean;
}

const DiceRollerPopover: React.FC<DiceRollerPopoverProps> = ({
  isOpen,
  onClose,
  isRightSidebarOpen = true,
}) => {
  const state = useDiceRoller();

  if (!isOpen) return null;

  return (
    <div
      className={`absolute top-6 z-40 transition-all duration-300 ${
        isRightSidebarOpen ? 'right-[384px]' : 'right-[54px]'
      }`}
    >
      <div className="w-[330px] bg-[#111413]/95 border border-[#242c28] rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-md text-[#d0d8d2] font-sans flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* CABEÇALHO */}
        <div className="px-4 py-3 flex items-center justify-between border-b border-[#1c2420]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-wide text-[#e0e6e2] lowercase">
              rolo de dados
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center text-[#5a6b61] hover:text-[#d0d8d2] hover:bg-[#1a221e] transition-colors text-sm font-light leading-none"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        {/* SELETOR DE VISIBILIDADE (Todos / DM / Segredo) */}
        <VisibilitySelector visibility={state.visibility} setVisibility={state.setVisibility} />

        {/* MATRIZ DE DADOS (D4, D6, D8, D10, D12, D20, D100, Fudge) */}
        <DiceMatrix executeRoll={state.executeRoll} />

        {/* ÚLTIMA ROLAGEM FEEDBACK */}
        {state.lastRollSummary && (
          <div className="px-3 py-1.5 bg-[#0a0d0c]/80 border-t border-[#18201c] text-[11px] font-mono text-[#86a68f] truncate">
            {state.lastRollSummary}
          </div>
        )}

        {/* PAINEL DE ENTRADA COM TEXTBOX & BOTÃO ROLAR (SEMPRE VISÍVEL) */}
        <RollInputPanel
          customFormula={state.customFormula}
          setCustomFormula={state.setCustomFormula}
          handleCustomRoll={state.handleCustomRoll}
          modifierBonus={state.modifierBonus}
          setModifierBonus={state.setModifierBonus}
        />
      </div>
    </div>
  );
};

export default DiceRollerPopover;
