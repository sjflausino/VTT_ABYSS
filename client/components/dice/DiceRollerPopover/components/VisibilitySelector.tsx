import React from 'react';
import { VisibilityMode } from '../hooks/useDiceRoller';

interface VisibilitySelectorProps {
  visibility: VisibilityMode;
  setVisibility: (v: VisibilityMode) => void;
}

const VisibilitySelector: React.FC<VisibilitySelectorProps> = ({ visibility, setVisibility }) => {
  return (
    <div className="p-3 border-b border-[#1c2420]">
      <div className="flex bg-[#0a0d0c] p-1 rounded-lg border border-[#1a201d]">
        <button
          onClick={() => setVisibility('todos')}
          className={`flex-1 py-1 rounded text-xs font-medium transition-all ${
            visibility === 'todos'
              ? 'bg-[#232c27] text-white border border-[#3b4740] shadow-sm'
              : 'text-[#6b7b71] hover:text-[#a6b1a8]'
          }`}
        >
          Todos
        </button>
        <button
          onClick={() => setVisibility('dm')}
          className={`flex-1 py-1 rounded text-xs font-medium transition-all ${
            visibility === 'dm'
              ? 'bg-[#232c27] text-white border border-[#3b4740] shadow-sm'
              : 'text-[#6b7b71] hover:text-[#a6b1a8]'
          }`}
        >
          DM
        </button>
        <button
          onClick={() => setVisibility('segredo')}
          className={`flex-1 py-1 rounded text-xs font-medium transition-all ${
            visibility === 'segredo'
              ? 'bg-[#232c27] text-white border border-[#3b4740] shadow-sm'
              : 'text-[#6b7b71] hover:text-[#a6b1a8]'
          }`}
        >
          Segredo
        </button>
      </div>
    </div>
  );
};

export default VisibilitySelector;
