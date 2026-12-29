import React, { useCallback, useState } from 'react';
import { useGameStore } from './store/gameStore';
import Chat from './components/ui/Chat';
import BoardCanvas from './components/canvas/BoardCanvas';
import TopBar from './components/layout/TopBar';
import BottomBar from './components/layout/BottomBar';
import LeftSidebar from './components/layout/LeftSidebar';
import RightDock from './components/layout/RightDock';
import MacroBar from './components/layout/MacroBar';
import CharacterSheet from './components/sheet/CharacterSheet';
import InvestigatorCreator from './components/sheet/InvestigatorCreator';
import JournalModule from './components/journal/JournalModule';
import DiceRollerPopover from './components/dice/DiceRollerPopover';
import LoginModal from './components/auth/LoginModal';
import KeeperHomeHub from './components/home/KeeperHomeHub';
import InvestigationBoard from './components/canvas/InvestigationBoard';
import { useSocketSync } from './hooks/useSocketSync';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';
import { useHotkeys } from './hooks/useHotkeys';

const App: React.FC = () => {
  const investigators = useGameStore((s) => s.investigators);
  const connected = useGameStore((s) => s.connected);

  const [selectedInvestigatorId, setSelectedInvestigatorId] = useState<string | null>(null);
  const [isCreatorOpen, setIsCreatorOpen] = useState<boolean>(false);
  const [activeModule, setActiveModule] = useState<string>('scenes');
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);

  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
  const [activeRightTab, setActiveRightTab] = useState<'activity' | 'combat'>('activity');
  const [isDiceRollerOpen, setIsDiceRollerOpen] = useState(false);

  useAuthBootstrap();
  useSocketSync({
    onInvestigatorDeleted: (invId) => {
      setSelectedInvestigatorId((prev) => (prev === invId ? null : prev));
    },
  });

  const toggleDiceRoller = useCallback(() => {
    setIsDiceRollerOpen((prev) => !prev);
  }, []);
  useHotkeys(toggleDiceRoller);

  const toggleRightSidebar = (tab: 'activity' | 'combat') => {
    if (isRightSidebarOpen && activeRightTab === tab) {
      setIsRightSidebarOpen(false);
    } else {
      setActiveRightTab(tab);
      setIsRightSidebarOpen(true);
    }
  };

  const selectedInvestigator = investigators.find((inv) => inv.id === selectedInvestigatorId) ?? null;

  return (
    <div className="flex flex-col h-screen bg-[#0a0c0a] text-gray-300 font-sans overflow-hidden">
      <TopBar
        connected={connected}
        onToggleLeft={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
        onToggleRight={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* MAIN DE FUNDO */}
        <main className="absolute inset-0 bg-black overflow-hidden z-0 shadow-inner">
          {(activeModule === 'scenes' || activeModule === 'investigators') && (
            <BoardCanvas
              isLeftSidebarOpen={isLeftSidebarOpen}
              onOpenDiceRoller={toggleDiceRoller}
            />
          )}

          {activeModule === 'items' && <InvestigationBoard />}

          {activeModule === 'journal' && (
            <JournalModule
              isLeftSidebarOpen={isLeftSidebarOpen}
              isRightSidebarOpen={isRightSidebarOpen}
            />
          )}

          {selectedInvestigator && (
            <>
              <div
                className="absolute inset-0 bg-black/60 z-40 backdrop-blur-sm"
                onClick={() => setSelectedInvestigatorId(null)}
              />
              <CharacterSheet
                investigator={selectedInvestigator}
                onClose={() => setSelectedInvestigatorId(null)}
              />
            </>
          )}

          {isCreatorOpen && (
            <>
              <div
                className="absolute inset-0 bg-black/60 z-40 backdrop-blur-sm"
                onClick={() => setIsCreatorOpen(false)}
              />
              <InvestigatorCreator
                onClose={() => setIsCreatorOpen(false)}
                onCreated={(created) => {
                  setIsCreatorOpen(false);
                  setSelectedInvestigatorId(created.id);
                }}
              />
            </>
          )}
        </main>

        {/* BARRA ESQUERDA (Left Sidebar) */}
        {isLeftSidebarOpen && (
          <div className="absolute top-0 bottom-0 left-0 z-10 flex">
            <LeftSidebar
              onOpenSheet={(invId) => setSelectedInvestigatorId(invId)}
              onCreateInvestigator={() => setIsCreatorOpen(true)}
              activeTab={activeModule}
              setActiveTab={setActiveModule}
            />
          </div>
        )}

        {/* BOTÕES FLUTUANTES DIREITOS (Canto Superior Direito) */}
        <RightDock
          isRightSidebarOpen={isRightSidebarOpen}
          activeRightTab={activeRightTab}
          isDiceRollerOpen={isDiceRollerOpen}
          onToggleRightSidebar={toggleRightSidebar}
          onToggleDiceRoller={toggleDiceRoller}
        />

        {/* POPOVER ROLO DE DADOS */}
        <DiceRollerPopover
          isOpen={isDiceRollerOpen}
          onClose={() => setIsDiceRollerOpen(false)}
          isRightSidebarOpen={isRightSidebarOpen}
        />

        {/* BARRA DE MACROS (Bottom Center) - oculta no Journal para liberar espaço útil */}
        <MacroBar visible={activeModule !== 'journal'} />

        {/* BARRA DIREITA (Right Sidebar - Chat/Combat) */}
        {isRightSidebarOpen && (
          <div className="absolute top-0 bottom-0 right-0 z-10 flex">
            <aside className="w-80 h-full bg-[#121615] border-l border-[#1a201e] flex flex-col shadow-xl opacity-95 backdrop-blur-md">
              <Chat
                activeTab={activeRightTab}
                onOpenDiceRoller={toggleDiceRoller}
              />
            </aside>
          </div>
        )}
        {/* MODAL DE AUTENTICAÇÃO E PAPÉIS (GUARDIÃO VS JOGADORES) */}
        <LoginModal />

        {/* PÁGINA INICIAL DO GUARDIÃO: GESTÃO DE MESAS/HISTÓRIAS (BANCOS .DB), HISTÓRICO E SENHAS */}
        <KeeperHomeHub />
      </div>

      <BottomBar />
    </div>
  );
};

export default App;
