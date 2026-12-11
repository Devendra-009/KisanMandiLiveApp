import { useCopy } from '../i18n/copy';
import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { Avatar, EmptyState, ErrorState, Field, Loading } from '../components/UI';
import { Screen, useScreenTheme } from '../components/Screen';
import { displayName, entityId } from '../utils/normalize';

export default function ChatListScreen() {
  const { copy } = useCopy();
  const navigation = useNavigation<any>();
  const { COLORS, styles } = useScreenTheme();
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const keyword = search.trim();

  useEffect(() => {
    const timer = setTimeout(() => setTerm(keyword), 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  const conversations = useQuery({ queryKey: ['conversations'], queryFn: contentService.conversations });
  const people = useQuery({
    queryKey: ['chat-users', term],
    queryFn: ({ signal }) => contentService.searchChatUsers(term, signal),
    enabled: Boolean(keyword && term === keyword),
  });
  const active = keyword ? people : conversations;
  const rows = keyword
    ? (people.data ?? []).map(user => ({ user, preview: copy('Start a chat'), unread: 0 }))
    : (conversations.data ?? []).map(item => ({
        user: item.otherUser ?? item.participants?.[0],
        preview: item.lastMessage?.text || copy('Start a chat'),
        unread: item.unreadCount ?? 0,
      })).filter(item => entityId(item.user));

  return <Screen tab>
    <Text style={[styles.title, { marginVertical: 8 }]}>{copy("Messages")}</Text>
    <Field accessibilityLabel="Search people" placeholder={copy("Search people by name")}
      value={search} onChangeText={setSearch} autoCapitalize="none" maxLength={80}/>
    {(keyword && keyword !== term) || active.isLoading ? <Loading/> :
      active.isError ? <ErrorState message={active.error.message} retry={() => void active.refetch()}/> :
      <FlatList data={rows} keyExtractor={item => entityId(item.user)} keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<EmptyState title={copy(keyword ? 'No people found' : 'No conversations yet')}
          subtitle={copy(keyword ? 'Try a different name.' : 'Search for someone to start a conversation.')}/>}
        renderItem={({ item }) => {
          const name = displayName(item.user);
          return <Pressable accessibilityRole="button"
            onPress={() => navigation.navigate('ChatDetail', { conversationId: entityId(item.user), title: name })}
            style={[styles.row, { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.border }]}>
            <Avatar uri={item.user?.profileImage} name={name} size={48}/>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.label}>{name}</Text>
              <Text numberOfLines={1} style={styles.subtitle}>{item.preview}</Text>
            </View>
            {item.unread > 0 && <Text style={{ color: COLORS.onAccent, backgroundColor: COLORS.accent,
              paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>{item.unread}</Text>}
          </Pressable>;
        }}/>}
  </Screen>;
}
