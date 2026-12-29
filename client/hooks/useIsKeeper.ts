import { useAuthStore } from '../store/authStore';

export function useIsKeeper() {
  const currentUser = useAuthStore((s) => s.currentUser);
  return !currentUser || currentUser.role === 'keeper';
}
