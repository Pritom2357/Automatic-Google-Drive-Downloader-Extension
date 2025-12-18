import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light')
  const [mounted, setMounted] = useState(false)

  // Load theme from storage on mount
  useEffect(() => {
    chrome.storage.local.get(['theme'], (result) => {
      const savedTheme = result.theme || 'light'
      setTheme(savedTheme)
      applyTheme(savedTheme)
      setMounted(true)
    })
  }, [])

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement
    if (newTheme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    applyTheme(newTheme)
    chrome.storage.local.set({ theme: newTheme })
  }

  return { theme, toggleTheme, mounted }
}
