import React from 'react';
import { Alert, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { Avatar, Button, Header } from '../components/UI';
import { Screen, useScreenTheme } from '../components/Screen';
import { contentService } from '../services/content';
import { countValue, displayName, entityId } from '../utils/normalize';
import { useCopy } from '../i18n/copy';
import type { RootStackParamList } from '../types';

export default function ProfileScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Profile'>) {
  const { styles } = useScreenTheme();
  const { copy } = useCopy();
  const user = useAuthStore(state => state.user);
  const signOut = useAuthStore(state => state.signOut);
  const id = entityId(user);
  const profile = useQuery({ queryKey: ['user', id], queryFn: () => contentService.userProfile(id), enabled: Boolean(id) });
  const follow = useQuery({ queryKey: ['follow-status', id, id], queryFn: () => contentService.followStatus(id), enabled: Boolean(id) });
  const details = profile.data?.user ?? profile.data ?? user;
  const confirmLogout = () => Alert.alert(copy('Log out'), copy('Are you sure you want to log out?'), [
    { text: copy('Cancel'), style: 'cancel' },
    { text: copy('Log out'), style: 'destructive', onPress: () => void signOut() },
  ]);
  return <Screen scroll>
    <Header title={copy('Profile')} onBack={navigation.goBack}/>
    <View style={{ alignItems: 'center', paddingVertical: 20 }}>
      <Avatar uri={user?.profileImage} name={displayName(user)} size={80}/>
      <Text style={styles.title}>{displayName(user)}</Text>
      <Text style={styles.subtitle}>{user?.email || user?.phone || user?.mobile}</Text>
      <Text style={styles.subtitle}>{copy(user?.role || 'User')}</Text>
      <Text style={styles.subtitle}>{[user?.village, user?.district, user?.state].filter(Boolean).join(', ')}</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.label}>{copy('Posts')}: {details?.postCount ?? '–'}</Text>
      <Button title={copy('Followers') + ' · ' + (follow.data?.followersCount ?? countValue(details?.followers))}
        secondary disabled={!id} onPress={() => navigation.navigate('Followers', { userId: id, mode: 'followers' })}/>
      <Button title={copy('Following')} secondary disabled={!id} style={{ marginTop: 8 }}
        onPress={() => navigation.navigate('Followers', { userId: id, mode: 'following' })}/>
    </View>
    <View style={{ gap: 9 }}>
      <Button title={copy("My posts")} onPress={() => navigation.navigate("MyPosts")}/>
      <Button title={copy('Settings & edit profile')} onPress={() => navigation.navigate('Settings')}/>
      {user?.role === 'admin' && <Button title={copy('Admin')} secondary onPress={() => navigation.navigate('AdminPanel')}/>}
      <Button title={copy('Log out')} secondary onPress={confirmLogout}/>
    </View>
  </Screen>;
}
