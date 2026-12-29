import { useState } from 'react';
import { useWorldStore, WorldInfo } from '../../../../store/worldStore';
import { exportWorldBackup } from '../api';

interface UseKeeperWorldsParams {
  showNotice: (msg: string) => void;
}

export function useKeeperWorlds({ showNotice }: UseKeeperWorldsParams) {
  const { createWorld, updateWorld, switchWorld, clearWorldHistory, deleteWorld } = useWorldStore();

  // Estado do formulário de Nova Mesa / História
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEra, setNewEra] = useState('Call of Cthulhu 7E • 1920s');
  const [newSessionLabel, setNewSessionLabel] = useState('Session 01');
  const [newInGameDate, setNewInGameDate] = useState('Outubro de 1925');
  const [newDescription, setNewDescription] = useState('');
  const [newSeedStarter, setNewSeedStarter] = useState(false);

  // Estado de edição de Mesa existente
  const [editingWorld, setEditingWorld] = useState<WorldInfo | null>(null);

  const handleCreateWorld = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const ok = await createWorld({
      name: newName.trim(),
      era: newEra,
      sessionLabel: newSessionLabel,
      inGameDate: newInGameDate,
      description: newDescription,
      seedStarterContent: newSeedStarter,
      activateImmediately: true,
    });
    if (ok) {
      setIsCreateModalOpen(false);
      setNewName('');
      setNewDescription('');
      showNotice(`Nova história "${newName}" criada com banco SQLite próprio e ativada!`);
    }
  };

  const handleSaveEditWorld = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWorld) return;
    const ok = await updateWorld(editingWorld.id, {
      name: editingWorld.name,
      era: editingWorld.era,
      sessionLabel: editingWorld.sessionLabel,
      inGameDate: editingWorld.inGameDate,
      description: editingWorld.description,
    });
    if (ok) {
      setEditingWorld(null);
      showNotice('Informações da mesa atualizadas!');
    }
  };

  const handleExportWorld = async (world: WorldInfo) => {
    try {
      const ok = await exportWorldBackup(world.id);
      if (ok) {
        showNotice(`Backup JSON de "${world.name}" exportado com sucesso!`);
      }
    } catch (e) {
      console.error('Erro ao exportar backup:', e);
    }
  };

  const handleDeleteWorld = async (world: WorldInfo) => {
    if (
      window.confirm(
        `Deseja excluir permanentemente a mesa "${world.name}" e seu banco de dados (${world.dbFile})?`
      )
    ) {
      const ok = await deleteWorld(world.id);
      if (ok) showNotice(`Mesa "${world.name}" excluída.`);
    }
  };

  const handleSwitchWorld = async (world: WorldInfo) => {
    const ok = await switchWorld(world.id);
    if (ok) {
      showNotice(`Banco "${world.dbFile}" carregado! Mesa ativa: ${world.name}`);
    }
  };

  const handleClearHistory = async (world: WorldInfo) => {
    if (
      window.confirm(
        `Deseja limpar todo o histórico de mensagens e rolagens da mesa "${world.name}"?`
      )
    ) {
      const ok = await clearWorldHistory(world.id);
      if (ok) showNotice('Histórico de sessão limpo com sucesso.');
    }
  };

  return {
    isCreateModalOpen,
    setIsCreateModalOpen,
    newName,
    setNewName,
    newEra,
    setNewEra,
    newSessionLabel,
    setNewSessionLabel,
    newInGameDate,
    setNewInGameDate,
    newDescription,
    setNewDescription,
    newSeedStarter,
    setNewSeedStarter,
    editingWorld,
    setEditingWorld,
    handleCreateWorld,
    handleSaveEditWorld,
    handleExportWorld,
    handleDeleteWorld,
    handleSwitchWorld,
    handleClearHistory,
  };
}

export type KeeperWorldsState = ReturnType<typeof useKeeperWorlds>;
