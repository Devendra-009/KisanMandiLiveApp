import { useCopy } from '../i18n/copy';
import React, { useState } from 'react';
import { Alert, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth';
import type { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field, Header } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;
export default function ForgotPasswordScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const [email, setEmail] = useState(''); const mutation = useMutation({ mutationFn: () => authService.forgotPassword(email.trim().toLowerCase()), onSuccess: () => Alert.alert('Request sent', 'If the email is registered, you will receive password reset instructions.'), onError: e => Alert.alert('Unable to send request', (e as Error).message) });
  return <Screen scroll><Header title={copy("Reset password")} onBack={() => navigation.goBack()}/><Text style={[styles.title, { marginTop: 24 }]}>{copy("Forgot your password?")}</Text><Text style={[styles.subtitle, { marginVertical: 12 }]}>{copy("Enter the email address associated with your account. The server will send reset instructions if supported.")}</Text><Field label={copy("Email address")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com"/><Button title={copy("Send reset instructions")} loading={mutation.isPending} disabled={!email.includes('@')} onPress={() => mutation.mutate()}/></Screen>;
}
