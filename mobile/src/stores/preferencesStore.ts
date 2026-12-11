import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
interface PreferencesState { language: 'en' | 'hi'; darkMode: boolean; hydrated: boolean; setLanguage: (language: 'en' | 'hi') => void; toggleTheme: () => void; hydrate: () => Promise<void>; }
export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  language: 'en', darkMode: false, hydrated: false,
  setLanguage: (language) => { set({ language }); void AsyncStorage.setItem('km_language', language); },
  toggleTheme: () => { const darkMode = !get().darkMode; set({ darkMode }); void AsyncStorage.setItem('km_dark_mode', String(darkMode)); },
  hydrate: async () => { try { const [language, theme] = await Promise.all([AsyncStorage.getItem('km_language'), AsyncStorage.getItem('km_dark_mode')]); set({ language: language === 'hi' ? 'hi' : 'en', darkMode: theme === 'true' }); } catch { /* Stored preferences are optional; defaults remain usable. */ } finally { set({ hydrated: true }); } }
}));
