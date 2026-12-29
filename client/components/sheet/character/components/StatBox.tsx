import React from 'react';

interface StatBoxProps {
  label: string;
  value: number;
  onRoll: (label: string, value: number) => void;
  canRoll?: boolean;
}

const StatBox: React.FC<StatBoxProps> = ({ label, value, onRoll, canRoll = true }) => (
  <div
    onClick={() => canRoll && onRoll(label, value)}
    title={canRoll ? `Rolar teste de ${label} (d100 <= ${value})` : `Modo Observador: ${label} (${value})`}
    className={`flex flex-col items-center justify-center p-2 rounded transition-colors ${
      canRoll
        ? 'bg-[#16201a] border border-[#25362a] cursor-pointer hover:border-[#4a5b51] group'
        : 'bg-[#121615] border border-[#1a201e] cursor-default opacity-80'
    }`}
  >
    <span
      className={`text-[10px] font-semibold uppercase tracking-widest mb-1 transition-colors ${
        canRoll ? 'text-[#8a9990] group-hover:text-[#d0d8d2]' : 'text-[#5a6b61]'
      }`}
    >
      {label}
    </span>
    <div className="text-xl text-[#d0d8d2] font-serif mb-1">{value}</div>
    <div className="flex gap-3 text-[10px] text-[#5a6b61] font-mono">
      <span title="Sucesso Difícil (1/2)">{Math.floor(value / 2)}</span>
      <span title="Sucesso Extremo (1/5)">{Math.floor(value / 5)}</span>
    </div>
  </div>
);

export default StatBox;
