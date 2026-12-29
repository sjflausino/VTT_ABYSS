import React from 'react';
import { useWorldStore } from '../../../store/worldStore';
import { Investigator } from '../../../types';
import { STEP_TITLES } from './constants';
import { CreatorContext } from './context';
import { useCreatorDraft } from './hooks/useCreatorDraft';
import { useCreatorDerived } from './hooks/useCreatorDerived';
import { useCreatorSubmit } from './hooks/useCreatorSubmit';
import CreatorStepper from './CreatorStepper';
import StatsAgeStep from './steps/StatsAgeStep';
import OccupationStep from './steps/OccupationStep';
import SkillsStep from './steps/SkillsStep';
import BackstoryStep from './steps/BackstoryStep';
import FinanceEquipmentStep from './steps/FinanceEquipmentStep';

interface InvestigatorCreatorProps {
  onClose: () => void;
  onCreated: (investigator: Investigator) => void;
}

const InvestigatorCreator: React.FC<InvestigatorCreatorProps> = ({ onClose, onCreated }) => {
  const activeWorld = useWorldStore((state) => state.activeWorld);

  const draft = useCreatorDraft(activeWorld);
  const derivedState = useCreatorDerived(draft);
  const { handleFinish } = useCreatorSubmit({ draft, derivedState, onCreated });

  const { step, setStep, selectedEra, setSelectedEra } = draft;

  const contextValue = {
    ...draft,
    ...derivedState,
    handleFinish,
    onClose,
  };

  return (
    <CreatorContext.Provider value={contextValue}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] max-w-[95vw] max-h-[90vh] bg-[#0d1110] border border-[#2a302c] rounded-md shadow-2xl flex flex-col z-50 overflow-hidden font-sans">
        {/* Header */}
        <div className="h-14 bg-[#121615] border-b border-[#1a201e] flex items-center justify-between px-6 shrink-0">
          <div>
            <h3 className="text-base font-serif text-[#d0d8d2] tracking-wide">
              CRIAÇÃO DE INVESTIGADOR — CHAMADO DE CTHULHU 7ª EDIÇÃO
            </h3>
            <p className="text-[11px] text-[#5a6b61]">Capítulo 3: Criando Investigadores (Etapas 1 a 5)</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#0a0c0a] p-1 rounded border border-[#1a201e] text-[11px]">
              <button
                type="button"
                onClick={() => setSelectedEra('1920s')}
                className={`px-2.5 py-0.5 rounded transition-colors ${
                  selectedEra === '1920s' ? 'bg-[#25362a] text-[#d0d8d2] font-semibold' : 'text-[#5a6b61]'
                }`}
              >
                🏛️ Era 1920s
              </button>
              <button
                type="button"
                onClick={() => setSelectedEra('modern')}
                className={`px-2.5 py-0.5 rounded transition-colors ${
                  selectedEra === 'modern' ? 'bg-[#25362a] text-[#d0d8d2] font-semibold' : 'text-[#5a6b61]'
                }`}
              >
                💻 Era Moderna
              </button>
            </div>
            <button onClick={onClose} className="text-[#5a6b61] hover:text-red-500 transition-colors text-2xl leading-none">
              ×
            </button>
          </div>
        </div>

        {/* Stepper */}
        <CreatorStepper />

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          {/* ETAPA 1: GERAR ATRIBUTOS & IDADE */}
          {step === 0 && <StatsAgeStep />}

          {/* ETAPA 2: DETERMINAR A OCUPAÇÃO */}
          {step === 1 && <OccupationStep />}

          {/* ETAPA 3: PERÍCIAS OCUPACIONAIS E DE INTERESSES PESSOAIS */}
          {step === 2 && <SkillsStep />}

          {/* ETAPA 4: CRIAR OS ANTECEDENTES & DADOS PESSOAIS */}
          {step === 3 && <BackstoryStep />}

          {/* ETAPA 5: FINANÇAS, EQUIPAMENTOS E COMPANHEIROS */}
          {step === 4 && <FinanceEquipmentStep />}
        </div>

        {/* Footer Navigation */}
        <div className="h-14 bg-[#121615] border-t border-[#1a201e] px-6 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep(step - 1) : onClose())}
            className="px-4 py-1.5 rounded border border-[#2a302c] text-xs text-[#8a9990] hover:text-[#d0d8d2]"
          >
            {step > 0 ? '← Etapa Anterior' : 'Cancelar'}
          </button>

          <div className="flex gap-2">
            {step < STEP_TITLES.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-1.5 rounded bg-[#25362a] hover:bg-[#314738] text-[#d0d8d2] border border-[#4a5b51] text-xs font-semibold transition-colors"
              >
                Próxima Etapa →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-5 py-1.5 rounded bg-[#86a68f] hover:bg-[#9bbba4] text-[#0d1110] text-xs font-bold transition-colors"
              >
                ✓ Concluir & Salvar Investigador
              </button>
            )}
          </div>
        </div>
      </div>
    </CreatorContext.Provider>
  );
};

export default InvestigatorCreator;
