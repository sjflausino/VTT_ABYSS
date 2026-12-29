import React from 'react';
import { useCreatorContext } from '../context';

const StatsAgeStep: React.FC = () => {
  const {
    handleRollAllCharacteristics,
    age,
    handleChangeAge,
    ageBracket,
    eduChecksUsed,
    handleRunEduChecks,
    eduCheckLogs,
    totalAllocatedDeduction,
    ageDeductions,
    setAgeDeductions,
    effectiveStats,
    rawStats,
    setRawStats,
    derived,
    luck,
    luckRollDetails,
  } = useCreatorContext();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#121615] border border-[#1a201e] p-4 rounded">
        <div>
          <h4 className="text-sm font-medium text-[#d0d8d2]">Etapa 1: Gerar os Atributos e Idade</h4>
          <p className="text-xs text-[#8a9990]">
            FOR, CON, DES, APA, POD e Sorte = <code className="text-[#86a68f]">3D6×5</code> | TAM, INT e EDU ={' '}
            <code className="text-[#86a68f]">(2D6+6)×5</code>
          </p>
        </div>
        <button
          type="button"
          onClick={handleRollAllCharacteristics}
          className="px-4 py-2 bg-[#25362a] hover:bg-[#314738] text-[#d0d8d2] border border-[#4a5b51] rounded text-xs font-semibold transition-colors"
        >
          🎲 Rolar Todos os Atributos (Dados)
        </button>
      </div>

      {/* Idade e Modificadores */}
      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs uppercase tracking-wider text-[#8a9990]">Idade (15–90):</label>
            <input
              type="number"
              min={15}
              max={90}
              value={age}
              onChange={(e) => {
                const nextAge = Math.max(15, Math.min(90, Number(e.target.value) || 15));
                handleChangeAge(nextAge);
              }}
              className="w-20 bg-[#0d1110] border border-[#2a302c] rounded px-2 py-1 text-sm text-[#d0d8d2] font-mono"
            />
            <span className="text-xs text-[#86a68f] font-medium">{ageBracket.label}</span>
          </div>

          {ageBracket.eduChecks > 0 && (
            <button
              type="button"
              disabled={eduChecksUsed >= ageBracket.eduChecks}
              onClick={handleRunEduChecks}
              className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                eduChecksUsed >= ageBracket.eduChecks
                  ? 'bg-[#121615] border-[#1a201e] text-[#4a5b51] cursor-not-allowed'
                  : 'bg-[#16201a] border-[#4a5b51] text-[#d0d8d2] hover:bg-[#25362a]'
              }`}
            >
              🎓 Fazer {ageBracket.eduChecks} Verificação(ões) de Melhoria de EDU ({eduChecksUsed}/
              {ageBracket.eduChecks})
            </button>
          )}
        </div>

        {eduCheckLogs.length > 0 && (
          <div className="text-[11px] text-[#86a68f] bg-[#0d1110] p-2 rounded border border-[#1a201e] space-y-0.5 font-mono">
            {eduCheckLogs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        )}

        {/* Penalidades distribuíveis da faixa etária */}
        {ageBracket.deductPool > 0 && (
          <div className="pt-2 border-t border-[#1a201e] space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#a6b1a8]">
                Reduza um total de <strong>{ageBracket.deductPool} pontos</strong> distribuídos entre{' '}
                {ageBracket.deductTargets.map((t) => t.toUpperCase()).join(', ')}:
              </span>
              <span
                className={`font-mono ${
                  totalAllocatedDeduction === ageBracket.deductPool ? 'text-[#86a68f]' : 'text-amber-400'
                }`}
              >
                Distribuído: {totalAllocatedDeduction} / {ageBracket.deductPool}
              </span>
            </div>
            <div className="flex gap-4">
              {ageBracket.deductTargets.map((targetKey) => (
                <label key={targetKey} className="flex items-center gap-2 text-xs text-[#8a9990] uppercase">
                  -{targetKey}:
                  <input
                    type="number"
                    min={0}
                    max={ageBracket.deductPool}
                    value={ageDeductions[targetKey]}
                    onChange={(e) =>
                      setAgeDeductions((prev) => ({
                        ...prev,
                        [targetKey]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-16 bg-[#0d1110] border border-[#2a302c] rounded px-2 py-1 text-xs text-[#d0d8d2] font-mono"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Grid dos 8 Atributos com Total, Metade (1/2) e Quinto (1/5) */}
      <div className="grid grid-cols-4 gap-3">
        {(
          [
            { key: 'str', label: 'FOR (Força)', formula: '3D6×5' },
            { key: 'con', label: 'CON (Constituição)', formula: '3D6×5' },
            { key: 'siz', label: 'TAM (Tamanho)', formula: '(2D6+6)×5' },
            { key: 'dex', label: 'DES (Destreza)', formula: '3D6×5' },
            { key: 'app', label: 'APA (Aparência)', formula: '3D6×5' },
            { key: 'int', label: 'INT (Inteligência)', formula: '(2D6+6)×5' },
            { key: 'pow', label: 'POD (Poder)', formula: '3D6×5' },
            { key: 'edu', label: 'EDU (Educação)', formula: '(2D6+6)×5' },
          ] as const
        ).map(({ key, label, formula }) => {
          const effVal = effectiveStats[key];
          const rawVal = rawStats[key];
          const diff = effVal - rawVal;
          return (
            <div key={key} className="bg-[#16201a] border border-[#25362a] rounded p-3 flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-semibold text-[#d0d8d2]">{label}</span>
                <span className="text-[10px] text-[#5a6b61] font-mono">{formula}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <input
                  type="number"
                  min={5}
                  max={99}
                  step={5}
                  value={rawVal}
                  onChange={(e) =>
                    setRawStats((prev) => ({
                      ...prev,
                      [key]: Math.max(5, Math.min(99, Number(e.target.value) || 5)),
                    }))
                  }
                  className="w-16 bg-[#0d1110] border border-[#2a302c] rounded px-2 py-1 text-base font-serif text-[#d0d8d2]"
                />
                <div className="text-right">
                  <div className="text-lg font-serif text-[#86a68f]">
                    {effVal}%{' '}
                    {diff !== 0 && (
                      <span className="text-[10px] text-amber-400">({diff > 0 ? `+${diff}` : diff})</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#8a9990] font-mono">
                    Difícil {Math.floor(effVal / 2)} | Extremo {Math.floor(effVal / 5)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Atributos Derivados e de Combate */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-[#121615] border border-[#1a201e] p-3 rounded text-center">
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Pontos de Vida</div>
          <div className="text-lg font-mono text-red-400">{derived.hpMax}</div>
          <div className="text-[9px] text-[#5a6b61]">(CON+TAM)÷10</div>
        </div>
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Sanidade Inicial</div>
          <div className="text-lg font-mono text-blue-400">{derived.sanMax}</div>
          <div className="text-[9px] text-[#5a6b61]">Igual ao POD</div>
        </div>
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Pontos de Magia</div>
          <div className="text-lg font-mono text-purple-400">{derived.mpMax}</div>
          <div className="text-[9px] text-[#5a6b61]">POD ÷ 5</div>
        </div>
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Sorte</div>
          <div className="text-lg font-mono text-emerald-400">{luck}</div>
          <div className="text-[9px] text-[#5a6b61] truncate" title={luckRollDetails}>
            {luckRollDetails || '3D6×5'}
          </div>
        </div>
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Movimento (MOV)</div>
          <div className="text-lg font-mono text-[#d0d8d2]">{derived.moveRate}</div>
          <div className="text-[9px] text-[#5a6b61]">FOR/DES vs TAM</div>
        </div>
        <div className="p-2 bg-[#0d1110] rounded border border-[#1a201e]">
          <div className="text-[10px] uppercase text-[#8a9990]">Dano Extra / Corpo</div>
          <div className="text-sm font-mono text-[#d0d8d2] mt-1">
            {derived.damageBonus} / {derived.build}
          </div>
          <div className="text-[9px] text-[#5a6b61]">FOR+TAM={effectiveStats.str + effectiveStats.siz}</div>
        </div>
      </div>
    </div>
  );
};

export default StatsAgeStep;
