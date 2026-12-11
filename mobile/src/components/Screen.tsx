import React, { createContext, useCallback, useEffect, useRef } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, TextInput, StyleSheet, View, ViewStyle, ScrollViewProps, StatusBar } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { usePreferencesStore } from '../stores/preferencesStore';
const lightColors = { primary: '#176B3A', primaryDark: '#0F512B', light: '#E5F2E7', bg: '#F5F8F3', card: '#FFFFFF', text: '#26352D', muted: '#718078', border: '#E2E9E2', danger: '#C0392B', orange: '#9C5305', onAccent: '#FFFFFF', accent: '#176B3A', heart: '#BE3448', bookmark: '#855600' };
const darkColors = {
  primary: '#94DDB0', primaryDark: '#B2EFC7', light: '#21382A', bg: '#101A14',
  card: '#18271E', text: '#EFF6F0', muted: '#B3C7B9', border: '#405649',
  danger: '#FF9E96', orange: '#FFBF72', onAccent: '#FFFFFF',
  accent: '#176B3A', heart: '#FF9AA7', bookmark: '#FFD27A',
};

export const ScrollFieldFocus = createContext<(() => void) | null>(null);

export function Screen({ children, scroll = false, contentStyle, refreshControl, tab = false, keyboard = false }: {
  children: React.ReactNode; scroll?: boolean; contentStyle?: ViewStyle;
  refreshControl?: ScrollViewProps['refreshControl']; tab?: boolean; keyboard?: boolean;
}) {
  const dark = usePreferencesStore(s => s.darkMode);
  const { COLORS, styles } = useScreenTheme();
  const edges: Edge[] = tab ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom'];
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const revealField = useCallback(() => {
    requestAnimationFrame(() => {
      const focused = TextInput.State.currentlyFocusedInput();
      const viewport = scrollRef.current;
      const keyboardTop = Keyboard.metrics()?.screenY;
      if (!focused || !viewport || keyboardTop === undefined) return;
      viewport.measureInWindow((_x, top, _width, height) => {
        focused.measureInWindow((_left, y, _fieldWidth, fieldHeight) => {
          const visibleBottom = Math.min(top + height, keyboardTop);
          const hidden = y + fieldHeight + 16 - visibleBottom;
          if (hidden > 0) viewport.scrollTo({ y: offset.current + hidden, animated: true });
        });
      });
    });
  }, []);
  useEffect(() => {
    if (!scroll) return;
    const listener = Keyboard.addListener('keyboardDidShow', revealField);
    return () => listener.remove();
  }, [scroll, revealField]);

  return <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: COLORS.bg }]}>
    <StatusBar barStyle={dark ? 'light-content' : 'dark-content'}/>
    <KeyboardAvoidingView enabled={scroll || keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.safe}>
      {scroll ? <ScrollFieldFocus.Provider value={revealField}>
        <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          refreshControl={refreshControl} contentContainerStyle={[styles.content, contentStyle]}
          onLayout={revealField} scrollEventThrottle={16}
          onScroll={event => { offset.current = event.nativeEvent.contentOffset.y; }}>
          {children}
        </ScrollView>
      </ScrollFieldFocus.Provider> : <View style={[styles.content, { flex: 1 }, contentStyle]}>{children}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const createStyles = (COLORS: typeof lightColors) => StyleSheet.create({ safe: { flex: 1 }, content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 28 }, row: { flexDirection: 'row', alignItems: 'center' }, between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, card: { backgroundColor: COLORS.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 }, title: { color: COLORS.text, fontSize: 21, fontWeight: '800' }, subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 19 }, label: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginBottom: 6 }, small: { color: COLORS.muted, fontSize: 11 }, gap: { height: 12 } });

const lightTheme = { COLORS: lightColors, styles: createStyles(lightColors) };
const darkTheme = { COLORS: darkColors, styles: createStyles(darkColors) };

export function useScreenTheme() {
  return usePreferencesStore(state => state.darkMode ? darkTheme : lightTheme);
}
