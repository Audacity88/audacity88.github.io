export type Theme = 'dark' | 'light'

export const THEME_KEY = 'irreducible-theme'

export function readTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function applyTheme(theme: Theme, persist: boolean) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  if (!persist) return
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Private mode can block storage. The page still switches for this visit.
  }
}
