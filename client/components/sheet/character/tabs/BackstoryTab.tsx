import React from 'react';
import { Investigator } from '../../../../types';

interface BackstoryTabProps {
  investigator: Investigator;
}

const BackstoryTab: React.FC<BackstoryTabProps> = ({ investigator }) => {
  return (
    <div className="space-y-4">
      {/* Finanças */}
      {investigator.finances && (
        <div className="grid grid-cols-3 gap-2 text-center bg-[#121615] border border-[#1a201e] p-3 rounded">
          <div>
            <div className="text-[10px] uppercase text-[#5a6b61]">Nível de Gastos</div>
            <div className="text-sm font-mono text-[#86a68f]">{investigator.finances.spendingLevel}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[#5a6b61]">Dinheiro em Mãos</div>
            <div className="text-sm font-mono text-[#d0d8d2]">{investigator.finances.cash}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-[#5a6b61]">Patrimônio</div>
            <div className="text-sm font-mono text-[#d0d8d2]">{investigator.finances.assets}</div>
          </div>
        </div>
      )}

      {/* Antecedentes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(
          [
            { key: 'personalDescription', label: 'Descrição Pessoal' },
            { key: 'ideologyBeliefs', label: 'Ideologia / Crenças' },
            { key: 'significantPeople', label: 'Pessoas Significativas' },
            { key: 'meaningfulLocations', label: 'Locais Importantes' },
            { key: 'treasuredPossessions', label: 'Pertences Queridos' },
            { key: 'traits', label: 'Características' },
          ] as const
        ).map(({ key, label }) => {
          const isKey = investigator.backstory?.keyConnection === key;
          const text = investigator.backstory?.[key] || '—';
          return (
            <div
              key={key}
              className={`p-3 rounded border ${
                isKey ? 'bg-[#16201a] border-[#86a68f]' : 'bg-[#121615] border-[#1a201e]'
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-[#8a9990] mb-1">
                {label} {isKey && <strong className="text-[#86a68f]">* (Conexão-Chave)</strong>}
              </div>
              <p className="text-xs text-[#d0d8d2]">{text}</p>
            </div>
          );
        })}
      </div>

      {/* Equipamentos */}
      <div className="p-3 bg-[#121615] border border-[#1a201e] rounded">
        <div className="text-[10px] uppercase tracking-wider text-[#8a9990] mb-2">
          Equipamentos e Pertences
        </div>
        {investigator.equipment && investigator.equipment.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {investigator.equipment.map((item, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#d0d8d2]"
              >
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5a6b61] italic">Nenhum equipamento registrado.</p>
        )}
      </div>
    </div>
  );
};

export default BackstoryTab;
