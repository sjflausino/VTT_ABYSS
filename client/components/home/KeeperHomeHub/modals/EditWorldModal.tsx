import React from 'react';
import { WorldInfo } from '../../../../store/worldStore';

interface EditWorldModalProps {
  editingWorld: WorldInfo | null;
  setEditingWorld: React.Dispatch<React.SetStateAction<WorldInfo | null>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const EditWorldModal: React.FC<EditWorldModalProps> = ({
  editingWorld,
  setEditingWorld,
  onSubmit,
  onClose,
}) => {
  if (!editingWorld) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0e1411] border border-[#2d4234] rounded-xl p-6 shadow-2xl space-y-4 text-xs"
      >
        <h3 className="text-base font-serif font-bold text-[#e2e8e4] border-b border-[#1d2b22] pb-2">
          ✏️ Editar História: {editingWorld.name}
        </h3>

        <div className="space-y-3">
          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Nome da História</label>
            <input
              type="text"
              required
              value={editingWorld.name}
              onChange={(e) => setEditingWorld({ ...editingWorld, name: e.target.value })}
              className="w-full bg-[#090d0b] border border-[#223328] rounded px-3 py-2 text-sm text-[#e2e8e4]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[#8a9990] font-semibold mb-1">Sessão Atual</label>
              <input
                type="text"
                value={editingWorld.sessionLabel}
                onChange={(e) => setEditingWorld({ ...editingWorld, sessionLabel: e.target.value })}
                className="w-full bg-[#090d0b] border border-[#223328] rounded px-2.5 py-1.5 text-xs text-[#e2e8e4]"
              />
            </div>
            <div>
              <label className="block text-[#8a9990] font-semibold mb-1">Data no Jogo</label>
              <input
                type="text"
                value={editingWorld.inGameDate}
                onChange={(e) => setEditingWorld({ ...editingWorld, inGameDate: e.target.value })}
                className="w-full bg-[#090d0b] border border-[#223328] rounded px-2.5 py-1.5 text-xs text-[#e2e8e4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Era / Ambientação</label>
            <input
              type="text"
              value={editingWorld.era}
              onChange={(e) => setEditingWorld({ ...editingWorld, era: e.target.value })}
              className="w-full bg-[#090d0b] border border-[#223328] rounded px-2.5 py-1.5 text-xs text-[#e2e8e4]"
            />
          </div>

          <div>
            <label className="block text-[#8a9990] font-semibold mb-1">Descrição</label>
            <textarea
              rows={2}
              value={editingWorld.description}
              onChange={(e) => setEditingWorld({ ...editingWorld, description: e.target.value })}
              className="w-full bg-[#090d0b] border border-[#223328] rounded p-2 text-xs text-[#e2e8e4] resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded text-[#8a9990]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-[#25362a] border border-[#3fa35e] text-white font-semibold"
          >
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditWorldModal;
