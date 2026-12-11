import { useCopy } from '../i18n/copy';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { useAuthStore } from '../stores/authStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import { t } from '../i18n/translations';
import { Screen, useScreenTheme } from '../components/Screen';
import { Avatar, Button, EmptyState, ErrorState, Field, Header, Loading } from '../components/UI';
import { getNews } from '../services/news';
import { catalogName } from '../i18n/catalog';
import PostCard from '../components/PostCard';
import type { CropPost } from '../types';
import { displayName, entityId } from '../utils/normalize';

type Filter = 'mandi' | 'crop' | 'sort' | 'date';
type Option = { id: string; name: string; searchAlias?: string };
const filters: Record<Filter, string> = { mandi: 'Mandi', crop: 'Crop', sort: 'Price / Sort', date: 'Date' };
const sortOptions = [
  { id: '', name: 'Newest first' }, { id: 'trending', name: 'Popular' },
  { id: 'priceHigh', name: 'Highest price first' }, { id: 'priceLow', name: 'Lowest price first' },
];
const dateOptions = [
  { id: '', name: 'Any date' }, { id: 'today', name: 'Today' },
  { id: 'tomorrow', name: 'Tomorrow' }, { id: 'yesterday', name: 'Yesterday' }, { id: 'previous', name: 'Previous dates' },
];
const initialFilters = { mandi: '', crop: '', sort: '', date: '' };

function dateBounds(selection: string) {
  if (!selection) return {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const from = new Date(today);
  if (selection === 'previous') return { createdBefore: today.toISOString() };
  from.setDate(from.getDate() + (selection === 'tomorrow' ? 1 : selection === 'yesterday' ? -1 : 0));
  const before = new Date(from);
  before.setDate(before.getDate() + 1);
  return { createdFrom: from.toISOString(), createdBefore: before.toISOString() };
}

const FeedRow = React.memo(function FeedRow({ post }: { post: CropPost }) {
  const navigation = useNavigation<any>();
  return <PostCard post={post} onOpen={() => navigation.navigate('PostDetail', { postId: post._id })}/>;
});

export default function HomeScreen() {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const navigation = useNavigation<any>();
  const user = useAuthStore(s => s.user);
  const lang = usePreferencesStore(s => s.language);
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [filter, setFilter] = useState(initialFilters);
  const [picker, setPicker] = useState<Filter | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const keyword = search.trim();

  useEffect(() => {
    const timer = setTimeout(() => setTerm(keyword), 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  const params = { crop: filter.crop || undefined, mandi: filter.mandi || undefined,
    sort: filter.sort || 'latest', search: term || undefined, limit: 10, ...dateBounds(filter.date) };
  const posts = useInfiniteQuery({
    queryKey: ['posts', 'home', params], initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => contentService.postPage({ ...params, page: pageParam }, signal),
    getNextPageParam: page => page.nextPage,
  });
  const feed = useMemo(() => {
    const unique = new Map((posts.data?.pages ?? []).flatMap(page => page.posts).map(post => [post._id, post]));
    return [...unique.values()];
  }, [posts.data]);
  const people = useQuery({
    queryKey: ['home-people', term], enabled: Boolean(term && keyword === term),
    queryFn: ({ signal }) => contentService.searchPeople(term, signal),
  });
  const news = useQuery({ queryKey: ['news'], queryFn: getNews });
  const announcement = news.data?.announcement;
  const crops = useQuery({ queryKey: ['crops'], queryFn: () => contentService.crops(), enabled: picker === 'crop' });
  const mandis = useQuery({ queryKey: ['post-mandis'], queryFn: () => contentService.mandis(), enabled: picker === 'mandi' });

  const options: Record<Filter, Option[]> = {
    sort: sortOptions,
    date: dateOptions,
    crop: [{ id: '', name: 'All crops' }, ...(crops.data ?? []).map(crop => ({ id: entityId(crop), name: catalogName(crop.name, lang, crop.nameHi), searchAlias: catalogName(crop.name, 'hi', crop.nameHi) + ' ' + crop.name }))],
    mandi: [{ id: '', name: 'All mandis' }, ...(mandis.data ?? []).map(mandi => ({ id: entityId(mandi), name: [catalogName(mandi.name, lang, mandi.nameHi), catalogName(mandi.district, lang)].filter(Boolean).join(', '), searchAlias: catalogName(mandi.name, 'hi', mandi.nameHi) + ' ' + mandi.name }))],
  };
  const catalog = picker === 'crop' ? crops : picker === 'mandi' ? mandis : null;
  const matches = picker ? options[picker].filter(item =>
    !item.id || (item.name + ' ' + (item.searchAlias || '')).toLowerCase().includes(catalogSearch.trim().toLowerCase())) : [];
  const searching = keyword !== term;
  const results = Boolean(term) && !searching;

  return <Screen tab>
    <View style={[styles.between, { paddingVertical: 8 }]}>
      <View style={{ flex: 1 }}><Text style={{ color: COLORS.primary, fontWeight: '900', fontSize: 19 }}>{t('appName', lang)}</Text>
        <Text style={styles.small}>{t('tagline', lang)}</Text></View>
      <View style={[styles.row, { gap: 10 }]}>
        <Pressable onPress={() => navigation.navigate('AIAssistant')}><Text style={styles.label}>{copy("AI")}</Text></Pressable>
        <Pressable onPress={() => navigation.navigate('Notifications')}><Text style={styles.label}>{copy("Alerts")}</Text></Pressable>
        <Pressable accessibilityLabel={copy("Profile")} onPress={() => navigation.navigate('Profile')}>
          <Avatar uri={user?.profileImage} name={user?.name} size={34}/>
        </Pressable>
      </View>
    </View>
    <Field value={search} onChangeText={setSearch} placeholder={copy("Search farmers, crops, or mandis")} maxLength={80}/>
    <View style={[styles.row, { flexWrap: 'wrap', gap: 6, marginBottom: 8 }]}>
      {(Object.keys(filters) as Filter[]).map(key => {
        const active = Boolean(filter[key]);
        const label = active ? options[key].find(option => option.id === filter[key])?.name : undefined;
        return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }}
          onPress={() => { setCatalogSearch(''); setPicker(key); }}
          style={{ maxWidth: '48%', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 15,
            backgroundColor: active ? COLORS.accent : COLORS.light }}>
          <Text numberOfLines={1} style={{ color: active ? COLORS.onAccent : COLORS.text, fontWeight: '700', fontSize: 12 }}>
            {copy(label || filters[key])}
          </Text>
        </Pressable>;
      })}
      {Object.values(filter).some(Boolean) && <Pressable onPress={() => setFilter(initialFilters)}><Text style={styles.label}>{copy("Clear")}</Text></Pressable>}
    </View>
    <Modal visible={picker !== null} animationType="slide" onRequestClose={() => setPicker(null)}>
      <Screen><Header title={picker ? copy(filters[picker]) : ''} onBack={() => setPicker(null)}/>
        {catalog && <Field placeholder={copy(picker === 'crop' ? 'Search crops' : 'Search mandis')}
          value={catalogSearch} onChangeText={setCatalogSearch}/>}
        {catalog?.isLoading && <Loading/>}
        {catalog?.isError && <ErrorState message={catalog.error.message} retry={() => void catalog.refetch()}/>}
        <FlatList data={matches} keyExtractor={item => item.id || 'all'} keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <Pressable accessibilityRole="button"
            accessibilityState={{ selected: picker !== null && filter[picker] === item.id }}
            onPress={() => { if (picker) setFilter(current => ({ ...current, [picker]: item.id })); setPicker(null); }}
            style={{ padding: 14, borderBottomWidth: 1, borderColor: COLORS.border }}>
            <Text style={styles.label}>{copy(item.name)}</Text>
          </Pressable>}/>
        <Button title={copy("Close")} secondary onPress={() => setPicker(null)}/>
      </Screen>
    </Modal>
    {searching ? <Loading/> : <FlatList data={feed} initialNumToRender={5} maxToRenderPerBatch={5} windowSize={5}
      onEndReachedThreshold={0.45} onEndReached={() => { if (posts.hasNextPage && !posts.isFetching && !posts.isFetchNextPageError) void posts.fetchNextPage(); }}
      ListFooterComponent={posts.isFetchingNextPage ? <Loading/> : posts.isFetchNextPageError
        ? <Button title={copy("Retry loading posts")} secondary onPress={() => void posts.fetchNextPage()}/> : undefined} keyExtractor={post => post._id}
      keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={(!posts.isFetchingNextPage && posts.isRefetching) || (results && people.isRefetching)}
        onRefresh={() => { void posts.refetch(); if (results) void people.refetch(); }} tintColor={COLORS.primary}/>}
      ListHeaderComponent={<>
        {announcement && <Pressable accessibilityRole="button" onPress={() => navigation.navigate('News')}
          style={[styles.card, { backgroundColor: COLORS.light, marginTop: 4 }]}>
          <Text style={[styles.small, { color: COLORS.primary }]}>{copy('Announcement')}</Text>
          <Text style={styles.title}>{(lang === 'hi' && announcement.titleHi) || announcement.title}</Text>
          <Text numberOfLines={2} style={styles.subtitle}>{(lang === 'hi' && announcement.bodyHi) || announcement.body}</Text>
        </Pressable>}
        {results && <View style={styles.card}>
        <Text style={styles.label}>{copy("People")}</Text>
        {people.isLoading ? <Loading/> : people.isError ? <ErrorState message={people.error.message} retry={() => void people.refetch()}/>
          : !people.data?.length ? <Text style={styles.subtitle}>{copy("No matching people.")}</Text>
          : people.data.map(person => <Pressable key={entityId(person)} accessibilityRole="button"
            onPress={() => navigation.navigate('UserProfile', { userId: entityId(person) })}
            style={[styles.row, { gap: 10, paddingVertical: 8 }]}>
            <Avatar name={displayName(person)} uri={person.profileImage} size={36}/>
            <View style={{ flex: 1 }}><Text style={styles.label}>{displayName(person)}</Text>
              <Text style={styles.small}>{[person.village, person.district, person.state].filter(Boolean).join(', ')}</Text></View>
          </Pressable>)}
      </View>}
      </>}
      ListEmptyComponent={posts.isLoading ? <Loading/> : posts.isError ? <ErrorState message={posts.error.message} retry={() => void posts.refetch()}/>
        : <EmptyState title={copy("No matching posts")} subtitle={copy(filter.date === 'tomorrow' ? 'Posts only appear once they have been published.' : 'Try changing your search or filters.')}/>}
      renderItem={({ item }) => <FeedRow post={item}/>}/>}
  </Screen>;
}
