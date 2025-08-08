// Theme management utilities
export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'atrium:theme';
const DEFAULT_THEME: Theme = 'light';

// Get theme from localStorage or default
export const getStoredTheme = (): Theme => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored === 'dark' || stored === 'light') ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

// Store theme preference
export const setStoredTheme = (theme: Theme): void => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    console.warn('Failed to store theme preference');
  }
};

// Apply theme to document
export const applyTheme = (theme: Theme): void => {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.classList.toggle('light', theme === 'light');
};

// Initialize theme on app load
export const initializeTheme = (): Theme => {
  const theme = getStoredTheme();
  applyTheme(theme);
  return theme;
};