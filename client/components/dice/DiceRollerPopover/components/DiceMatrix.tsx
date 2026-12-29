import React from 'react';
import { DICE_CONFIG, DieConfig } from '../constants';

interface DiceMatrixProps {
  executeRoll: (die: DieConfig, count: number) => void;
}

const DiceMatrix: React.FC<DiceMatrixProps> = ({ executeRoll }) => {
  return (
    <div className="py-2 px-3 flex flex-col divide-y divide-[#18201c]/70 text-xs select-none">
      {DICE_CONFIG.map((die) => (
        <div
          key={die.id}
          className="flex items-center justify-between py-1.5 px-1 hover:bg-[#161c19]/60 rounded transition-colors group"
        >
          {/* Dado / Rolar 1 */}
          <button
            onClick={() => executeRoll(die, 1)}
            className="flex items-center gap-2.5 text-[#d0d8d2] group-hover:text-white font-medium hover:text-[#86a68f] transition-colors py-0.5 px-1 rounded hover:bg-[#1a231f]"
            title={`Rolar 1${die.name}`}
          >
            <span className="text-[#86a68f] group-hover:text-[#a3c4ab] transition-colors">
              {die.icon}
            </span>
            <span className="tracking-wide">{die.name}</span>
          </button>

          {/* Multiplicadores (2, 3, 4, 5, 6) */}
          <div className="flex items-center gap-1 font-mono text-[#8a9990]">
            {[2, 3, 4, 5, 6].map((num) => (
              <button
                key={num}
                onClick={() => executeRoll(die, num)}
                className="w-7 h-6 rounded flex items-center justify-center hover:bg-[#25322b] hover:text-white hover:font-bold hover:border hover:border-[#3b4b41] transition-all text-[11px]"
                title={`Rolar ${num}${die.name}`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DiceMatrix;
