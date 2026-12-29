import { useMemo } from 'react';
import {
  CharacteristicsBase,
  OCCUPATIONS,
  getAgeBracket,
  calculateMoveRate,
  calculateDamageBonusAndBuild,
  calculateMaxHP,
  calculateMaxMP,
  calculateFinances,
  getSkillBase,
  getSkillsForEra,
} from '../../../../utils/coc7eRules';
import { CreatorDraftState } from './useCreatorDraft';

export interface CreatorDerivedState {
  eraSkills: ReturnType<typeof getSkillsForEra>;
  ageBracket: ReturnType<typeof getAgeBracket>;
  totalAllocatedDeduction: number;
  effectiveStats: CharacteristicsBase;
  derived: {
    hpMax: number;
    mpMax: number;
    sanMax: number;
    moveRate: number;
    damageBonus: string;
    build: number;
    dodgeBase: number;
  };
  selectedOccupation: (typeof OCCUPATIONS)[number];
  maxOccPoints: number;
  maxPersPoints: number;
  spentOccPoints: number;
  spentPersPoints: number;
  finalSkillsMap: Record<string, number>;
  finances: ReturnType<typeof calculateFinances>;
  handleAutoDistributeSkills: () => void;
}

export function useCreatorDerived(draft: CreatorDraftState): CreatorDerivedState {
  const {
    selectedEra,
    age,
    rawStats,
    ageDeductions,
    selectedOccupationId,
    occAllocations,
    persAllocations,
    setOccAllocations,
    setPersAllocations,
  } = draft;

  const eraSkills = useMemo(() => getSkillsForEra(selectedEra), [selectedEra]);

  const ageBracket = useMemo(() => getAgeBracket(age), [age]);

  const totalAllocatedDeduction = useMemo(() => {
    return ageBracket.deductTargets.reduce((sum, key) => sum + (ageDeductions[key] || 0), 0);
  }, [ageBracket, ageDeductions]);

  // Atributos efetivos após modificadores de idade
  const effectiveStats: CharacteristicsBase = useMemo(() => {
    const str = Math.max(5, rawStats.str - (ageBracket.deductTargets.includes('str') ? ageDeductions.str : 0));
    const con = Math.max(5, rawStats.con - (ageBracket.deductTargets.includes('con') ? ageDeductions.con : 0));
    const dex = Math.max(5, rawStats.dex - (ageBracket.deductTargets.includes('dex') ? ageDeductions.dex : 0));
    const siz = Math.max(5, rawStats.siz - (ageBracket.deductTargets.includes('siz') ? ageDeductions.siz : 0));
    const app = Math.max(0, rawStats.app - ageBracket.appPenalty);
    const edu = Math.min(99, Math.max(5, rawStats.edu - ageBracket.eduPenalty));
    return {
      str,
      con,
      siz,
      dex,
      app,
      int: rawStats.int,
      pow: rawStats.pow,
      edu,
    };
  }, [rawStats, ageBracket, ageDeductions]);

  // Atributos Derivados e de Combate
  const derived = useMemo(() => {
    const hpMax = calculateMaxHP(effectiveStats.con, effectiveStats.siz);
    const mpMax = calculateMaxMP(effectiveStats.pow);
    const sanMax = effectiveStats.pow;
    const moveRate = calculateMoveRate(effectiveStats.str, effectiveStats.dex, effectiveStats.siz, age);
    const { damageBonus, build } = calculateDamageBonusAndBuild(effectiveStats.str, effectiveStats.siz);
    const dodgeBase = Math.floor(effectiveStats.dex / 2);
    return { hpMax, mpMax, sanMax, moveRate, damageBonus, build, dodgeBase };
  }, [effectiveStats, age]);

  const selectedOccupation = useMemo(
    () => OCCUPATIONS.find((o) => o.id === selectedOccupationId) ?? OCCUPATIONS[0],
    [selectedOccupationId]
  );

  const maxOccPoints = useMemo(
    () => selectedOccupation.calculatePoints(effectiveStats),
    [selectedOccupation, effectiveStats]
  );
  const maxPersPoints = useMemo(() => effectiveStats.int * 2, [effectiveStats.int]);

  const spentOccPoints = useMemo(
    () => Object.values(occAllocations).reduce((acc, v) => acc + v, 0),
    [occAllocations]
  );
  const spentPersPoints = useMemo(
    () => Object.values(persAllocations).reduce((acc, v) => acc + v, 0),
    [persAllocations]
  );

  // Auto-distribuir pontos de perícia ocupacionais e pessoais
  const handleAutoDistributeSkills = () => {
    const occ = selectedOccupation;
    const nextOcc: Record<string, number> = {};
    let remOcc = maxOccPoints;

    const creditTarget = Math.min(occ.creditMax, Math.max(occ.creditMin, Math.round((occ.creditMin + occ.creditMax) / 2)));
    const creditAlloc = Math.min(remOcc, creditTarget);
    nextOcc['Nível de Crédito'] = creditAlloc;
    remOcc -= creditAlloc;

    const otherSkills = occ.skills.filter((s) => s !== 'Nível de Crédito');
    let idx = 0;
    while (remOcc > 0 && otherSkills.length > 0) {
      const sName = otherSkills[idx % otherSkills.length];
      const base = getSkillBase(sName, effectiveStats);
      const current = nextOcc[sName] || 0;
      const chunk = Math.min(5, remOcc, 75 - (base + current));
      if (chunk > 0) {
        nextOcc[sName] = current + chunk;
        remOcc -= chunk;
      } else {
        break;
      }
      idx++;
      if (idx > 200) break;
    }
    setOccAllocations(nextOcc);

    // Distribuir interesses pessoais (INT * 2)
    const nextPers: Record<string, number> = {};
    let remPers = maxPersPoints;
    const favPersonal = ['Encontrar', 'Escutar', 'Esquivar', 'Psicologia', 'Ocultismo', 'Lutar (Briga)', 'Furtividade'];
    let pIdx = 0;
    while (remPers > 0) {
      const sName = favPersonal[pIdx % favPersonal.length];
      const base = getSkillBase(sName, effectiveStats);
      const occVal = nextOcc[sName] || 0;
      const curPers = nextPers[sName] || 0;
      const chunk = Math.min(5, remPers, 80 - (base + occVal + curPers));
      if (chunk > 0) {
        nextPers[sName] = curPers + chunk;
        remPers -= chunk;
      }
      pIdx++;
      if (pIdx > 200) break;
    }
    setPersAllocations(nextPers);
  };

  const finalSkillsMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const def of eraSkills) {
      const base = getSkillBase(def.name, effectiveStats);
      const occ = occAllocations[def.name] || 0;
      const pers = persAllocations[def.name] || 0;
      map[def.name] = Math.min(99, base + occ + pers);
    }
    return map;
  }, [eraSkills, effectiveStats, occAllocations, persAllocations]);

  const finances = useMemo(() => {
    const cr = finalSkillsMap['Nível de Crédito'] ?? selectedOccupation.creditMin;
    return calculateFinances(cr, selectedEra === 'modern');
  }, [finalSkillsMap, selectedOccupation, selectedEra]);

  return {
    eraSkills,
    ageBracket,
    totalAllocatedDeduction,
    effectiveStats,
    derived,
    selectedOccupation,
    maxOccPoints,
    maxPersPoints,
    spentOccPoints,
    spentPersPoints,
    finalSkillsMap,
    finances,
    handleAutoDistributeSkills,
  };
}
