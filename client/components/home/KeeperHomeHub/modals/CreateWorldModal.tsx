import React from 'react';

interface CreateWorldModalProps {
  isOpen: boolean;
  isLoading: boolean;
  newName: string;
  setNewName: (v: string) => void;
  newEra: string;
  setNewEra: (v: string) => void;
  newSessionLabel: string;
  setNewSessionLabel: (v: string) => void;
  newInGameDate: string;
  setNewInGameDate: (v: string) => void;
  newDescription: string;
  setNewDescription: (v: string) => void;
  newSeedStarter: boolean;
  setNewSeedStarter: (v: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const CreateWorldModal: React.FC<CreateWorldModalProps> = ({
  isOpen,
  isLoading,
  newName,
  setNewName,
  newEra,
  setNewEra,
  newSessionLabel,
  setNewSessionLabel,
  newInGameDate,
  setNewInGameDate,
  newDescription,
  setNewDescription,
  newSeedStarter,
  setNewSeedStarter,
  onSubmit,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#0e1411] border border-[#2d4234] rounded-xl p-6 shadow-2xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-[#1d2b22] pb-3">
          <div>
            <h3 className="text-base font-serif font-bold text-[#e2e8e4]">
              ➕ Criar Nova História / Mesa (Banco SQLite Isolado)
            </h3>
            <p className="text-[11px] text-[#6b7d72]">
              Um novo arquivo <code>.db</code> independente será criado em <code>worlds/</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6b7d72] hover:text-white text-lg"
          >
            ×
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Nome da História / Campanha *</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Máscaras de Nyarlathotep, Sombras sobre Innsmouth..."
              className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-3 py-2 text-sm text-[#e2e8e4]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#8a9990] font-semibold mb-1">Era / Sistema</label>
              <select
                value={newEra}
                onChange={(e) => setNewEra(e.target.value)}
                className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-2.5 py-2 text-xs text-[#e2e8e4]"
              >
                <option value="Call of Cthulhu 7E • 1920s">CoC 7E • Anos 1920</option>
                <option value="Call of Cthulhu 7E • Moderno">CoC 7E • Era Moderna</option>
                <option value="Pulp Cthulhu • 1930s">Pulp Cthulhu • 1930s</option>
                <option value="Cthulhu by Gaslight • 1890s">Gaslight • 1890s</option>
              </select>
            </div>

            <div>
              <label className="block text-[#8a9990] font-semibold mb-1">Sessão Inicial</label>
              <input
                type="text"
                value={newSessionLabel}
                onChange={(e) => setNewSessionLabel(e.target.value)}
                className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-2.5 py-2 text-xs text-[#e2e8e4]"
              />
            </div>

            <div>
              <label className="block text-[#8a9990] font-semibold mb-1">Data no Jogo</label>
              <input
                type="text"
                value={newInGameDate}
                onChange={(e) => setNewInGameDate(e.target.value)}
                placeholder="Ex: 15 de Março de 1925"
                className="w-full bg-[#090d0b] border border-[#223328] rounded-lg px-2.5 py-2 text-xs text-[#e2e8e4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Sinopse / Descrição da Mesa</label>
            <textarea
              rows={2}
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Resumo da investigação ou anotações gerais da campanha..."
              className="w-full bg-[#090d0b] border border-[#223328] rounded-lg p-2.5 text-xs text-[#e2e8e4] resize-none"
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#131c17] border border-[#223328] cursor-pointer">
            <input
              type="checkbox"
              checked={newSeedStarter}
              onChange={(e) => setNewSeedStarter(e.target.checked)}
              className="rounded accent-[#3fa35e]"
            />
            <div>
              <div className="font-semibold text-[#d0d8d2]">
                Incluir dados iniciais de exemplo (Investigadores, Mapas e NPCs da Casa Corbitt)
              </div>
              <div className="text-[11px] text-[#6b7d72]">
                Desmarque para criar um banco de dados 100% limpo para começar uma história do zero.
              </div>
            </div>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-[#1d2b22]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-[#8a9990] hover:text-white"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-5 py-2 rounded-lg bg-[#25362a] hover:bg-[#314738] border border-[#3fa35e] text-white font-semibold"
          >
            Criar Banco .db & Iniciar Mesa →
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateWorldModal;
