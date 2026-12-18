import React, { useState } from 'react';
import { Alert, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth';
import type { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field, Header } from '../components/UI';
import { useCopy } from '../i18n/copy';

export default function ForgotPasswordScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>) {
  const { copy } = useCopy();
  const { styles } = useScreenTheme();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const send = useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: (_result, address) => { setSentTo(address); setCode(''); },
    onError: error => Alert.alert(copy('Action failed'), error.message),
  });
  const reset = useMutation({
    mutationFn: () => authService.resetPassword(sentTo, code, password),
    onSuccess: () => { navigation.goBack(); Alert.alert(copy('Password updated. Sign in again.')); },
    onError: error => Alert.alert(copy('Action failed'), error.message),
  });
  return <Screen scroll><Header title={copy('Reset password')} onBack={navigation.goBack}/>
    {!sentTo ? <>
      <Field label={copy('Email address')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/>
      <Button title={copy('Send reset code')} loading={send.isPending} disabled={!email.includes('@')}
        onPress={() => send.mutate(email.trim().toLowerCase())}/>
    </> : <>
      <Text style={styles.subtitle}>{copy('If eligible, the account will receive an eight-digit code by email.')}</Text>
      <Field label={copy('Reset code')} value={code} onChangeText={setCode} maxLength={8} keyboardType="number-pad" autoComplete="one-time-code"/>
      <Field label={copy('New password')} value={password} onChangeText={setPassword} secureTextEntry maxLength={72}/>
      <Field label={copy('Confirm password')} value={confirm} onChangeText={setConfirm} secureTextEntry maxLength={72}/>
      <Button title={copy('Reset password')} loading={reset.isPending} disabled={code.length !== 8 || password.length < 8 || password !== confirm}
        onPress={() => reset.mutate()}/>
      <Button title={copy('Use another email')} secondary onPress={() => setSentTo('')}/>
    </>}
  </Screen>;
}
