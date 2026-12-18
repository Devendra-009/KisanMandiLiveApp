import { LocationFields } from '../components/LocationFields';
import { useCopy } from '../i18n/copy';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { useAuthStore } from '../stores/authStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field, Header } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;
export default function SettingsScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const user = useAuthStore(s => s.user); const setSession = useAuthStore(s => s.setSession); const lang = usePreferencesStore(s => s.language); const setLanguage = usePreferencesStore(s => s.setLanguage); const dark = usePreferencesStore(s => s.darkMode); const toggleTheme = usePreferencesStore(s => s.toggleTheme);
  const [name, setName] = useState(user?.name ?? user?.fullName ?? ''); const [bio, setBio] = useState(user?.bio ?? ''); const [village, setVillage] = useState(user?.village ?? ''); const [district, setDistrict] = useState(user?.district ?? ''); const [state, setState] = useState(user?.state ?? '');
  const mutation = useMutation({ mutationFn: () => contentService.updateProfile({ fullName: name.trim(), bio: bio.trim(), village: village.trim(), district: district.trim(), state: state.trim() }), onSuccess: result => { setSession({ ...user, ...(result?.user ?? result), name: result?.name ?? name } as any); Alert.alert(copy("Saved"), 'Your profile was updated.'); }, onError: e => Alert.alert(copy("Update failed"), (e as Error).message) });
  return <Screen scroll><Header title={copy("Settings")} onBack={() => navigation.goBack()}/><Text style={[styles.label, { marginTop: 12 }]}>{copy("Language")}</Text><View style={[styles.row, { gap: 8, marginBottom: 18 }]}>{(['en','hi'] as const).map(x => <Pressable key={x} onPress={() => setLanguage(x)} style={{ flex: 1, padding: 13, borderRadius: 12, backgroundColor: lang === x ? COLORS.light : COLORS.card, borderWidth: 1, borderColor: lang === x ? COLORS.primary : COLORS.border }}><Text style={{ textAlign: 'center', fontWeight: '800', color: COLORS.text }}>{x === 'en' ? 'English' : '\u0939\u093f\u0902\u0926\u0940'}</Text></Pressable>)}</View>
    <Text style={styles.label}>{copy("Appearance")}</Text><Pressable onPress={toggleTheme} style={[styles.between, styles.card]}><Text style={{ color: COLORS.text, fontWeight: '700' }}>{copy("Dark mode")}</Text><Text style={{ color: COLORS.primary, fontWeight: '900' }}>{copy(dark ? 'ON' : 'OFF')}</Text></Pressable>
    <Text style={[styles.label, { marginTop: 8 }]}>{copy("Edit profile")}</Text><Field label={copy("Full name")} value={name} onChangeText={setName}/><Field label={copy("Bio")} value={bio} onChangeText={setBio} multiline/><Field label={copy("Village")} value={village} onChangeText={setVillage}/><LocationFields state={state} district={district} onState={setState} onDistrict={setDistrict}/><Button title={copy("Save profile changes")} loading={mutation.isPending} onPress={() => mutation.mutate()}/>
    <Text style={[styles.small, { marginTop: 18 }]}>{copy("For account deletion and personal-data requests, use the account management process provided by the KisanMandi Live service.")}</Text>
  </Screen>;
}
