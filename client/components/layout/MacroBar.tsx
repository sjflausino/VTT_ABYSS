import React from 'react';

interface MacroBarProps {
  visible: boolean;
}

const MACRO_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const MacroBar: React.FC<MacroBarProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
      {MACRO_KEYS.map((key) => (
        <div
          key={key}
          title={`Macro Slot ${key}`}
          className="w-12 h-12 bg-[#0d1110]/80 border border-[#1a201e] rounded-xl relative hover:border-[#4a5b51] hover:bg-[#16201a]/90 transition-all cursor-pointer backdrop-blur-sm shadow-lg group flex items-center justify-center"
        >
          <span className="absolute top-1 left-2 text-[11px] font-bold text-[#5a6b61] group-hover:text-[#a6b1a8] transition-colors">
            {key}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MacroBar;
