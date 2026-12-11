import { useCopy } from '../i18n/copy';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Google from 'expo-auth-session/providers/google';
import { ResponseType } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth';
import { useAuthStore } from '../stores/authStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field } from '../components/UI';
import { t } from '../i18n/translations';
WebBrowser.maybeCompleteAuthSession();
type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;
export default function LoginScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const lang = usePreferencesStore(s => s.language); const setSession = useAuthStore(s => s.setSession);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const mutation = useMutation({ mutationFn: () => authService.login({ identifier: email.trim(), password }), onSuccess: result => setSession(result.user), onError: e => Alert.alert(copy("Login failed"), (e as Error).message) });
  return <Screen scroll contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
    <View style={{ alignItems: 'center', marginBottom: 28 }}><Text style={{ fontSize: 52 }}>🌾</Text><Text style={{ color: COLORS.primary, fontSize: 26, fontWeight: '900' }}>{t('appName', lang)}</Text><Text style={styles.subtitle}>{t('signInSub', lang)}</Text></View>
    <Text style={[styles.title, { marginBottom: 18 }]}>{t('signInHeading', lang)}</Text>
    <Field label={copy("Email or phone number")} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder={copy("Email or 10-digit phone number")}/>
    <Field label={t('password', lang)} value={password} onChangeText={setPassword} secureTextEntry placeholder={copy("Enter your password")}/>
    <Button title={t('login', lang)} loading={mutation.isPending} disabled={email.trim().length < 3 || password.length < 8} onPress={() => mutation.mutate()}/>
    {googleConfigured && <GoogleSignIn />}
    <View style={[styles.row, { justifyContent: 'center', marginTop: 22 }]}><Text style={styles.subtitle}>{copy("New to KisanMandi?")} </Text><Pressable onPress={() => navigation.navigate('Register')}><Text style={{ color: COLORS.primary, fontWeight: '900' }}>{t('signup', lang)}</Text></Pressable></View>
    <Text style={[styles.small, { textAlign: 'center', marginTop: 25 }]}>{copy("By continuing, you agree to use the platform responsibly and share accurate agricultural information.")}</Text>
  </Screen>;
}

const googleClientId = Platform.select({
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  default: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});
const googleConfigured = Boolean(googleClientId);

function GoogleSignIn() {
  const { copy } = useCopy();
  const setSession = useAuthStore(s => s.setSession);
  const [googleRequest, googleResponse, promptGoogle] = Google.useAuthRequest({ androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID, iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID, webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID, responseType: ResponseType.IdToken, scopes: ['openid', 'profile', 'email'] });
  const googleMutation = useMutation({ mutationFn: (idToken: string) => authService.googleLogin(idToken), onSuccess: result => setSession(result.user), onError: e => Alert.alert(copy("Google sign-in failed"), (e as Error).message) });
  useEffect(() => { if (googleResponse?.type === 'success') { const idToken = (googleResponse as any).params?.id_token ?? (googleResponse as any).authentication?.idToken; if (idToken) googleMutation.mutate(idToken); else Alert.alert(copy("Google sign-in failed"), 'Google did not return an ID token. Check your OAuth configuration.'); } }, [googleResponse]);
  return <Button title={copy("Continue with Google")} secondary loading={googleMutation.isPending}
    disabled={!googleRequest} onPress={() => void promptGoogle()} />;
}
