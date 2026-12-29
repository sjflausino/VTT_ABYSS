import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export function useAuthBootstrap() {
  const { checkAuth, fetchUsers, setIsLoginModalOpen } = useAuthStore();

  useEffect(() => {
    checkAuth().then((isAuthed) => {
      fetchUsers();
      if (!isAuthed) {
        setIsLoginModalOpen(true);
      }
    });
  }, [checkAuth, fetchUsers, setIsLoginModalOpen]);
}
