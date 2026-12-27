import { create } from 'zustand'

export const THEME_OPTIONS = [
  { id: 'sapphire', name: 'Royal Sapphire Blue', hex: '#1d4ed8', category: 'Biru Mewah, Korporat & Eksklusif' },
  { id: 'burgundy', name: 'Royal Burgundy', hex: '#881337', category: 'Kemewahan & Eksklusif Modern' },
  { id: 'emerald', name: 'Artisan Emerald', hex: '#188038', category: 'Kafe Modern & Segar Alami' },
  { id: 'gold', name: 'Prestige Amber Gold', hex: '#b45309', category: 'Premium, Elegan & Hangat' },
  { id: 'titanium', name: 'Obsidian Slate', hex: '#3c4043', category: 'Clean Monokromatik Minimalis' },
]

export const useThemeStore = create((set, get) => {
  const savedTheme = localStorage.getItem('navika_theme_color') || 'burgundy'
  const savedDarkMode = localStorage.getItem('navika_dark_mode') !== 'false'

  // Terapkan atribut ke dokumen
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', savedTheme)
    if (savedDarkMode) {
      document.documentElement.classList.add('dark')
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.classList.add('light')
    }
  }

  return {
    themeColor: savedTheme,
    isDarkMode: savedDarkMode,

    setThemeColor: (color) => {
      localStorage.setItem('navika_theme_color', color)
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', color)
      }
      set({ themeColor: color })
    },

    toggleDarkMode: () => {
      const nextMode = !get().isDarkMode
      localStorage.setItem('navika_dark_mode', String(nextMode))
      if (typeof document !== 'undefined') {
        if (nextMode) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.remove('dark')
          document.documentElement.classList.add('light')
        }
      }
      set({ isDarkMode: nextMode })
    },

    setDarkMode: (isDark) => {
      localStorage.setItem('navika_dark_mode', String(isDark))
      if (typeof document !== 'undefined') {
        if (isDark) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.remove('dark')
          document.documentElement.classList.add('light')
        }
      }
      set({ isDarkMode: isDark })
    }
  }
})
