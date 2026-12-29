import { useGameStore } from '../../../../store/gameStore';
import { Investigator } from '../../../../types';
import { CreatorDraftState } from './useCreatorDraft';
import { CreatorDerivedState } from './useCreatorDerived';

interface UseCreatorSubmitParams {
  draft: CreatorDraftState;
  derivedState: CreatorDerivedState;
  onCreated: (investigator: Investigator) => void;
}

export function useCreatorSubmit({ draft, derivedState, onCreated }: UseCreatorSubmitParams) {
  const socket = useGameStore((state) => state.socket);
  const upsertInvestigator = useGameStore((state) => state.upsertInvestigator);

  const handleFinish = async () => {
    const {
      name,
      age,
      gender,
      residence,
      birthplace,
      luck,
      backstory,
      equipment,
      fellowInvestigators,
    } = draft;
    const { selectedOccupation, effectiveStats, derived, finalSkillsMap, finances } = derivedState;

    const newInvestigator: Investigator = {
      id: `inv-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim() || 'Investigador Sem Nome',
      occupation: selectedOccupation.name,
      age,
      gender,
      residence,
      birthplace,
      characteristics: {
        ...effectiveStats,
        moveRate: derived.moveRate,
      },
      hp: { current: derived.hpMax, max: derived.hpMax },
      sanity: { current: derived.sanMax, max: 99 },
      magicPoints: { current: derived.mpMax, max: derived.mpMax },
      luck,
      combat: {
        damageBonus: derived.damageBonus,
        build: derived.build,
        dodge: finalSkillsMap['Esquivar'] ?? derived.dodgeBase,
      },
      skills: finalSkillsMap,
      backstory,
      finances,
      equipment,
      fellowInvestigators,
    };

    upsertInvestigator(newInvestigator);
    socket?.emit('investigator:update', newInvestigator);

    socket?.emit('chat:message', {
      id: crypto.randomUUID(),
      sender: 'Keeper',
      content: `Novo investigador registrado: ${newInvestigator.name} (${newInvestigator.occupation}, ${newInvestigator.age} anos). PV ${newInvestigator.hp.max} | SAN ${newInvestigator.sanity.current} | PM ${newInvestigator.magicPoints.max} | MOV ${newInvestigator.characteristics.moveRate} | DX ${newInvestigator.combat?.damageBonus}`,
      isRoll: true,
      timestamp: Date.now(),
    });

    onCreated(newInvestigator);
  };

  return { handleFinish };
}
