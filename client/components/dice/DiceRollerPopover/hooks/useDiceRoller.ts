import React, { useState } from 'react';
import { useGameStore } from '../../../../store/gameStore';
import { useAuthStore } from '../../../../store/authStore';
import { DieConfig } from '../constants';

export type VisibilityMode = 'todos' | 'dm' | 'segredo';

export function useDiceRoller() {
  const socket = useGameStore((state) => state.socket);
  const investigators = useGameStore((state) => state.investigators);
  const { currentUser } = useAuthStore();

  const assignedInvestigator = currentUser?.assignedInvestigatorId
    ? investigators.find((i) => i.id === currentUser.assignedInvestigatorId)
    : null;

  const senderName = currentUser?.role === 'keeper'
    ? 'Guardião'
    : (assignedInvestigator ? assignedInvestigator.name : (currentUser?.username || 'Investigador'));

  const [visibility, setVisibility] = useState<VisibilityMode>('todos');
  const [customFormula, setCustomFormula] = useState('');
  const [modifierBonus, setModifierBonus] = useState<'none' | 'bonus' | 'penalty'>('none');
  const [lastRollSummary, setLastRollSummary] = useState<string | null>(null);

  const sendRollMessage = (content: string) => {
    let prefix = '';
    if (visibility === 'dm') {
      prefix = '🔒 [GM / DM] ';
    } else if (visibility === 'segredo') {
      prefix = '👁️ [SEGREDO / CEGO] ';
    }

    if (socket) {
      socket.emit('chat:message', {
        id: crypto.randomUUID(),
        sender: senderName,
        content: `${prefix}${content}`,
        isRoll: true,
        timestamp: Date.now(),
      });
    }
  };

  // Função para executar rolagens diretas da tabela (apenas dados padrão)
  const executeRoll = (die: DieConfig, count: number) => {
    const rollResults: number[] = [];
    let total = 0;

    for (let i = 0; i < count; i++) {
      const roll = Math.floor(Math.random() * die.sides) + 1;
      rollResults.push(roll);
      total += roll;
    }

    const description =
      count === 1
        ? `Rolou 1${die.name}: ${total}`
        : `Rolou ${count}${die.name}: [${rollResults.join(', ')}] = ${total}`;

    setLastRollSummary(description);
    sendRollMessage(description);
  };

  // Rolagem personalizada pelo campo de texto (suporta D100 com Bônus/Penalidade CoC 7E, perícia ou fórmulas como 2d6+3)
  const handleCustomRoll = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customFormula.trim().toLowerCase();

    // Função interna para rolar D100 CoC 7e (com ou sem Dado de Bônus / Penalidade)
    const rollCoCD100 = () => {
      if (modifierBonus === 'none') {
        const roll = Math.floor(Math.random() * 100) + 1;
        return { roll, detail: `${roll}` };
      }

      const tens1 = Math.floor(Math.random() * 10);
      const tens2 = Math.floor(Math.random() * 10);
      const units = Math.floor(Math.random() * 10);

      const roll1 = tens1 === 0 && units === 0 ? 100 : tens1 * 10 + units;
      const roll2 = tens2 === 0 && units === 0 ? 100 : tens2 * 10 + units;

      const chosen = modifierBonus === 'bonus' ? Math.min(roll1, roll2) : Math.max(roll1, roll2);
      const label = modifierBonus === 'bonus' ? '+1B' : '+1P';
      const detail = `[${roll1}, ${roll2}] (${label}) -> ${chosen}`;
      return { roll: chosen, detail };
    };

    // Caso 1: Vazio ou "d100" -> Rola 1D100 direto
    if (!cleaned || cleaned === 'd100' || cleaned === '1d100') {
      const { detail } = rollCoCD100();
      const bonusTag =
        modifierBonus === 'bonus'
          ? ' com Dado de Bônus (+1B)'
          : modifierBonus === 'penalty'
          ? ' com Dado de Penalidade (+1P)'
          : '';
      const summary = `Rolou 1D100${bonusTag}: ${detail}`;
      setLastRollSummary(summary);
      sendRollMessage(summary);
      setCustomFormula('');
      setModifierBonus('none');
      return;
    }

    // Caso 2: Alvo de perícia numérico puro (ex: 50, 65) -> Avalia níveis de sucesso CoC 7e
    const target = parseInt(cleaned, 10);
    if (!isNaN(target) && !cleaned.includes('d')) {
      const { roll: chosenRoll, detail } = rollCoCD100();
      let outcome = 'Falha';
      if (chosenRoll === 1) outcome = 'Sucesso Crítico!';
      else if (chosenRoll >= 96 && (target < 50 || chosenRoll === 100)) outcome = 'Desastre (Fumble)!';
      else if (chosenRoll <= Math.floor(target / 5)) outcome = 'Sucesso Extremo (1/5)';
      else if (chosenRoll <= Math.floor(target / 2)) outcome = 'Sucesso Difícil (1/2)';
      else if (chosenRoll <= target) outcome = 'Sucesso Regular';

      const bonusTag =
        modifierBonus === 'bonus'
          ? ' (+1B)'
          : modifierBonus === 'penalty'
          ? ' (+1P)'
          : '';
      const summary = `Teste (${target}%)${bonusTag}: Rolou ${detail} — ${outcome}`;
      setLastRollSummary(summary);
      sendRollMessage(summary);
      setCustomFormula('');
      setModifierBonus('none');
      return;
    }

    // Caso 3: Fórmula tradicional (ex: 2d6+3, 1d20-1)
    const match = cleaned.match(/^(\d+)?d(\d+)([+-]\d+)?$/i);
    if (match) {
      const count = parseInt(match[1] || '1', 10);
      const sides = parseInt(match[2], 10);
      const modifier = match[3] ? parseInt(match[3], 10) : 0;

      let sum = 0;
      const rolls: number[] = [];
      for (let i = 0; i < count; i++) {
        const val = Math.floor(Math.random() * sides) + 1;
        rolls.push(val);
        sum += val;
      }
      const total = sum + modifier;
      const modText = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
      const summary = `Rolou ${count}d${sides}${modText}: [${rolls.join(', ')}] ${modText ? `${modText} ` : ''}= ${total}`;

      setLastRollSummary(summary);
      sendRollMessage(summary);
      setCustomFormula('');
      setModifierBonus('none');
      return;
    }

    // Caso 4: Outra expressão digitada
    const summary = `Rolou: ${cleaned}`;
    setLastRollSummary(summary);
    sendRollMessage(summary);
    setCustomFormula('');
    setModifierBonus('none');
  };

  return {
    visibility,
    setVisibility,
    customFormula,
    setCustomFormula,
    modifierBonus,
    setModifierBonus,
    lastRollSummary,
    executeRoll,
    handleCustomRoll,
  };
}

export type DiceRollerState = ReturnType<typeof useDiceRoller>;
