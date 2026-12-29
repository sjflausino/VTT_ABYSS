import React from 'react';
import { useCreatorContext } from '../context';

const FinanceEquipmentStep: React.FC = () => {
  const {
    finances,
    equipment,
    setEquipment,
    newEquipmentItem,
    setNewEquipmentItem,
    fellowInvestigators,
    setFellowInvestigators,
  } = useCreatorContext();

  return (
    <div className="space-y-4">
      {/* Finanças */}
      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded space-y-3">
        <h4 className="text-sm font-medium text-[#d0d8d2]">
          Determinar as Finanças (Baseado no Nível de Crédito: {finances.creditRating}%)
        </h4>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 bg-[#0d1110] rounded border border-[#1a201e]">
            <div className="text-[10px] uppercase text-[#8a9990]">Nível de Gastos</div>
            <div className="text-base font-mono text-[#86a68f]">{finances.spendingLevel}</div>
          </div>
          <div className="p-3 bg-[#0d1110] rounded border border-[#1a201e]">
            <div className="text-[10px] uppercase text-[#8a9990]">Dinheiro em Mãos</div>
            <div className="text-base font-mono text-[#d0d8d2]">{finances.cash}</div>
          </div>
          <div className="p-3 bg-[#0d1110] rounded border border-[#1a201e]">
            <div className="text-[10px] uppercase text-[#8a9990]">Patrimônio</div>
            <div className="text-base font-mono text-[#d0d8d2]">{finances.assets}</div>
          </div>
        </div>
      </div>

      {/* Equipamentos e Pertences */}
      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded space-y-3">
        <h4 className="text-sm font-medium text-[#d0d8d2]">Equipamentos, Armas e Pertences</h4>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Adicionar item ou arma..."
            value={newEquipmentItem}
            onChange={(e) => setNewEquipmentItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newEquipmentItem.trim()) {
                e.preventDefault();
                setEquipment((prev) => [...prev, newEquipmentItem.trim()]);
                setNewEquipmentItem('');
              }
            }}
            className="flex-1 bg-[#0d1110] border border-[#2a302c] rounded px-3 py-1.5 text-xs text-[#d0d8d2]"
          />
          <button
            type="button"
            onClick={() => {
              if (newEquipmentItem.trim()) {
                setEquipment((prev) => [...prev, newEquipmentItem.trim()]);
                setNewEquipmentItem('');
              }
            }}
            className="px-3 py-1.5 bg-[#25362a] text-[#d0d8d2] rounded text-xs"
          >
            + Adicionar
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {equipment.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#16201a] border border-[#25362a] text-xs text-[#d0d8d2]"
            >
              {item}
              <button
                type="button"
                onClick={() => setEquipment((prev) => prev.filter((_, i) => i !== idx))}
                className="text-[#5a6b61] hover:text-red-400"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Companheiros Investigadores */}
      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded space-y-2">
        <h4 className="text-sm font-medium text-[#d0d8d2]">Seus Companheiros Investigadores</h4>
        <input
          type="text"
          value={fellowInvestigators}
          onChange={(e) => setFellowInvestigators(e.target.value)}
          className="w-full bg-[#0d1110] border border-[#2a302c] rounded p-2 text-xs text-[#d0d8d2]"
        />
      </div>
    </div>
  );
};

export default FinanceEquipmentStep;
