import { useState } from 'react';
export function useTheme() { const [theme, setTheme] = useState<'light' | 'dark'>('light'); return { theme, toggleTheme: () => setTheme((value) => value === 'light' ? 'dark' : 'light') }; }
