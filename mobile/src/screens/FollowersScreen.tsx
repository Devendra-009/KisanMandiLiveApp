import { useCopy } from '../i18n/copy';
import React from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { API_ROUTES } from '../config/api';
import { asArray, normalizeUser } from '../utils/normalize';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Avatar, EmptyState, ErrorState, Header, Loading } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'Followers'>;
export default function FollowersScreen({ route, navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const { userId, mode } = route.params; const path = mode === 'followers' ? API_ROUTES.users.followers(userId) : API_ROUTES.users.following(userId);
  const query = useQuery({ queryKey: [mode, userId], queryFn: async () => { const { data } = await api.get(path); return asArray(data).map(row => normalizeUser((mode === "followers" ? row.follower : row.following) ?? row)).filter(user => user !== null); } });
  return <Screen><Header title={copy(mode === 'followers' ? 'Followers' : 'Following')} onBack={() => navigation.goBack()}/>{query.isLoading ? <Loading/> : query.isError ? <ErrorState message={(query.error as Error).message}/> : <FlatList data={query.data} keyExtractor={(u, i) => String(u._id ?? u.id ?? i)} ListEmptyComponent={<EmptyState title={copy(mode === 'followers' ? 'No followers yet' : 'Not following anyone yet')}/>} renderItem={({item}) => <Pressable onPress={() => navigation.navigate('UserProfile', { userId: String(item._id ?? item.id) })} style={[styles.row, { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border }]}><Avatar uri={item.profileImage} name={item.name ?? item.fullName}/><Text style={{ color: COLORS.text, fontWeight: '800', marginLeft: 10 }}>{item.name ?? item.fullName ?? item.username ?? copy('KisanMandi User')}</Text></Pressable>}/>}</Screen>;
}
