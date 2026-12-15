import { useAppData } from './useAppData';

export function useAuth() {
  const { currentUser, login, register, logout, updateProfile } = useAppData();
  return {
    user: currentUser,
    isAuthenticated: Boolean(currentUser),
    login,
    register,
    logout,
    updateProfile,
  };
}
