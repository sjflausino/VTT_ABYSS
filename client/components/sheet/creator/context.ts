import { createContext, useContext } from 'react';
import { CreatorDraftState } from './hooks/useCreatorDraft';
import { CreatorDerivedState } from './hooks/useCreatorDerived';

export type CreatorContextValue = CreatorDraftState &
  CreatorDerivedState & {
    handleFinish: () => Promise<void>;
    onClose: () => void;
  };

export const CreatorContext = createContext<CreatorContextValue | null>(null);

export const useCreatorContext = (): CreatorContextValue => {
  const ctx = useContext(CreatorContext);
  if (!ctx) {
    throw new Error('useCreatorContext must be used within InvestigatorCreator');
  }
  return ctx;
};
