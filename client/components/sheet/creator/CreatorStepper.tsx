import React from 'react';
import { STEP_TITLES } from './constants';
import { useCreatorContext } from './context';

const CreatorStepper: React.FC = () => {
  const { step, setStep } = useCreatorContext();

  return (
    <div className="bg-[#0a0c0a] border-b border-[#1a201e] px-6 py-2.5 flex gap-2 overflow-x-auto shrink-0">
      {STEP_TITLES.map((title, idx) => (
        <button
          key={title}
          type="button"
          onClick={() => setStep(idx)}
          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
            step === idx
              ? 'bg-[#25362a] text-[#d0d8d2] border border-[#4a5b51]'
              : idx < step
              ? 'bg-[#16201a] text-[#86a68f]'
              : 'text-[#5a6b61] hover:text-[#a6b1a8]'
          }`}
        >
          {title}
        </button>
      ))}
    </div>
  );
};

export default CreatorStepper;
