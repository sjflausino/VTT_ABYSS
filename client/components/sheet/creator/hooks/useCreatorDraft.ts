import { useState } from 'react';
import { InvestigatorBackstory } from '../../../../types';
import {
  CharacteristicsBase,
  OCCUPATIONS,
  getAgeBracket,
  rollCharacteristic3D6x5,
  rollCharacteristic2D6Plus6x5,
  rollEduImprovementCheck,
  isModernEra,
} from '../../../../utils/coc7eRules';

export interface CreatorDraftState {
  step: number;
  setStep: (step: number) => void;
  selectedEra: '1920s' | 'modern';
  setSelectedEra: (era: '1920s' | 'modern') => void;
  name: string;
  setName: (v: string) => void;
  age: number;
  setAge: (v: number) => void;
  gender: string;
  setGender: (v: string) => void;
  residence: string;
  setResidence: (v: string) => void;
  birthplace: string;
  setBirthplace: (v: string) => void;
  rawStats: CharacteristicsBase;
  setRawStats: React.Dispatch<React.SetStateAction<CharacteristicsBase>>;
  luck: number;
  setLuck: (v: number) => void;
  luckRollDetails: string;
  setLuckRollDetails: (v: string) => void;
  eduCheckLogs: string[];
  setEduCheckLogs: React.Dispatch<React.SetStateAction<string[]>>;
  eduChecksUsed: number;
  setEduChecksUsed: (v: number) => void;
  ageDeductions: { str: number; con: number; dex: number; siz: number };
  setAgeDeductions: React.Dispatch<React.SetStateAction<{ str: number; con: number; dex: number; siz: number }>>;
  selectedOccupationId: string;
  setSelectedOccupationId: (v: string) => void;
  occAllocations: Record<string, number>;
  setOccAllocations: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  persAllocations: Record<string, number>;
  setPersAllocations: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  backstory: InvestigatorBackstory;
  setBackstory: React.Dispatch<React.SetStateAction<InvestigatorBackstory>>;
  equipment: string[];
  setEquipment: React.Dispatch<React.SetStateAction<string[]>>;
  newEquipmentItem: string;
  setNewEquipmentItem: (v: string) => void;
  fellowInvestigators: string;
  setFellowInvestigators: (v: string) => void;
  handleChangeAge: (nextAge: number) => void;
  handleRollAllCharacteristics: () => void;
  handleRunEduChecks: () => void;
  handleSelectOccupation: (occId: string) => void;
}

export function useCreatorDraft(activeWorld: { era?: string } | null | undefined): CreatorDraftState {
  const [step, setStep] = useState<number>(0);
  const [selectedEra, setSelectedEra] = useState<'1920s' | 'modern'>(() =>
    isModernEra(activeWorld?.era) ? 'modern' : '1920s'
  );

  // Dados Pessoais
  const [name, setName] = useState('Arthur Blackwood');
  const [age, setAge] = useState<number>(32);
  const [gender, setGender] = useState('Masculino');
  const [residence, setResidence] = useState('Boston, MA');
  const [birthplace, setBirthplace] = useState('Arkham, MA');

  // Etapa 1: Atributos Base (antes de penalidades de idade)
  const [rawStats, setRawStats] = useState<CharacteristicsBase>({
    str: 55,
    con: 60,
    siz: 65,
    dex: 60,
    app: 50,
    int: 75,
    pow: 65,
    edu: 70,
  });
  const [luck, setLuck] = useState<number>(55);
  const [luckRollDetails, setLuckRollDetails] = useState<string>('');
  const [eduCheckLogs, setEduCheckLogs] = useState<string[]>([]);
  const [eduChecksUsed, setEduChecksUsed] = useState<number>(0);

  // Deduções físicas de idade distribuídas pelo jogador
  const [ageDeductions, setAgeDeductions] = useState<{ str: number; con: number; dex: number; siz: number }>({
    str: 0,
    con: 0,
    dex: 0,
    siz: 0,
  });

  // Etapa 2: Ocupação
  const [selectedOccupationId, setSelectedOccupationId] = useState<string>(OCCUPATIONS[0].id);

  // Etapa 3: Alocação de Perícias
  const [occAllocations, setOccAllocations] = useState<Record<string, number>>({
    'Nível de Crédito': OCCUPATIONS[0].creditMin,
  });
  const [persAllocations, setPersAllocations] = useState<Record<string, number>>({});

  // Etapa 4: Antecedentes (6 categorias + Conexão-Chave *)
  const [backstory, setBackstory] = useState<InvestigatorBackstory>({
    personalDescription: 'Olhar cansado, sobretudo escuro sempre abotoado e dedos manchados de tinta.',
    ideologyBeliefs: 'Há forças antigas operando por trás da história humana que precisam ser compreendidas.',
    significantPeople: 'Dr. Henry Armitage, antigo mentor acadêmico na Universidade Miskatonic.',
    meaningfulLocations: 'A sala de leitura reservada da Biblioteca Pública de Boston.',
    treasuredPossessions: 'Um relógio de bolso de prata pertencente ao avô com inscrições em latim.',
    traits: 'Metódico, cético à primeira vista, mas obsessivo diante de mistérios.',
    keyConnection: 'significantPeople',
  });

  // Etapa 5: Equipamentos e Companheiros
  const [equipment, setEquipment] = useState<string[]>(OCCUPATIONS[0].suggestedEquipment);
  const [newEquipmentItem, setNewEquipmentItem] = useState('');
  const [fellowInvestigators, setFellowInvestigators] = useState('Tíbio Murrigan, Eleanor Price, Thomas Reed');

  const handleChangeAge = (nextAge: number) => {
    setAge(nextAge);
    setEduChecksUsed(0);
    setEduCheckLogs([]);
    setAgeDeductions({ str: 0, con: 0, dex: 0, siz: 0 });
  };

  // Rolar todos os atributos conforme Etapa 1 (3D6*5 e (2D6+6)*5)
  const handleRollAllCharacteristics = () => {
    const nextRaw: CharacteristicsBase = {
      str: rollCharacteristic3D6x5(),
      con: rollCharacteristic3D6x5(),
      siz: rollCharacteristic2D6Plus6x5(),
      dex: rollCharacteristic3D6x5(),
      app: rollCharacteristic3D6x5(),
      int: rollCharacteristic2D6Plus6x5(),
      pow: rollCharacteristic3D6x5(),
      edu: rollCharacteristic2D6Plus6x5(),
    };
    setRawStats(nextRaw);
    setEduCheckLogs([]);
    setEduChecksUsed(0);

    // Distribui automaticamente a dedução de idade inicial para facilitar
    const bracket = getAgeBracket(age);
    if (bracket.deductPool > 0) {
      const firstTarget = bracket.deductTargets[0];
      setAgeDeductions({
        str: firstTarget === 'str' ? bracket.deductPool : 0,
        con: firstTarget === 'con' ? bracket.deductPool : 0,
        dex: firstTarget === 'dex' ? bracket.deductPool : 0,
        siz: firstTarget === 'siz' ? bracket.deductPool : 0,
      });
    } else {
      setAgeDeductions({ str: 0, con: 0, dex: 0, siz: 0 });
    }

    // Sorte (2 vezes se 15-19 anos)
    const luck1 = rollCharacteristic3D6x5();
    if (bracket.doubleLuckRoll) {
      const luck2 = rollCharacteristic3D6x5();
      const best = Math.max(luck1, luck2);
      setLuck(best);
      setLuckRollDetails(`Jovem (15–19): Rolou ${luck1} e ${luck2} → Maior: ${best}`);
    } else {
      setLuck(luck1);
      setLuckRollDetails(`3D6×5 = ${luck1}`);
    }
  };

  // Executar verificações de melhoria de EDU pela idade
  const handleRunEduChecks = () => {
    const bracket = getAgeBracket(age);
    if (eduChecksUsed >= bracket.eduChecks) return;
    let currentEdu = rawStats.edu;
    const logs: string[] = [];
    const remaining = bracket.eduChecks - eduChecksUsed;

    for (let i = 0; i < remaining; i++) {
      const res = rollEduImprovementCheck(currentEdu);
      if (res.gain > 0) {
        logs.push(`Teste ${eduChecksUsed + i + 1}: 1D100=${res.roll} (> ${currentEdu}) → +${res.gain} EDU!`);
        currentEdu = res.nextEdu;
      } else {
        logs.push(`Teste ${eduChecksUsed + i + 1}: 1D100=${res.roll} (≤ ${currentEdu}) → Sem melhoria.`);
      }
    }

    setRawStats((prev) => ({ ...prev, edu: currentEdu }));
    setEduCheckLogs((prev) => [...prev, ...logs]);
    setEduChecksUsed(bracket.eduChecks);
  };

  const handleSelectOccupation = (occId: string) => {
    const occ = OCCUPATIONS.find((o) => o.id === occId) ?? OCCUPATIONS[0];
    setSelectedOccupationId(occId);
    setOccAllocations({ 'Nível de Crédito': occ.creditMin });
    setEquipment(occ.suggestedEquipment);
  };

  return {
    step,
    setStep,
    selectedEra,
    setSelectedEra,
    name,
    setName,
    age,
    setAge,
    gender,
    setGender,
    residence,
    setResidence,
    birthplace,
    setBirthplace,
    rawStats,
    setRawStats,
    luck,
    setLuck,
    luckRollDetails,
    setLuckRollDetails,
    eduCheckLogs,
    setEduCheckLogs,
    eduChecksUsed,
    setEduChecksUsed,
    ageDeductions,
    setAgeDeductions,
    selectedOccupationId,
    setSelectedOccupationId,
    occAllocations,
    setOccAllocations,
    persAllocations,
    setPersAllocations,
    backstory,
    setBackstory,
    equipment,
    setEquipment,
    newEquipmentItem,
    setNewEquipmentItem,
    fellowInvestigators,
    setFellowInvestigators,
    handleChangeAge,
    handleRollAllCharacteristics,
    handleRunEduChecks,
    handleSelectOccupation,
  };
}
