import { useState } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import { postAuthPassword } from '../api';

interface UseKeeperSecurityParams {
  showNotice: (msg: string) => void;
}

export function useKeeperSecurity({ showNotice }: UseKeeperSecurityParams) {
  const setUsers = useAuthStore((state) => state.setUsers);

  // Estado de Gestão de Senhas
  const [currentKeeperPass, setCurrentKeeperPass] = useState('');
  const [newKeeperPass, setNewKeeperPass] = useState('');
  const [confirmKeeperPass, setConfirmKeeperPass] = useState('');
  const [userPasswordEdits, setUserPasswordEdits] = useState<Record<string, string>>({});

  const handleChangeKeeperPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newKeeperPass !== confirmKeeperPass) {
      showNotice('⚠️ A confirmação da nova senha não confere.');
      return;
    }
    try {
      const { ok, data } = await postAuthPassword({
        isKeeperMaster: true,
        currentPassword: currentKeeperPass || undefined,
        newPassword: newKeeperPass,
      });
      if (!ok) {
        showNotice(`⚠️ ${data.error || 'Erro ao atualizar senha'}`);
        return;
      }
      if (data.users) setUsers(data.users);
      setCurrentKeeperPass('');
      setNewKeeperPass('');
      setConfirmKeeperPass('');
      showNotice('✓ Senha Mestre do Guardião atualizada com sucesso!');
    } catch (e) {
      showNotice('⚠️ Falha de conexão ao salvar senha.');
    }
  };

  const handleUpdateUserPassword = async (userId: string, username: string, newPassword: string) => {
    try {
      const { ok, data } = await postAuthPassword({
        userId,
        newPassword,
      });
      if (ok) {
        if (data.users) setUsers(data.users);
        setUserPasswordEdits((prev) => ({ ...prev, [userId]: '' }));
        showNotice(
          newPassword
            ? `✓ Nova senha definida para "${username}".`
            : `🔓 Senha removida de "${username}" (acesso livre em 1 clique).`
        );
      }
    } catch (e) {
      showNotice('⚠️ Erro ao atualizar senha do usuário.');
    }
  };

  return {
    currentKeeperPass,
    setCurrentKeeperPass,
    newKeeperPass,
    setNewKeeperPass,
    confirmKeeperPass,
    setConfirmKeeperPass,
    userPasswordEdits,
    setUserPasswordEdits,
    handleChangeKeeperPassword,
    handleUpdateUserPassword,
  };
}

export type KeeperSecurityState = ReturnType<typeof useKeeperSecurity>;
