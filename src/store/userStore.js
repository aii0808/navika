import { create } from 'zustand'

export const useUserStore = create((set) => {
  // Ambil state tersimpan di localStorage
  const savedUser = localStorage.getItem('navika_session_user')
  const savedTenant = localStorage.getItem('navika_session_tenant')

  return {
    currentUser: savedUser ? JSON.parse(savedUser) : null,
    tenant: savedTenant ? JSON.parse(savedTenant) : null,
    isAuthenticated: !!savedUser,

    login: (user, tenant) => {
      localStorage.setItem('navika_session_user', JSON.stringify(user))
      if (tenant) {
        localStorage.setItem('navika_session_tenant', JSON.stringify(tenant))
      }
      set({ currentUser: user, tenant: tenant, isAuthenticated: true })
    },

    logout: () => {
      localStorage.removeItem('navika_session_user')
      localStorage.removeItem('navika_session_tenant')
      set({ currentUser: null, tenant: null, isAuthenticated: false })
    },

    updateTenant: (updatedTenant) => {
      localStorage.setItem('navika_session_tenant', JSON.stringify(updatedTenant))
      set({ tenant: updatedTenant })
    }
  }
})
