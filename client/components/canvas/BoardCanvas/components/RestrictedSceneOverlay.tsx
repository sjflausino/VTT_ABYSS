import React from 'react';
import { Scene } from '../../../../types';

interface RestrictedSceneOverlayProps {
  isKeeper: boolean;
  activeScene: Scene | undefined;
  scenes: Scene[];
  setActiveSceneId: (id: string) => void;
}

const RestrictedSceneOverlay: React.FC<RestrictedSceneOverlayProps> = ({
  isKeeper,
  activeScene,
  scenes,
  setActiveSceneId,
}) => {
  if (isKeeper || activeScene?.visibleToPlayers) return null;

  return (
    <div className="absolute inset-0 z-50 bg-[#070a08]/98 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md bg-[#0e1411] border border-[#24362b] rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#16201a] border border-[#2e4536] flex items-center justify-center text-3xl">
          🔒
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[#e2e8e4] tracking-wide uppercase">
            Cena Restrita pelo Guardião
          </h2>
          <p className="text-xs text-[#73877b] mt-1 leading-relaxed">
            Esta cena ainda está envolta nas sombras. Aguarde a permissão do Guardião ou selecione abaixo uma cena
            já liberada para o grupo.
          </p>
        </div>

        {scenes.filter((s) => s.visibleToPlayers).length > 0 && (
          <div className="w-full pt-3 border-t border-[#1c2821] space-y-2">
            <div className="text-[10px] uppercase tracking-wider font-mono text-[#86a68f]">
              🗺️ Cenas Liberadas para Investigadores:
            </div>
            <div className="flex flex-col gap-1.5">
              {scenes
                .filter((s) => s.visibleToPlayers)
                .map((permitted) => (
                  <button
                    key={permitted.id}
                    type="button"
                    onClick={() => setActiveSceneId(permitted.id)}
                    className="w-full py-2 px-3 rounded-lg bg-[#16231c] hover:bg-[#22362b] border border-[#32523f] text-xs font-medium text-[#d0d8d2] hover:text-white transition-colors flex items-center justify-between"
                  >
                    <span>
                      {permitted.type === 'grid' ? '📐' : '🖼️'} {permitted.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#6ee7b7]">Entrar →</span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestrictedSceneOverlay;
