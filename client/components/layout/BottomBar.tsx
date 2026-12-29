import React from 'react';
import { useWorldStore } from '../../store/worldStore';
import { useBoardStore } from '../../store/boardStore';

const BottomBar: React.FC = () => {
  const { activeWorld, setIsHubOpen } = useWorldStore();
  const { scenes, activeSceneId } = useBoardStore();
  const activeScene = scenes.find((s) => s.id === activeSceneId) || scenes[0];

  return (
    <footer className="h-8 shrink-0 bg-[#0d1110] border-t border-[#1a201e] flex items-center justify-between px-4 z-20 text-[10px] text-[#5a6b61]">
      {/* Esquerda: Status do Sistema e Banco Ativo */}
      <div
        onClick={() => setIsHubOpen(true)}
        className="flex items-center gap-2 cursor-pointer hover:text-[#a6b1a8] transition-colors"
        title="Clique para abrir a Página Inicial de Mesas & Bancos SQLite"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#86a68f]"></span>
        <span>
          SQLite Local ({activeWorld?.dbFile || 'abyssal.db'}) • Alterações salvas
        </span>
      </div>

      {/* Centro: Breadcrumb / Path da visualização atual */}
      <div className="hidden sm:block">
        <span>
          {activeWorld?.name || 'The Haunting'} / {activeScene?.name || 'The Corbitt House'}
        </span>
      </div>

      {/* Direita: Controles de Zoom e Atalhos */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <button className="hover:text-[#a6b1a8] transition-colors">-</button>
          <span className="text-[#a6b1a8]">100%</span>
          <button className="hover:text-[#a6b1a8] transition-colors">+</button>
          <button className="ml-1 hover:text-[#a6b1a8] transition-colors">⛶</button>
        </div>

        <div className="w-px h-4 bg-[#1a201e]"></div>

        <div className="flex items-center gap-3">
          <span>
            <strong className="text-[#8a9990]">SPACE</strong> Pan
          </span>
          <span>
            <strong className="text-[#8a9990]">Scroll</strong> to zoom
          </span>
          <span>
            <strong className="text-[#8a9990]">Right-click</strong> for options
          </span>
        </div>
      </div>
    </footer>
  );
};

export default BottomBar;
