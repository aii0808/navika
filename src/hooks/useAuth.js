import { useUserStore } from '../store/userStore'

export const useAuth = () => {
  const { currentUser, tenant, isAuthenticated, login, logout, updateTenant } = useUserStore()

  const isOwner = currentUser?.role === 'owner'
  const isKasir = currentUser?.role === 'kasir'

  return {
    currentUser,
    tenant,
    isAuthenticated,
    isOwner,
    isKasir,
    login,
    logout,
    updateTenant
  }
}
