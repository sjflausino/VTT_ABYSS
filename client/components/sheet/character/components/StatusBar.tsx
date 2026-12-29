import React from 'react';

interface StatusBarProps {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  onChange: (nextCurrent: number) => void;
  readOnly?: boolean;
}

const StatusBar: React.FC<StatusBarProps> = ({
  label,
  current,
  max,
  colorClass,
  onChange,
  readOnly = false,
}) => {
  const percentage = Math.max(0, Math.min(100, (current / Math.max(1, max)) * 100));

  return (
    <div className="flex flex-col w-full">
      <div className="flex justify-between items-center text-xs mb-1">
        <span className="text-[#8a9990] uppercase tracking-wider">{label}</span>
        <div className="flex items-center gap-1.5 font-mono text-[#d0d8d2]">
          {!readOnly && (
            <button
              type="button"
              onClick={() => onChange(Math.max(0, current - 1))}
              className="px-1 text-[#5a6b61] hover:text-[#d0d8d2]"
              title="Reduzir 1"
            >
              -
            </button>
          )}
          <span>
            {current} / {max}
          </span>
          {!readOnly && (
            <button
              type="button"
              onClick={() => onChange(Math.min(max, current + 1))}
              className="px-1 text-[#5a6b61] hover:text-[#d0d8d2]"
              title="Aumentar 1"
            >
              +
            </button>
          )}
        </div>
      </div>
      <div className="h-1.5 w-full bg-[#121615] rounded overflow-hidden border border-[#1a201e]">
        <div className={`h-full ${colorClass} transition-all duration-300`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

export default StatusBar;
