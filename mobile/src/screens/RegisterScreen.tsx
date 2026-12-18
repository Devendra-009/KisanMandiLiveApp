import { LocationFields } from '../components/LocationFields';
import { catalogName } from '../i18n/catalog';
import { useCopy } from '../i18n/copy';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth';
import { useAuthStore } from '../stores/authStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field, Header } from '../components/UI';
import { t } from '../i18n/translations';
type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;
export default function RegisterScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const lang = usePreferencesStore(s => s.language); const setSession = useAuthStore(s => s.setSession);
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [mobile, setMobile] = useState(''); const [password, setPassword] = useState('');  const [state, setState] = useState(''); const [district, setDistrict] = useState('');
  const mutation = useMutation({ mutationFn: () => authService.register({ fullName: name.trim(), email: email.trim().toLowerCase(), phone: mobile.trim(), password, role: "farmer", state: state.trim(), district: district.trim() }), onSuccess: r => setSession(r.user), onError: e => Alert.alert(copy("Registration failed"), (e as Error).message) });
  const valid = name.trim().length >= 3 && name.trim().length <= 50 &&
    (!email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) &&
    (!mobile.trim() || /^\d{10}$/.test(mobile.trim())) &&
    Boolean(email.trim() || mobile.trim()) && password.length >= 8;
  return <Screen scroll><Header title={t('signup', lang)} onBack={() => navigation.goBack()}/><Text style={[styles.title, { marginTop: 12 }]}>{t('registerHeading', lang)}</Text><Text style={[styles.subtitle, { marginBottom: 18 }]}>{t('registerSub', lang)}</Text>
    <Field label={t('fullName', lang)} value={name} onChangeText={setName} placeholder={copy("Your full name")}/><Field label={t('email', lang)} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="name@example.com"/><Field label={t('phone', lang)} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" placeholder={copy("10-digit phone number")}/><Field label={t('password', lang)} value={password} onChangeText={setPassword} secureTextEntry placeholder={copy("At least 8 characters")}/>
    <LocationFields state={state} district={district} onState={setState} onDistrict={setDistrict}/>
    <Button title={t('signup', lang)} loading={mutation.isPending} disabled={!valid} onPress={() => mutation.mutate()}/><View style={[styles.row, { justifyContent: 'center', marginTop: 18 }]}><Text style={styles.subtitle}>{copy("Already have an account?")} </Text><Pressable onPress={() => navigation.navigate('Login')}><Text style={{ color: COLORS.primary, fontWeight: '900' }}>{copy("Login")}</Text></Pressable></View>
  </Screen>;
}
