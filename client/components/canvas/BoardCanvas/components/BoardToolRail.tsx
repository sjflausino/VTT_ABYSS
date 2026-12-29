import React from 'react';

interface BoardToolRailProps {
  isLeftSidebarOpen: boolean;
  activeTool: string;
  setActiveTool: (tool: string) => void;
  onOpenDiceRoller?: () => void;
}

const BoardToolRail: React.FC<BoardToolRailProps> = ({
  isLeftSidebarOpen,
  activeTool,
  setActiveTool,
  onOpenDiceRoller,
}) => {
  const ToolButton = ({ id, icon, title }: { id: string; icon: React.ReactNode; title: string }) => (
    <button
      onClick={() => setActiveTool(id)}
      title={title}
      className={`p-2 rounded transition-colors flex items-center justify-center ${
        activeTool === id
          ? 'bg-[#25362a] text-[#d0d8d2] shadow-inner'
          : 'text-[#5a6b61] hover:text-[#d0d8d2] hover:bg-[#16201a]'
      }`}
    >
      {icon}
    </button>
  );

  return (
    <div
      className={`absolute top-20 flex flex-col gap-1.5 bg-[#0d1110] border border-[#1a201e] p-1.5 rounded-lg shadow-2xl z-40 transition-all duration-300 ${
        isLeftSidebarOpen ? 'left-[290px]' : 'left-6'
      }`}
    >
      <ToolButton
        id="select"
        title="Select & Move (V)"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
            <path d="M13 13l6 6" />
          </svg>
        }
      />

      <ToolButton
        id="measure"
        title="Measure Distance (M)"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
            <path d="m14.5 12.5 2-2" />
            <path d="m11.5 9.5 2-2" />
            <path d="m8.5 6.5 2-2" />
            <path d="m17.5 15.5 2-2" />
          </svg>
        }
      />

      <ToolButton
        id="draw"
        title="Draw (D)"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19l7-7 3 3-7 7-3-3z" />
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            <path d="M2 2l7.586 7.586" />
            <circle cx="11" cy="11" r="2" />
          </svg>
        }
      />

      <div className="w-full h-px bg-[#1a201e] my-1"></div>

      <ToolButton
        id="fog"
        title="Fog of War (F)"
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" y1="2" x2="22" y2="22" />
          </svg>
        }
      />

      <button
        onClick={() => {
          if (onOpenDiceRoller) onOpenDiceRoller();
          else setActiveTool('dice');
        }}
        title="Rolo de Dados (R)"
        className={`p-2 rounded transition-colors flex items-center justify-center ${
          activeTool === 'dice'
            ? 'bg-[#25362a] text-[#d0d8d2] shadow-inner'
            : 'text-[#5a6b61] hover:text-[#d0d8d2] hover:bg-[#16201a]'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 21.5 7.5 21.5 16.5 12 22 2.5 16.5 2.5 7.5 12 2" />
          <polygon points="12 2 17 12 12 22 7 12 12 2" />
        </svg>
      </button>
    </div>
  );
};

export default BoardToolRail;
