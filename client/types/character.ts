export interface InvestigatorSkill {
  id: string;
  name: string;
  base: number;
  occupationalPoints: number;
  personalPoints: number;
  isOccupational?: boolean;
}

export interface InvestigatorBackstory {
  personalDescription: string;
  ideologyBeliefs: string;
  significantPeople: string;
  meaningfulLocations: string;
  treasuredPossessions: string;
  traits: string;
  keyConnection?: string; // Categoria marcada com (*) como conexão-chave
}

export interface InvestigatorFinances {
  creditRating: number;
  spendingLevel: string;
  cash: string;
  assets: string;
}

export interface Investigator {
  id: string;
  name: string;
  occupation: string;
  avatarUrl?: string; // Foto / Retrato do Investigador
  age?: number;
  gender?: string;
  residence?: string;
  birthplace?: string;
  characteristics: {
    str: number;
    dex: number;
    int: number;
    con: number;
    app: number;
    pow: number;
    siz: number;
    edu: number;
    moveRate: number;
  };
  hp: { current: number; max: number };
  sanity: { current: number; max: number };
  magicPoints: { current: number; max: number };
  luck: number;
  combat?: {
    damageBonus: string;
    build: number;
    dodge: number;
  };
  skills?: Record<string, number>;
  backstory?: InvestigatorBackstory;
  finances?: InvestigatorFinances;
  equipment?: string[];
  fellowInvestigators?: string;
}
