import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { contentService } from '../services/content';
import { Screen, useScreenTheme } from '../components/Screen';
import { EmptyState, ErrorState, Field, Header, Loading } from '../components/UI';
import { usePreferencesStore } from '../stores/preferencesStore';
import { t } from '../i18n/translations';
export default function MandiScreen() {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const [search, setSearch] = useState(''); const [coords, setCoords] = useState<{latitude:number;longitude:number} | null>(null); const nav = useNavigation<any>(); const lang = usePreferencesStore(s => s.language);
  const query = useQuery({ queryKey: ['mandis', coords], queryFn: () => contentService.mandis({ limit: 100, ...(coords ? { latitude: coords.latitude, longitude: coords.longitude } : {}) }) });
  const findNearby = async () => { try { const permission = await Location.requestForegroundPermissionsAsync(); if (permission.status !== 'granted') { Alert.alert(copy("Location permission needed"), copy("Allow location access to look up nearby mandis. You can still search by district or state.")); return; } const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }); setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude }); } catch { Alert.alert(copy("Location unavailable"), copy("Could not get your current location. Search by mandi, district or state instead.")); } };
  const data = useMemo(() => (query.data ?? []).filter(m => `${m.name} ${m.district} ${m.state} ${m.city} ${catalogName(m.name, 'hi', m.nameHi)} ${catalogName(m.district, 'hi')} ${catalogName(m.state, 'hi')}`.toLowerCase().includes(search.toLowerCase())), [query.data, search]);
  return <Screen tab><Header title={t('mandi', lang)} right={<Text style={{ color: COLORS.primary, fontSize: 19 }}>⌖</Text>}/><Text style={styles.subtitle}>{copy("Explore nearby agricultural markets and farmer-shared crop prices.")}</Text><Field value={search} onChangeText={setSearch} placeholder={copy("Search mandi, district or state")}/><View style={[styles.row, { gap: 8, marginBottom: 12 }]}><Pressable onPress={findNearby} style={{ backgroundColor: COLORS.light, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 }}><Text style={{ color: COLORS.primary, fontWeight: '800' }}>⌖ Find nearby mandis</Text></Pressable>{coords ? <Pressable onPress={() => setCoords(null)}><Text style={{ color: COLORS.danger, fontWeight: '700' }}>{copy("Clear location")}</Text></Pressable> : null}</View>
    {query.isLoading ? <Loading/> : query.isError ? <ErrorState message={(query.error as Error).message} retry={() => void query.refetch()}/> : <FlatList data={data} keyExtractor={x => String(x._id ?? x.id ?? x.name)} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }} ListEmptyComponent={<EmptyState title={t('noMandi', lang)} subtitle={copy("Try a different mandi or district name.")}/>} renderItem={({item}) => <Pressable onPress={() => nav.navigate('MandiDetail', { mandiId: String(item._id ?? item.id ?? item.name) })} style={styles.card}><View style={styles.between}><View style={{ flex: 1 }}><Text style={{ color: COLORS.text, fontWeight: '800', fontSize: 16 }}>{catalogName(item.name, lang, item.nameHi)}</Text><Text style={styles.small}>{[catalogName(item.district, lang), catalogName(item.state, lang)].filter(Boolean).join(', ') || item.address || 'Location not available'}</Text></View><Text style={{ color: COLORS.primary, fontSize: 23 }}>⌖</Text></View>{item.prices?.slice(0,3).map((p, i) => <View key={`${catalogName(p.crop, lang)}-${i}`} style={[styles.between, { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 9, marginTop: 9 }]}><Text style={{ color: COLORS.text, fontWeight: '600' }}>{catalogName(p.crop, lang)}</Text><Text style={{ color: COLORS.primary, fontWeight: '900' }}>₹{p.price} / {p.unit || 'quintal'}</Text></View>)}<Text style={[styles.small, { marginTop: 10 }]}>{copy("Price source and timestamp should be checked before making selling decisions.")}</Text></Pressable>}/>}
  </Screen>;
}
