import { useCopy } from '../i18n/copy';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { entityId } from '../utils/normalize';
import { connectSocket } from '../services/socket';
import { useAuthStore } from '../stores/authStore';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, ErrorState, Field, Header, Loading } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'ChatDetail'>;
export default function ChatDetailScreen({ route, navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const { conversationId, title } = route.params; const [text, setText] = useState(''); const qc = useQueryClient(); const user = useAuthStore(s => s.user);
  const query = useQuery({ queryKey: ['messages', conversationId], queryFn: () => contentService.messages(conversationId) });
  const send = useMutation({ mutationFn: () => contentService.sendMessage(conversationId, text.trim()), onError: error => Alert.alert(copy("Could not send message"), error.message), onSuccess: () => { setText(''); void qc.invalidateQueries({ queryKey: ['messages', conversationId] }); void qc.invalidateQueries({ queryKey: ['conversations'] }); } });
  const chatId = [entityId(user), conversationId].sort().join('_');
  useEffect(() => {
    let active = true;
    let socket: Awaited<ReturnType<typeof connectSocket>> | undefined;
    const markRead = () => {
      void contentService.markChatRead(conversationId)
        .then(() => qc.invalidateQueries({ queryKey: ['conversations'] }))
        .catch(() => undefined);
    };
    const join = () => socket?.emit('joinChat', chatId);
    const receive = (message: { sender: unknown; receiver: unknown }) => {
      if ([entityId(message.sender), entityId(message.receiver)].sort().join('_') !== chatId) return;
      void qc.invalidateQueries({ queryKey: ['messages', conversationId] });
      if (entityId(message.sender) === conversationId) markRead();
    };
    markRead();
    void connectSocket().then(connection => {
      if (!active) return;
      socket = connection;
      if (socket.connected) join();
      socket.on('connect', join);
      socket.on('receiveMessage', receive);
    }).catch(() => undefined);
    return () => {
      active = false;
      socket?.off('connect', join);
      socket?.off('receiveMessage', receive);
    };
  }, [chatId, conversationId, qc]);
  return <Screen keyboard><Header title={title || copy('Conversation')} onBack={() => navigation.goBack()}/><View style={{ flex: 1 }}>
    {query.isLoading ? <Loading/> : query.isError ? <ErrorState message={query.error.message} retry={() => void query.refetch()}/> : <FlatList inverted data={[...(query.data ?? [])].reverse()} keyExtractor={(m, i) => String(m._id ?? m.id ?? i)} contentContainerStyle={{ paddingVertical: 12 }} renderItem={({item}) => { const mine = String(item.senderId ?? '') === String(user?._id ?? user?.id ?? ''); return <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%', backgroundColor: mine ? COLORS.accent : COLORS.light, padding: 11, borderRadius: 15, marginVertical: 4 }}><Text style={{ color: mine ? COLORS.onAccent : COLORS.text }}>{item.text}</Text><Text style={{ color: mine ? COLORS.onAccent : COLORS.muted, fontSize: 9, marginTop: 5 }}>{item.createdAt ? new Date(item.createdAt).toLocaleTimeString() : ''}</Text></View>; }}/>}
    <View style={[styles.row, { alignItems: 'flex-end', gap: 8, paddingTop: 8, borderTopWidth: 1, borderColor: COLORS.border }]}><View style={{ flex: 1 }}><Field value={text} onChangeText={setText} placeholder={copy("Type a message...")} multiline style={{ minHeight: 44, maxHeight: 100 }}/></View><Pressable onPress={() => { if (text.trim()) send.mutate(); }} disabled={!text.trim() || send.isPending} style={{ backgroundColor: COLORS.primary, borderRadius: 13, paddingHorizontal: 17, paddingVertical: 13, marginBottom: 12 }}><Text style={{ color: COLORS.onAccent, fontWeight: '900' }}>{send.isPending ? '…' : '➤'}</Text></Pressable></View>
  </View></Screen>;
}
