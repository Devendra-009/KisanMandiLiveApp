import { useCopy } from '../i18n/copy';
import React from 'react';
import { Alert, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { contentService } from '../services/content';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Avatar, Button, ErrorState, Header, Loading } from '../components/UI';
import { displayName, countValue, entityId } from '../utils/normalize';
type Props = NativeStackScreenProps<RootStackParamList, 'UserProfile'>;
export default function UserProfileScreen({ route, navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const { userId } = route.params;
  const viewerId = useAuthStore(state => entityId(state.user));
  const isSelf = userId === viewerId;
  const qc = useQueryClient();
  const profileKey = ['user', userId];
  const followKey = ['follow-status', viewerId, userId];
  const query = useQuery({ queryKey: profileKey, queryFn: () => contentService.userProfile(userId) });
  const status = useQuery({ queryKey: followKey, queryFn: () => contentService.followStatus(userId), enabled: Boolean(viewerId) });
  const info = query.data?.user ?? query.data;
  const currentStatus = status.data?.status;
  const follow = useMutation({
    mutationFn: async (previous: { status: string; followersCount: number }) => {
      if (previous.status === 'following' || previous.status === 'requested') {
        await contentService.removeFollow(userId, previous.status === 'requested');
        return { status: 'none', followersCount: Math.max(0, previous.followersCount - (previous.status === 'following' ? 1 : 0)) };
      }
      const result = await contentService.follow(userId);
      return { ...result, status: result.status === 'accepted' ? 'following' : 'requested' };
    },
    onMutate: async previous => {
      await qc.cancelQueries({ queryKey: followKey });
      const next = previous.status === 'following' || previous.status === 'requested'
        ? 'none' : info?.isPrivate ? 'requested' : 'following';
      const change = Number(next === 'following') - Number(previous.status === 'following');
      qc.setQueryData(followKey, { status: next, followersCount: Math.max(0, previous.followersCount + change) });
    },
    onSuccess: result => {
      qc.setQueryData(followKey, result);
      void qc.invalidateQueries({ queryKey: followKey });
      void qc.invalidateQueries({ queryKey: profileKey });
      void qc.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error, previous) => {
      qc.setQueryData(followKey, previous);
      void qc.invalidateQueries({ queryKey: followKey });
      Alert.alert(copy("Could not update follow status"), error.message);
    },
  });
  if (query.isLoading) return <Screen><Loading/></Screen>; if (query.isError) return <Screen><Header title={copy("Profile")} onBack={() => navigation.goBack()}/><ErrorState message={(query.error as Error).message}/></Screen>;
  const user = info;
  if (!user) return <Screen><ErrorState message="Profile not found"/></Screen>;
  const followLabel = currentStatus === 'following' ? 'Following' : currentStatus === 'requested' ? 'Requested' : 'Follow';
  return <Screen scroll><Header title={copy("Farmer profile")} onBack={() => navigation.goBack()}/><View style={{ alignItems: 'center', paddingVertical: 22 }}><Avatar uri={user.profileImage ?? user.avatar} name={displayName(user)} size={88}/><Text style={{ fontWeight: '900', color: COLORS.text, fontSize: 21, marginTop: 12 }}>{displayName(user)}</Text><Text style={styles.subtitle}>{[user.village, user.district, user.state].filter(Boolean).join(', ')}</Text><Text style={[styles.subtitle, { marginTop: 8, textAlign: 'center' }]}>{user.bio || copy('Farmer and member of the KisanMandi community.')}</Text></View>
    <View style={[styles.card, styles.between]}><View style={{ alignItems: 'center', flex: 1 }}><Text style={styles.title}>{status.data?.followersCount ?? countValue(user.followers)}</Text><Text style={styles.small}>{copy("Followers")}</Text></View><View style={{ alignItems: 'center', flex: 1 }}><Text style={styles.title}>{countValue(user.following)}</Text><Text style={styles.small}>{copy("Following")}</Text></View></View>
    {!isSelf && <>
      {status.isError ? <ErrorState message={status.error.message} retry={() => void status.refetch()}/> :
        <Button title={copy(followLabel)} disabled={status.isPending || follow.isPending}
          secondary={currentStatus === 'following' || currentStatus === 'requested'} onPress={() => { if (status.data) follow.mutate(status.data); }}/>}
      <Button title={copy("Message")} onPress={() => navigation.navigate('ChatDetail', { conversationId: userId, title: displayName(user) })} secondary style={{ marginTop: 8 }}/>
    </>}
  </Screen>;
}
