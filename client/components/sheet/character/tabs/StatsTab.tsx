import React from 'react';
import { Investigator } from '../../../../types';
import StatBox from '../components/StatBox';

interface StatsTabProps {
  investigator: Investigator;
  c: Investigator['characteristics'];
  canEdit: boolean;
  handleRollCheck: (label: string, target: number) => void;
}

const StatsTab: React.FC<StatsTabProps> = ({ investigator, c, canEdit, handleRollCheck }) => {
  return (
    <>
      {/* Grid de Atributos (Características) */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-xs uppercase tracking-widest text-[#5a6b61]">
            Atributos (Total / Difícil ½ / Extremo ⅕)
          </h4>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#4a5b51]">
              {canEdit ? 'Clique em um atributo para rolar 1D100' : 'Modo Observador'}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <StatBox label="FOR (STR)" value={c.str} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="CON (CON)" value={c.con} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="TAM (SIZ)" value={c.siz} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="DES (DEX)" value={c.dex} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="APA (APP)" value={c.app} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="INT (Ideia)" value={c.int} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="POD (POW)" value={c.pow} onRoll={handleRollCheck} canRoll={canEdit} />
          <StatBox label="EDU (Saber)" value={c.edu} onRoll={handleRollCheck} canRoll={canEdit} />
        </div>
      </div>

      {/* Valores de Combate & Movimento */}
      <div>
        <h4 className="text-xs uppercase tracking-widest text-[#5a6b61] mb-3">
          Atributos Secundários & Combate
        </h4>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="p-2.5 bg-[#121615] border border-[#1a201e] rounded">
            <div className="text-[10px] uppercase text-[#8a9990]">Taxa de Mov. (MOV)</div>
            <div className="text-lg font-mono text-[#d0d8d2] mt-1">{c.moveRate}</div>
          </div>
          <div className="p-2.5 bg-[#121615] border border-[#1a201e] rounded">
            <div className="text-[10px] uppercase text-[#8a9990]">Dano Extra (DX)</div>
            <div className="text-lg font-mono text-[#86a68f] mt-1">
              {investigator.combat?.damageBonus ?? '0'}
            </div>
          </div>
          <div className="p-2.5 bg-[#121615] border border-[#1a201e] rounded">
            <div className="text-[10px] uppercase text-[#8a9990]">Corpo (Build)</div>
            <div className="text-lg font-mono text-[#d0d8d2] mt-1">{investigator.combat?.build ?? 0}</div>
          </div>
          <div
            onClick={() =>
              canEdit &&
              handleRollCheck('Esquivar', investigator.combat?.dodge ?? Math.floor(c.dex / 2))
            }
            className={`p-2.5 rounded transition-colors border ${
              canEdit
                ? 'bg-[#16201a] border-[#25362a] hover:border-[#4a5b51] cursor-pointer'
                : 'bg-[#121615] border-[#1a201e] cursor-default opacity-80'
            }`}
            title={canEdit ? 'Rolar teste de Esquivar' : 'Modo Observador (Apenas Leitura)'}
          >
            <div className="text-[10px] uppercase text-[#8a9990]">Esquivar {canEdit && '🎲'}</div>
            <div className="text-lg font-mono text-[#d0d8d2] mt-1">
              {investigator.combat?.dodge ?? Math.floor(c.dex / 2)}%
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StatsTab;
