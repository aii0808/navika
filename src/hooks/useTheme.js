import { useThemeStore, THEME_OPTIONS } from '../store/themeStore'

export const useTheme = () => {
  const { themeColor, isDarkMode, setThemeColor, toggleDarkMode, setDarkMode } = useThemeStore()

  return {
    themeColor,
    isDarkMode,
    themeOptions: THEME_OPTIONS,
    setThemeColor,
    toggleDarkMode,
    setDarkMode
  }
}
