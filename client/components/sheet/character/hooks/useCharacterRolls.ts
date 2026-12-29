import { Investigator } from '../../../../types';
import { useGameStore } from '../../../../store/gameStore';

export function useCharacterRolls(investigator: Investigator, canEdit: boolean) {
  const socket = useGameStore((state) => state.socket);

  const handleRollCheck = (label: string, target: number) => {
    if (!canEdit) {
      alert('Você está em Modo Observador. Apenas o proprietário deste investigador ou o Guardião podem realizar testes com esta ficha.');
      return;
    }
    if (!socket) return;

    const roll = Math.floor(Math.random() * 100) + 1;
    let outcome = 'Falha';

    if (roll === 1) {
      outcome = 'Sucesso Crítico!';
    } else if (roll >= 96 && (target < 50 || roll === 100)) {
      outcome = 'Desastre (Fumble)!';
    } else if (roll <= Math.floor(target / 5)) {
      outcome = 'Sucesso Extremo (1/5)';
    } else if (roll <= Math.floor(target / 2)) {
      outcome = 'Sucesso Difícil (1/2)';
    } else if (roll <= target) {
      outcome = 'Sucesso Regular';
    }

    socket.emit('chat:message', {
      id: crypto.randomUUID(),
      sender: investigator.name,
      content: `${label} (${target}%): Rolou ${roll} — ${outcome}`,
      isRoll: true,
      timestamp: Date.now(),
    });
  };

  return { handleRollCheck };
}
