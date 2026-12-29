import React from 'react';
import { useCreatorContext } from '../context';

const BackstoryStep: React.FC = () => {
  const {
    name,
    setName,
    gender,
    setGender,
    residence,
    setResidence,
    birthplace,
    setBirthplace,
    backstory,
    setBackstory,
  } = useCreatorContext();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121615] border border-[#1a201e] p-4 rounded">
        <label className="flex flex-col gap-1 text-xs text-[#8a9990]">
          Nome do Investigador
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-[#0d1110] border border-[#2a302c] rounded p-2 text-sm text-[#d0d8d2]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#8a9990]">
          Gênero / Pronomes
          <input
            type="text"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="bg-[#0d1110] border border-[#2a302c] rounded p-2 text-sm text-[#d0d8d2]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#8a9990]">
          Residência Atual
          <input
            type="text"
            value={residence}
            onChange={(e) => setResidence(e.target.value)}
            className="bg-[#0d1110] border border-[#2a302c] rounded p-2 text-sm text-[#d0d8d2]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[#8a9990]">
          Local de Nascimento (Onde cresceu)
          <input
            type="text"
            value={birthplace}
            onChange={(e) => setBirthplace(e.target.value)}
            className="bg-[#0d1110] border border-[#2a302c] rounded p-2 text-sm text-[#d0d8d2]"
          />
        </label>
      </div>

      <div className="bg-[#121615] border border-[#1a201e] p-4 rounded space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-medium text-[#d0d8d2]">
            Etapa 4: Antecedentes (Marque com ★ sua Conexão-Chave)
          </h4>
        </div>

        {(
          [
            { key: 'personalDescription', label: 'Descrição Pessoal' },
            { key: 'ideologyBeliefs', label: 'Ideologia / Crenças' },
            { key: 'significantPeople', label: 'Pessoas Significativas' },
            { key: 'meaningfulLocations', label: 'Locais Importantes' },
            { key: 'treasuredPossessions', label: 'Pertences Queridos' },
            { key: 'traits', label: 'Características / Traços' },
          ] as const
        ).map(({ key, label }) => {
          const isKeyConn = backstory.keyConnection === key;
          return (
            <div key={key} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-[#a6b1a8] font-medium">
                  {label} {isKeyConn && <strong className="text-[#86a68f]">* (Conexão-Chave)</strong>}
                </span>
                <button
                  type="button"
                  onClick={() => setBackstory((prev) => ({ ...prev, keyConnection: key }))}
                  className={`text-[11px] px-2 py-0.5 rounded border ${
                    isKeyConn
                      ? 'bg-[#25362a] border-[#86a68f] text-[#d0d8d2]'
                      : 'border-[#2a302c] text-[#5a6b61] hover:text-[#a6b1a8]'
                  }`}
                >
                  ★ Conexão-Chave
                </button>
              </div>
              <textarea
                rows={2}
                value={backstory[key]}
                onChange={(e) => setBackstory((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full bg-[#0d1110] border border-[#2a302c] rounded p-2 text-xs text-[#d0d8d2] resize-none"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BackstoryStep;
