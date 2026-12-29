import { Investigator, InvestigatorFinances } from '../types';

export interface CharacteristicsBase {
  str: number;
  con: number;
  siz: number;
  dex: number;
  app: number;
  int: number;
  pow: number;
  edu: number;
}

export interface AgeBracketRule {
  label: string;
  min: number;
  max: number;
  eduChecks: number;
  deductPool: number; // Pontos a deduzir entre FOR/TAM (15-19) ou FOR/CON/DES (40+)
  deductTargets: Array<'str' | 'con' | 'dex' | 'siz'>;
  appPenalty: number;
  eduPenalty: number;
  movPenalty: number;
  doubleLuckRoll: boolean;
}

export const AGE_BRACKETS: AgeBracketRule[] = [
  {
    label: '15–19 anos (Jovem)',
    min: 15,
    max: 19,
    eduChecks: 0,
    deductPool: 5,
    deductTargets: ['str', 'siz'],
    appPenalty: 0,
    eduPenalty: 5,
    movPenalty: 0,
    doubleLuckRoll: true,
  },
  {
    label: '20–39 anos (Adulto)',
    min: 20,
    max: 39,
    eduChecks: 1,
    deductPool: 0,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 0,
    eduPenalty: 0,
    movPenalty: 0,
    doubleLuckRoll: false,
  },
  {
    label: '40–49 anos (Meia-idade)',
    min: 40,
    max: 49,
    eduChecks: 2,
    deductPool: 5,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 5,
    eduPenalty: 0,
    movPenalty: 1,
    doubleLuckRoll: false,
  },
  {
    label: '50–59 anos',
    min: 50,
    max: 59,
    eduChecks: 3,
    deductPool: 10,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 10,
    eduPenalty: 0,
    movPenalty: 2,
    doubleLuckRoll: false,
  },
  {
    label: '60–69 anos',
    min: 60,
    max: 69,
    eduChecks: 4,
    deductPool: 20,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 15,
    eduPenalty: 0,
    movPenalty: 3,
    doubleLuckRoll: false,
  },
  {
    label: '70–79 anos',
    min: 70,
    max: 79,
    eduChecks: 4,
    deductPool: 40,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 20,
    eduPenalty: 0,
    movPenalty: 4,
    doubleLuckRoll: false,
  },
  {
    label: '80–90 anos',
    min: 80,
    max: 90,
    eduChecks: 4,
    deductPool: 80,
    deductTargets: ['str', 'con', 'dex'],
    appPenalty: 25,
    eduPenalty: 0,
    movPenalty: 5,
    doubleLuckRoll: false,
  },
];

export const getAgeBracket = (age: number): AgeBracketRule => {
  const clamped = Math.max(15, Math.min(90, age));
  return AGE_BRACKETS.find((b) => clamped >= b.min && clamped <= b.max) ?? AGE_BRACKETS[1];
};

// Dados utilitários
export const rollD6 = (count: number, bonus = 0): number => {
  let sum = bonus;
  for (let i = 0; i < count; i++) {
    sum += Math.floor(Math.random() * 6) + 1;
  }
  return sum;
};

export const rollCharacteristic3D6x5 = () => rollD6(3, 0) * 5;
export const rollCharacteristic2D6Plus6x5 = () => rollD6(2, 6) * 5;

export const rollEduImprovementCheck = (currentEdu: number): { roll: number; gain: number; nextEdu: number } => {
  const roll = Math.floor(Math.random() * 100) + 1;
  if (roll > currentEdu) {
    const gain = Math.floor(Math.random() * 10) + 1;
    const nextEdu = Math.min(99, currentEdu + gain);
    return { roll, gain: nextEdu - currentEdu, nextEdu };
  }
  return { roll, gain: 0, nextEdu: currentEdu };
};

// Cálculo de Taxa de Movimento (MOV) conforme Etapa 1 / Referência Rápida 3
export const calculateMoveRate = (str: number, dex: number, siz: number, age = 25): number => {
  let baseMov = 8;
  if (str < siz && dex < siz) {
    baseMov = 7;
  } else if (str > siz && dex > siz) {
    baseMov = 9;
  } else {
    baseMov = 8;
  }
  const bracket = getAgeBracket(age);
  return Math.max(1, baseMov - bracket.movPenalty);
};

// Tabela 1: Dano Extra (DX) e Corpo (Build) usando FOR + TAM
export const calculateDamageBonusAndBuild = (str: number, siz: number): { damageBonus: string; build: number } => {
  const total = str + siz;
  if (total <= 64) return { damageBonus: '-2', build: -2 };
  if (total <= 84) return { damageBonus: '-1', build: -1 };
  if (total <= 124) return { damageBonus: 'Nenhum (0)', build: 0 };
  if (total <= 164) return { damageBonus: '+1D4', build: 1 };
  if (total <= 204) return { damageBonus: '+1D6', build: 2 };
  if (total <= 284) return { damageBonus: '+2D6', build: 3 };
  if (total <= 364) return { damageBonus: '+3D6', build: 4 };
  if (total <= 444) return { damageBonus: '+4D6', build: 5 };
  if (total <= 524) return { damageBonus: '+5D6', build: 6 };

  const extraSteps = Math.ceil((total - 524) / 80);
  return {
    damageBonus: `+${5 + extraSteps}D6`,
    build: 6 + extraSteps,
  };
};

// Pontos de Vida = floor((CON + TAM) / 10)
export const calculateMaxHP = (con: number, siz: number): number => {
  return Math.max(1, Math.floor((con + siz) / 10));
};

// Pontos de Magia = floor(POD / 5)
export const calculateMaxMP = (pow: number): number => {
  return Math.max(0, Math.floor(pow / 5));
};

// Finanças (Tabela II: Dinheiro e Patrimônio — Anos 1920 vs Era Moderna 20x)
export const calculateFinances = (creditRating: number, isModern = false): InvestigatorFinances => {
  const mult = isModern ? 20 : 1;
  const fmt = (val: number) => `$${(val * mult).toLocaleString('en-US')}`;

  if (creditRating <= 0) {
    return {
      creditRating,
      spendingLevel: isModern ? '$10' : '$0.50',
      cash: isModern ? '$10' : '$0.50',
      assets: 'Nenhum (Indigente)',
    };
  }
  if (creditRating <= 9) {
    return {
      creditRating,
      spendingLevel: fmt(2),
      cash: fmt(creditRating),
      assets: `${fmt(creditRating * 10)} (Pobre)`,
    };
  }
  if (creditRating <= 49) {
    return {
      creditRating,
      spendingLevel: fmt(10),
      cash: fmt(creditRating * 2),
      assets: `${fmt(creditRating * 50)} (Médio)`,
    };
  }
  if (creditRating <= 89) {
    return {
      creditRating,
      spendingLevel: fmt(50),
      cash: fmt(creditRating * 5),
      assets: `${fmt(creditRating * 500)} (Abastado)`,
    };
  }
  if (creditRating <= 98) {
    return {
      creditRating,
      spendingLevel: fmt(250),
      cash: fmt(creditRating * 20),
      assets: `${fmt(creditRating * 2000)} (Rico)`,
    };
  }
  return {
    creditRating: 99,
    spendingLevel: fmt(5000),
    cash: fmt(50000),
    assets: `${fmt(5000000)}+ (Super Rico)`,
  };
};

export interface OccupationTemplate {
  id: string;
  name: string;
  description: string;
  creditMin: number;
  creditMax: number;
  formulaLabel: string;
  calculatePoints: (c: CharacteristicsBase) => number;
  skills: string[];
  suggestedEquipment: string[];
}

export const OCCUPATIONS: OccupationTemplate[] = [
  {
    id: 'antiquarian',
    name: 'Antiquário (Occult Antiquarian)',
    description: 'Colecionador e especialista em relíquias raras, livros antigos e artefatos históricos.',
    creditMin: 30,
    creditMax: 70,
    formulaLabel: 'EDU × 4',
    calculatePoints: (c) => c.edu * 4,
    skills: [
      'Avaliação',
      'Arte/Ofício',
      'História',
      'Usar Bibliotecas',
      'Outra Língua',
      'Persuasão',
      'Encontrar',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Lupa de joalheiro', 'Caderno de catalogação', 'Lanterna de bolso', 'Bengala com castão de prata'],
  },
  {
    id: 'author',
    name: 'Autor / Escritor',
    description: 'Pesquisador literário e romancista em busca de inspiração macabra ou verdades ocultas.',
    creditMin: 9,
    creditMax: 30,
    formulaLabel: 'EDU × 4',
    calculatePoints: (c) => c.edu * 4,
    skills: [
      'Arte/Ofício',
      'História',
      'Usar Bibliotecas',
      'Mundo Natural',
      'Ocultismo',
      'Outra Língua',
      'Psicologia',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Máquina de escrever portátil', 'Bloco de notas e caneta-tinteiro', 'Cigarreira', 'Lanterna'],
  },
  {
    id: 'dilettante',
    name: 'Diletante',
    description: 'Herdeiro abastado com tempo livre, recursos financeiros e contatos na alta sociedade.',
    creditMin: 50,
    creditMax: 99,
    formulaLabel: 'EDU × 2 + APA × 2',
    calculatePoints: (c) => c.edu * 2 + c.app * 2,
    skills: [
      'Arte/Ofício',
      'Armas de Fogo (Rifles/Espingardas)',
      'Outra Língua',
      'Cavalgar',
      'Charme',
      'História',
      'Encontrar',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Automóvel de luxo', 'Espingarda de caça', 'Relógio de bolso de ouro', 'Cartões de visita da alta sociedade'],
  },
  {
    id: 'doctor',
    name: 'Médico (Doctor of Medicine)',
    description: 'Profissional da saúde treinado em medicina, anatomia e tratamento de traumas físicos e mentais.',
    creditMin: 30,
    creditMax: 80,
    formulaLabel: 'EDU × 4',
    calculatePoints: (c) => c.edu * 4,
    skills: [
      'Primeiros Socorros',
      'Medicina',
      'Outra Língua (Latim)',
      'Psicologia',
      'Psicanálise',
      'Ciência (Biologia/Farmácia)',
      'Usar Bibliotecas',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Maleta médica de couro', 'Bisturi e bandagens', 'Frasco de láudano/morfina', 'Estetoscópio'],
  },
  {
    id: 'journalist',
    name: 'Jornalista (Investigative Reporter)',
    description: 'Repórter investigativo acostumado a seguir pistas, entrevistar testemunhas e expor segredos.',
    creditMin: 9,
    creditMax: 30,
    formulaLabel: 'EDU × 4',
    calculatePoints: (c) => c.edu * 4,
    skills: [
      'Arte/Ofício (Fotografia)',
      'História',
      'Usar Bibliotecas',
      'Lábia',
      'Psicologia',
      'Furtividade',
      'Encontrar',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Câmera fotográfica com flash', 'Credencial de imprensa', 'Bloco de notas', 'Revólver .32 oculto'],
  },
  {
    id: 'police_detective',
    name: 'Investigador de Polícia / Detetive',
    description: 'Oficial da lei veterano em cenas de crime, interrogatórios e confrontos armados.',
    creditMin: 20,
    creditMax: 50,
    formulaLabel: 'EDU × 2 + (DES ou FOR) × 2',
    calculatePoints: (c) => c.edu * 2 + Math.max(c.dex, c.str) * 2,
    skills: [
      'Armas de Fogo (Armas Curtas)',
      'Lutar (Briga)',
      'Direito',
      'Escutar',
      'Intimidação',
      'Psicologia',
      'Encontrar',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Revólver .38', 'Distintivo policial', 'Par de algemas', 'Apito e lanterna'],
  },
  {
    id: 'professor',
    name: 'Professor Universitário',
    description: 'Acadêmico erudito com acesso a arquivos universitários e conhecimento profundo.',
    creditMin: 20,
    creditMax: 70,
    formulaLabel: 'EDU × 4',
    calculatePoints: (c) => c.edu * 4,
    skills: [
      'Usar Bibliotecas',
      'Outra Língua',
      'Psicologia',
      'História',
      'Arqueologia',
      'Ocultismo',
      'Persuasão',
      'Nível de Crédito',
    ],
    suggestedEquipment: ['Óculos de leitura', 'Acesso à biblioteca da Universidade Miskatonic', 'Pasta de couro com manuscritos'],
  },
];

export interface SkillDefinition {
  name: string;
  base: number | ((c: CharacteristicsBase) => number);
  era?: '1920s' | 'modern' | 'both';
}

export const COC_SKILLS: SkillDefinition[] = [
  { name: 'Arqueologia', base: 1, era: 'both' },
  { name: 'Armas de Fogo (Armas Curtas)', base: 20, era: 'both' },
  { name: 'Armas de Fogo (Rifles/Espingardas)', base: 25, era: 'both' },
  { name: 'Arte/Ofício', base: 5, era: 'both' },
  { name: 'Arte/Ofício (Fotografia)', base: 5, era: 'both' },
  { name: 'Avaliação', base: 5, era: 'both' },
  { name: 'Cavalgar', base: 5, era: 'both' },
  { name: 'Charme', base: 15, era: 'both' },
  { name: 'Chaveiro', base: 1, era: 'both' },
  { name: 'Ciência (Biologia/Farmácia)', base: 1, era: 'both' },
  { name: 'Direito', base: 5, era: 'both' },
  { name: 'Disfarce', base: 5, era: 'both' },
  { name: 'Eletrônica', base: 1, era: 'modern' },
  { name: 'Encontrar', base: 25, era: 'both' },
  { name: 'Escalar', base: 20, era: 'both' },
  { name: 'Escutar', base: 20, era: 'both' },
  { name: 'Esquivar', base: (c) => Math.floor(c.dex / 2), era: 'both' },
  { name: 'Furtividade', base: 20, era: 'both' },
  { name: 'História', base: 5, era: 'both' },
  { name: 'Intimidação', base: 15, era: 'both' },
  { name: 'Lábia', base: 5, era: 'both' },
  { name: 'Língua Nativa', base: (c) => c.edu, era: 'both' },
  { name: 'Lutar (Briga)', base: 25, era: 'both' },
  { name: 'Medicina', base: 1, era: 'both' },
  { name: 'Mundo Natural', base: 10, era: 'both' },
  { name: 'Nível de Crédito', base: 0, era: 'both' },
  { name: 'Ocultismo', base: 5, era: 'both' },
  { name: 'Outra Língua', base: 1, era: 'both' },
  { name: 'Outra Língua (Latim)', base: 1, era: 'both' },
  { name: 'Persuasão', base: 10, era: 'both' },
  { name: 'Primeiros Socorros', base: 30, era: 'both' },
  { name: 'Psicanálise', base: 1, era: 'both' },
  { name: 'Psicologia', base: 10, era: 'both' },
  { name: 'Rastrear', base: 10, era: 'both' },
  { name: 'Usar Bibliotecas', base: 20, era: 'both' },
  { name: 'Usar Computadores', base: 5, era: 'modern' },
];

export const isModernEra = (eraString?: string): boolean => {
  return Boolean(eraString && eraString.toLowerCase().includes('modern'));
};

export const getSkillsForEra = (eraString?: string): SkillDefinition[] => {
  const modern = isModernEra(eraString);
  return COC_SKILLS.filter((s) => (modern ? true : s.era !== 'modern'));
};

export const getSkillBase = (skillName: string, c: CharacteristicsBase): number => {
  const def = COC_SKILLS.find((s) => s.name === skillName);
  if (!def) return 5;
  return typeof def.base === 'function' ? def.base(c) : def.base;
};

export const enrichInvestigator = (inv: Investigator): Investigator => {
  const c = inv.characteristics;
  const age = inv.age ?? 30;
  const moveRate = c.moveRate || calculateMoveRate(c.str, c.dex, c.siz, age);
  const { damageBonus, build } = calculateDamageBonusAndBuild(c.str, c.siz);
  const dodge = inv.skills?.['Esquivar'] ?? Math.floor(c.dex / 2);
  const creditRating = inv.skills?.['Nível de Crédito'] ?? inv.finances?.creditRating ?? 25;

  return {
    ...inv,
    characteristics: { ...c, moveRate },
    combat: inv.combat ?? { damageBonus, build, dodge },
    finances: inv.finances ?? calculateFinances(creditRating),
  };
};
