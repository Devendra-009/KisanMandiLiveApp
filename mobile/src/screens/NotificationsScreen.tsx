import { useCopy } from '../i18n/copy';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { contentService } from '../services/content';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { EmptyState, ErrorState, Header, Loading } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;
export default function NotificationsScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const qc = useQueryClient(); const query = useQuery({ queryKey: ['notifications'], queryFn: contentService.notifications });
  const read = useMutation({ mutationFn: contentService.readNotification, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });
  return <Screen><Header title={copy("Notifications")} onBack={() => navigation.goBack()}/>{query.isLoading ? <Loading/> : query.isError ? <ErrorState message={(query.error as Error).message} retry={() => void query.refetch()}/> : <View>{query.data?.length ? query.data.map(item => <Pressable key={item._id} onPress={() => !item.read && read.mutate(item._id)} style={[styles.card, { backgroundColor: item.read ? COLORS.card : COLORS.light }]}><View style={styles.row}><Text style={{ fontSize: 20, marginRight: 10 }}>♧</Text><View style={{ flex: 1 }}><Text style={{ color: COLORS.text, fontWeight: item.read ? '600' : '900' }}>{copy(item.title || 'KisanMandi update')}</Text><Text style={styles.subtitle}>{copy(item.message || 'You have a new activity update.')}</Text><Text style={styles.small}>{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</Text></View>{!item.read ? <View style={{ width: 8, height: 8, backgroundColor: COLORS.primary, borderRadius: 5 }}/> : null}</View></Pressable>) : <EmptyState title={copy("You're all caught up")} subtitle={copy("New follows, comments, likes and messages will appear here.")}/>}</View>}</Screen>;
}
