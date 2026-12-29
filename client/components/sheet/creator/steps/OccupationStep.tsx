import React from 'react';
import { OCCUPATIONS } from '../../../../utils/coc7eRules';
import { useCreatorContext } from '../context';

const OccupationStep: React.FC = () => {
  const { selectedOccupationId, handleSelectOccupation, effectiveStats } = useCreatorContext();

  return (
    <div className="space-y-4">
      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded">
        <h4 className="text-sm font-medium text-[#d0d8d2]">Etapa 2: Determinar a Ocupação</h4>
        <p className="text-xs text-[#8a9990]">
          Escolha a ocupação do seu investigador. Ela define a fórmula de Pontos de Perícias Ocupacionais, a faixa
          de Nível de Crédito e as 8 perícias de carreira.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {OCCUPATIONS.map((occ) => {
          const isSelected = occ.id === selectedOccupationId;
          const pts = occ.calculatePoints(effectiveStats);
          return (
            <div
              key={occ.id}
              onClick={() => handleSelectOccupation(occ.id)}
              className={`p-4 rounded border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[#16201a] border-[#86a68f] shadow-lg'
                  : 'bg-[#121615] border-[#1a201e] hover:border-[#4a5b51]'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h5 className="text-sm font-serif text-[#d0d8d2]">{occ.name}</h5>
                <span className="text-xs font-mono text-[#86a68f] bg-[#0d1110] px-2 py-0.5 rounded border border-[#25362a]">
                  {pts} pts ({occ.formulaLabel})
                </span>
              </div>
              <p className="text-xs text-[#8a9990] mb-3">{occ.description}</p>
              <div className="text-[11px] text-[#5a6b61] space-y-1">
                <div>
                  <strong className="text-[#a6b1a8]">Nível de Crédito:</strong> {occ.creditMin}% a {occ.creditMax}%
                </div>
                <div>
                  <strong className="text-[#a6b1a8]">Perícias:</strong> {occ.skills.join(', ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OccupationStep;
