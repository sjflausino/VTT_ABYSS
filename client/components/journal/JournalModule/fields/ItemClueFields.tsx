import React from 'react';
import { JournalFormState } from '../hooks/useJournalForm';

interface ItemClueFieldsProps {
  form: JournalFormState;
}

const ItemClueFields: React.FC<ItemClueFieldsProps> = ({ form }) => {
  const {
    formItemType,
    setFormItemType,
    formFoundLocation,
    setFormFoundLocation,
    formMechanicalEffect,
    setFormMechanicalEffect,
  } = form;

  return (
    <div className="p-4 bg-[#101819] border border-cyan-900/50 rounded-lg space-y-4">
      <div className="text-xs font-mono uppercase tracking-wider text-cyan-300 flex items-center gap-2">
        <span>🔍</span>
        <span>Detalhes do Item / Pista na Cena</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Classificação</label>
          <select
            value={formItemType}
            onChange={(e) => setFormItemType(e.target.value as 'clue' | 'artifact' | 'weapon' | 'key_item' | 'document')}
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          >
            <option value="clue">🔍 Pista Investigativa</option>
            <option value="key_item">🗝️ Item-Chave de Cena</option>
            <option value="artifact">🏺 Artefato / Relíquia Oculta</option>
            <option value="weapon">🗡️ Arma / Equipamento</option>
            <option value="document">📜 Documento Físico</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-[#8a9990]">Onde está localizado na Cena?</label>
          <input
            type="text"
            value={formFoundLocation}
            onChange={(e) => setFormFoundLocation(e.target.value)}
            placeholder="Ex: Gaveta falsa da escrivaninha, Parede do porão..."
            className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] text-[#8a9990]">Efeito Mecânico / Requisito de Teste (Opcional)</label>
        <input
          type="text"
          value={formMechanicalEffect}
          onChange={(e) => setFormMechanicalEffect(e.target.value)}
          placeholder="Ex: Requer Encontrar Regular; concede +10% em História na Casa Corbitt"
          className="bg-[#0c0f0e] border border-[#252e29] rounded p-2 text-xs text-[#d0d8d2]"
        />
      </div>
    </div>
  );
};

export default ItemClueFields;
