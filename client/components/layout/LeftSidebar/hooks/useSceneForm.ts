import { useState } from 'react';
import { SceneType } from '../../../../types';

export interface SceneFormState {
  isSceneModalOpen: boolean;
  sceneFormName: string;
  sceneFormType: SceneType;
  sceneFormImageUrl: string;
  sceneFormDescription: string;
  sceneFormShowGrid: boolean;
  sceneFormVisibleToPlayers: boolean;
  setSceneFormName: (v: string) => void;
  setSceneFormType: (v: SceneType) => void;
  setSceneFormImageUrl: (v: string) => void;
  setSceneFormDescription: (v: string) => void;
  setSceneFormShowGrid: (v: boolean) => void;
  setSceneFormVisibleToPlayers: (v: boolean) => void;
  openSceneModal: () => void;
  closeSceneModal: () => void;
}

export function useSceneForm(): SceneFormState {
  const [isSceneModalOpen, setIsSceneModalOpen] = useState(false);
  const [sceneFormName, setSceneFormName] = useState('');
  const [sceneFormType, setSceneFormType] = useState<SceneType>('grid');
  const [sceneFormImageUrl, setSceneFormImageUrl] = useState('');
  const [sceneFormDescription, setSceneFormDescription] = useState('');
  const [sceneFormShowGrid, setSceneFormShowGrid] = useState(false);
  const [sceneFormVisibleToPlayers, setSceneFormVisibleToPlayers] = useState(false);

  const openSceneModal = () => {
    setSceneFormName('');
    setSceneFormType('grid');
    setSceneFormImageUrl('');
    setSceneFormDescription('');
    setSceneFormShowGrid(false);
    setIsSceneModalOpen(true);
  };

  return {
    isSceneModalOpen,
    sceneFormName,
    sceneFormType,
    sceneFormImageUrl,
    sceneFormDescription,
    sceneFormShowGrid,
    sceneFormVisibleToPlayers,
    setSceneFormName,
    setSceneFormType,
    setSceneFormImageUrl,
    setSceneFormDescription,
    setSceneFormShowGrid,
    setSceneFormVisibleToPlayers,
    openSceneModal,
    closeSceneModal: () => setIsSceneModalOpen(false),
  };
}
