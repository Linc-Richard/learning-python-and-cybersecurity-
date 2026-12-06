import { useEffect, useState } from 'react'
import { readSetting, writeSetting } from '../services/storage'

export const THEMES = { DARK: 'dark', LIGHT: 'light' }

/**
 * Theme hook. The chosen theme is stored in localStorage and applied to
 * the <html data-theme="..."> attribute so CSS variables switch.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    readSetting('theme', THEMES.DARK) === THEMES.LIGHT ? THEMES.LIGHT : THEMES.DARK,
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    writeSetting('theme', theme)
  }, [theme])

  const toggleTheme = () =>
    setTheme((current) => (current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK))

  return { theme, toggleTheme }
}