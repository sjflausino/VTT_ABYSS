export type UserRole = 'keeper' | 'player';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  assignedInvestigatorId?: string | null;
  avatarColor?: string;
  hasPassword?: boolean;
  createdAt: number;
  lastLogin?: number;
}

export interface AuthSession {
  token: string;
  user: User;
}
