import React, { useState } from 'react';
import { Investigator } from '../../../types';
import { useGameStore } from '../../../store/gameStore';
import { useAuthStore } from '../../../store/authStore';
import { useWorldStore } from '../../../store/worldStore';
import { enrichInvestigator, getSkillsForEra } from '../../../utils/coc7eRules';
import { useCharacterRolls } from './hooks/useCharacterRolls';
import ProfileSection from './components/ProfileSection';
import StatsTab from './tabs/StatsTab';
import SkillsTab from './tabs/SkillsTab';
import BackstoryTab from './tabs/BackstoryTab';

interface CharacterSheetProps {
  investigator: Investigator;
  onClose: () => void;
}

const CharacterSheet: React.FC<CharacterSheetProps> = ({ investigator: rawInvestigator, onClose }) => {
  const investigator = enrichInvestigator(rawInvestigator);
  const { characteristics: c } = investigator;
  const socket = useGameStore((state) => state.socket);
  const upsertInvestigator = useGameStore((state) => state.upsertInvestigator);

  const { currentUser, assignInvestigator } = useAuthStore();
  const activeWorld = useWorldStore((state) => state.activeWorld);
  const eraSkills = getSkillsForEra(activeWorld?.era);
  const isKeeper = !currentUser || currentUser.role === 'keeper';
  const isOwner = currentUser?.assignedInvestigatorId === investigator.id;
  const canEdit = isKeeper || isOwner;

  const [tab, setTab] = useState<'stats' | 'skills' | 'backstory'>('stats');

  const { handleRollCheck } = useCharacterRolls(investigator, canEdit);

  const persistUpdate = (updated: Investigator) => {
    if (!canEdit) return;
    upsertInvestigator(updated);
    socket?.emit('investigator:update', updated);
  };

  return (
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[680px] max-w-[95vw] max-h-[88vh] bg-[#0d1110] border border-[#2a302c] rounded-md shadow-2xl flex flex-col z-50 overflow-hidden font-sans">
      {/* Header / Barra de Título */}
      <div className="h-12 bg-[#121615] border-b border-[#1a201e] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-serif text-[#d0d8d2] tracking-wide">DOSSIÊ DO INVESTIGADOR</h3>
          
          {/* Badge de permissão */}
          {isOwner ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700/60">
              SUA FICHA
            </span>
          ) : isKeeper ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-950/70 text-amber-300 border border-amber-700/50">
              MODO GUARDIÃO
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#16201a] text-stone-400 border border-[#25362a]">
              MODO OBSERVADOR (LEITURA)
            </span>
          )}

          {/* Botão de vincular ficha se o jogador não tiver ficha atribuída */}
          {!isKeeper && currentUser && !currentUser.assignedInvestigatorId && (
            <button
              onClick={() => assignInvestigator(currentUser.id, investigator.id)}
              className="text-[10px] bg-emerald-700 hover:bg-emerald-600 text-stone-900 font-bold px-2 py-0.5 rounded transition-colors"
              title="Assumir esta ficha como seu investigador oficial na mesa"
            >
              + Assumir esta Ficha
            </button>
          )}

          <div className="flex gap-1 bg-[#0a0c0a] p-1 rounded border border-[#1a201e] text-xs">
            <button
              type="button"
              onClick={() => setTab('stats')}
              className={`px-2.5 py-0.5 rounded transition-colors ${
                tab === 'stats' ? 'bg-[#25362a] text-[#d0d8d2]' : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              Atributos & Combate
            </button>
            <button
              type="button"
              onClick={() => setTab('skills')}
              className={`px-2.5 py-0.5 rounded transition-colors ${
                tab === 'skills' ? 'bg-[#25362a] text-[#d0d8d2]' : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              Perícias
            </button>
            <button
              type="button"
              onClick={() => setTab('backstory')}
              className={`px-2.5 py-0.5 rounded transition-colors ${
                tab === 'backstory' ? 'bg-[#25362a] text-[#d0d8d2]' : 'text-[#5a6b61] hover:text-[#a6b1a8]'
              }`}
            >
              Antecedentes & Equipamento
            </button>
          </div>
        </div>
        <button onClick={onClose} className="text-[#5a6b61] hover:text-red-500 transition-colors text-xl leading-none">
          ×
        </button>
      </div>

      <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6">
        {/* Perfil e Informações Básicas */}
        <ProfileSection
          investigator={investigator}
          canEdit={canEdit}
          persistUpdate={persistUpdate}
          handleRollCheck={handleRollCheck}
        />

        <hr className="border-[#1a201e]" />

        {tab === 'stats' && (
          <StatsTab
            investigator={investigator}
            c={c}
            canEdit={canEdit}
            handleRollCheck={handleRollCheck}
          />
        )}

        {tab === 'skills' && (
          <SkillsTab
            investigator={investigator}
            c={c}
            eraSkills={eraSkills}
            canEdit={canEdit}
            handleRollCheck={handleRollCheck}
          />
        )}

        {tab === 'backstory' && <BackstoryTab investigator={investigator} />}
      </div>
    </div>
  );
};

export default CharacterSheet;
