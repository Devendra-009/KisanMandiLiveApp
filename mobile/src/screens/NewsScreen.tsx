import React, { useState } from 'react';
import { Alert, FlatList, Image, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, EmptyState, ErrorState, Field, Header, Loading } from '../components/UI';
import { useAuthStore } from '../stores/authStore';
import { getNews, publishNews, unpublishNews, type NewsDraft, type NewsPhoto } from '../services/news';
import { useCopy } from '../i18n/copy';

const emptyDraft: NewsDraft = { title: '', titleHi: '', body: '', bodyHi: '', kind: 'news' };

export default function NewsScreen() {
  const { COLORS, styles } = useScreenTheme();
  const { copy, lang } = useCopy();
  const admin = useAuthStore(state => state.user?.role === 'admin');
  const [composing, setComposing] = useState(false);
  const [expanded, setExpanded] = useState<string>();
  const [draft, setDraft] = useState(emptyDraft);
  const [photo, setPhoto] = useState<NewsPhoto>();
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ['news'], queryFn: getNews });
  const publish = useMutation({
    mutationFn: () => publishNews(draft, photo),
    onSuccess: () => {
      setDraft(emptyDraft); setPhoto(undefined); setComposing(false);
      void cache.invalidateQueries({ queryKey: ['news'] });
    },
    onError: error => Alert.alert(copy('Could not publish'), error.message),
  });
  const remove = useMutation({
    mutationFn: unpublishNews, onSuccess: () => cache.invalidateQueries({ queryKey: ['news'] }),
    onError: error => Alert.alert(copy('Could not remove'), error.message),
  });
  const choosePhoto = async () => {
    try {
      const selected = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (selected.canceled) return;
      const file = selected.assets[0];
      if (file.fileSize && file.fileSize > 5 * 1024 * 1024) {
        Alert.alert(copy('Choose an image under 5 MB')); return;
      }
      setPhoto({ uri: file.uri, name: file.fileName || 'news.jpg', type: file.mimeType || 'image/jpeg' });
    } catch {
      Alert.alert(copy('Could not open photos'));
    }
  };
  if (composing && admin) return <Screen tab scroll>
    <Header title={copy('Publish news')} onBack={() => setComposing(false)}/>
    <View style={[styles.row, { gap: 8, marginBottom: 13 }]}>
      <Button title={copy('News')} secondary={draft.kind !== 'news'} onPress={() => setDraft({ ...draft, kind: 'news' })}/>
      <Button title={copy('Announcement')} secondary={draft.kind !== 'announcement'} onPress={() => setDraft({ ...draft, kind: 'announcement' })}/>
    </View>
    {([['title', 'Title'], ['titleHi', 'Hindi title (optional)'], ['body', 'Article'], ['bodyHi', 'Hindi article (optional)']] as const)
      .map(([key, label]) => <Field key={key} label={copy(label)} value={draft[key]}
        onChangeText={value => setDraft(current => ({ ...current, [key]: value }))}
        multiline={key.startsWith('body')} maxLength={key.startsWith('body') ? 6000 : 120}/>)}
    {photo && <Image source={{ uri: photo.uri }} style={{ height: 150, marginBottom: 10, borderRadius: 12 }}/>}
    <Button title={copy(photo ? 'Replace photo' : 'Add photo (optional)')} secondary onPress={() => void choosePhoto()}/>
    {photo && <Button title={copy('Remove photo')} secondary onPress={() => setPhoto(undefined)}/>}
    <Button title={copy('Publish')} style={{ marginTop: 12 }} disabled={!draft.title.trim() || !draft.body.trim()}
      loading={publish.isPending} onPress={() => publish.mutate()}/>
  </Screen>;
  return <Screen tab>
    <Header title={copy('News')} right={admin ? <Button title={copy('Publish news')} secondary onPress={() => setComposing(true)}/> : undefined}/>
    {query.isLoading ? <Loading/> : query.isError
      ? <ErrorState message={query.error.message} retry={() => void query.refetch()}/>
      : <FlatList data={query.data?.items ?? []} keyExtractor={item => item._id} initialNumToRender={4}
        refreshing={query.isRefetching} onRefresh={() => void query.refetch()}
        ListEmptyComponent={<EmptyState title={copy('No news yet')}/>}
        renderItem={({ item }) => {
          const open = expanded === item._id;
          return <View style={styles.card}>
            {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={{ height: 170, borderRadius: 12, marginBottom: 10, backgroundColor: COLORS.light }}/>}
            <Pressable onPress={() => setExpanded(open ? undefined : item._id)}>
              <Text style={styles.small}>{copy(item.kind === 'announcement' ? 'Announcement' : 'News')} · {new Date(item.createdAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}</Text>
              <Text style={styles.title}>{(lang === 'hi' && item.titleHi) || item.title}</Text>
              <Text numberOfLines={open ? undefined : 3} style={styles.subtitle}>{(lang === 'hi' && item.bodyHi) || item.body}</Text>
              <Text style={{ color: COLORS.primary, marginTop: 7 }}>{copy(open ? 'Show less' : 'Read article')}</Text>
            </Pressable>
            {admin && <Button title={copy('Unpublish')} secondary disabled={remove.isPending}
              onPress={() => Alert.alert(copy('Unpublish'), copy('Remove this article from public view?'), [
                { text: copy('Cancel'), style: 'cancel' },
                { text: copy('Unpublish'), style: 'destructive', onPress: () => remove.mutate(item._id) },
              ])}/>}
          </View>;
        }}/>}
  </Screen>;
}
