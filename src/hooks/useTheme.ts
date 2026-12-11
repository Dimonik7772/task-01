import { useCallback, useState } from 'react'

export type Theme = 'light' | 'dark'

// The inline script in index.html sets the `dark` class before first paint.
function readTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)

  const toggle = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage can be blocked; the theme still changes for this session.
    }
    setTheme(next)
  }, [theme])

  return { theme, toggle }
}
