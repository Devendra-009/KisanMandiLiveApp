import { useCopy } from '../i18n/copy';
import React, { useContext } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { ScrollFieldFocus, useScreenTheme } from './Screen';
export function Button({ title, onPress, loading, disabled, secondary, style }: { title: string; onPress: () => void; loading?: boolean; disabled?: boolean; secondary?: boolean; style?: ViewStyle }) {
  const { COLORS, styles } = useScreenTheme();
  return <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading} style={[ui.button, { backgroundColor: secondary ? COLORS.light : COLORS.accent, borderColor: COLORS.border }, secondary && ui.buttonSecondary, (disabled || loading) && { opacity: .55 }, style]}>{loading ? <ActivityIndicator color={secondary ? COLORS.primary : '#fff'}/> : <Text style={[ui.buttonText, secondary && { color: COLORS.primary }]}>{title}</Text>}</Pressable>;
}
export function Field({ label, error, multiline, style, onFocus, ...props }: TextInputProps & { label?: string; error?: string }) {
  const { COLORS, styles } = useScreenTheme();
  const revealField = useContext(ScrollFieldFocus);
  return <View style={{ marginBottom: 12 }}>{label ? <Text style={styles.label}>{label}</Text> : null}<TextInput placeholderTextColor={COLORS.muted} selectionColor={COLORS.primary} {...props} onFocus={event => { onFocus?.(event); revealField?.(); }} multiline={multiline} style={[ui.input, { color: COLORS.text, backgroundColor: COLORS.card, borderColor: COLORS.border }, multiline && { minHeight: 96, textAlignVertical: 'top' }, style as any, error && { borderColor: COLORS.danger }]}/>{error ? <Text style={{ color: COLORS.danger, fontSize: 11, marginTop: 4 }}>{error}</Text> : null}</View>;
}
export function Avatar({ uri, name, size = 42 }: { uri?: string; name?: string; size?: number }) {
  const { COLORS, styles } = useScreenTheme();
  const initials = (name || 'K').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  return <View style={{ width: size, height: size, borderRadius: size/2, backgroundColor: COLORS.light, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>{uri ? <Image source={{ uri }} style={{ width: size, height: size }}/> : <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: size * .32 }}>{initials}</Text>}</View>;
}
export function Header({ title, right, onBack }: { title: string; right?: React.ReactNode; onBack?: () => void }) {
  const { COLORS, styles } = useScreenTheme();
  return <View style={[styles.between, { paddingVertical: 10, marginBottom: 8 }]}>{onBack ? <Pressable onPress={onBack} style={{ padding: 5 }}><Text style={{ color: COLORS.primary, fontSize: 23 }}>‹</Text></Pressable> : <View/>}<Text style={{ fontWeight: '800', fontSize: 19, color: COLORS.text, flex: 1, textAlign: onBack ? 'center' : 'left' }}>{title}</Text>{right || <View style={{ width: 20 }}/>}</View>;
}
export function EmptyState({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  const { COLORS, styles } = useScreenTheme();
  return <View style={{ alignItems: 'center', paddingVertical: 38, paddingHorizontal: 20 }}><Text style={{ fontSize: 38, marginBottom: 10 }}>🌱</Text><Text style={{ color: COLORS.text, fontWeight: '800', fontSize: 16, textAlign: 'center' }}>{title}</Text>{subtitle ? <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 6 }]}>{subtitle}</Text> : null}{action ? <View style={{ marginTop: 14 }}>{action}</View> : null}</View>;
}
export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  return <View style={[styles.card, { alignItems: 'center', borderColor: COLORS.danger }]}><Text style={{ color: COLORS.danger, fontSize: 14, fontWeight: '800' }}>{copy("Couldn't load this section")}</Text><Text style={[styles.subtitle, { textAlign: 'center', marginVertical: 8 }]}>{message}</Text>{retry ? <Button title={copy("Try again")} onPress={retry} secondary/> : null}</View>;
}
export function Loading({ label }: { label?: string }) { const { copy } = useCopy(); const { COLORS, styles } = useScreenTheme(); return <View style={{ padding: 28, alignItems: 'center' }}><ActivityIndicator color={COLORS.primary}/><Text style={[styles.small, { marginTop: 8 }]}>{label ?? copy('Loading...')}</Text></View>; }
const ui = StyleSheet.create({ button: { minHeight: 48, borderRadius: 13, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' }, buttonSecondary: { borderWidth: 1 }, buttonText: { color: '#fff', fontSize: 14, fontWeight: '800' }, input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14 } });
