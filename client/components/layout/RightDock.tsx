import React from 'react';

interface RightDockProps {
  isRightSidebarOpen: boolean;
  activeRightTab: 'activity' | 'combat';
  isDiceRollerOpen: boolean;
  onToggleRightSidebar: (tab: 'activity' | 'combat') => void;
  onToggleDiceRoller: () => void;
}

const RightDock: React.FC<RightDockProps> = ({
  isRightSidebarOpen,
  activeRightTab,
  isDiceRollerOpen,
  onToggleRightSidebar,
  onToggleDiceRoller,
}) => {
  return (
    <div
      className={`absolute top-6 flex flex-col gap-1.5 bg-[#0d1110] border border-[#1a201e] p-1.5 rounded-lg shadow-2xl z-20 transition-all duration-300 ${
        isRightSidebarOpen ? 'right-[336px]' : 'right-6'
      }`}
    >
      <button
        onClick={() => onToggleRightSidebar('activity')}
        title="Activity Log"
        className={`p-2 rounded transition-colors flex items-center justify-center ${
          isRightSidebarOpen && activeRightTab === 'activity'
            ? 'bg-[#25362a] text-[#d0d8d2] shadow-inner'
            : 'text-[#5a6b61] hover:text-[#d0d8d2] hover:bg-[#16201a]'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>

      <button
        onClick={() => onToggleRightSidebar('combat')}
        title="Combat Tracker"
        className={`p-2 rounded transition-colors flex items-center justify-center ${
          isRightSidebarOpen && activeRightTab === 'combat'
            ? 'bg-[#25362a] text-[#d0d8d2] shadow-inner'
            : 'text-[#5a6b61] hover:text-[#d0d8d2] hover:bg-[#16201a]'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
          <path d="M13 19l6-6" />
          <path d="M16 16l4 4" />
          <path d="M19 21l2-2" />
          <path d="M8.5 8.5L10 10" />
        </svg>
      </button>

      <div className="w-full h-px bg-[#1a201e] my-1"></div>

      <button
        onClick={onToggleDiceRoller}
        title="Rolo de Dados (R)"
        className={`p-2 rounded transition-colors flex items-center justify-center ${
          isDiceRollerOpen
            ? 'bg-[#25362a] text-[#86a68f] shadow-inner'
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

export default RightDock;
