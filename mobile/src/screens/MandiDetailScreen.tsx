import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import React from 'react';
import { Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { EmptyState, ErrorState, Header, Loading } from '../components/UI';
type Props = NativeStackScreenProps<RootStackParamList, 'MandiDetail'>;
export default function MandiDetailScreen({ route, navigation }: Props) {
  const { copy, lang } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const query = useQuery({ queryKey: ['mandi', route.params.mandiId], queryFn: () => contentService.mandi(route.params.mandiId) });
  if (query.isLoading) return <Screen><Loading/></Screen>;
  if (query.isError || !query.data) return <Screen><Header title={copy("Mandi details")} onBack={() => navigation.goBack()}/><ErrorState message={(query.error as Error)?.message || 'Mandi not found'}/></Screen>;
  const mandi = query.data;
  return <Screen scroll><Header title={copy("Mandi details")} onBack={() => navigation.goBack()}/><View style={[styles.card, { marginTop: 10 }]}><Text style={{ color: COLORS.text, fontSize: 22, fontWeight: '900' }}>{catalogName(mandi.name, lang, mandi.nameHi)}</Text><Text style={styles.subtitle}>{[mandi.address, catalogName(mandi.district, lang), catalogName(mandi.state, lang)].filter(Boolean).join(', ')}</Text><Text style={[styles.small, { marginTop: 8 }]}>{copy('Last updated')}: {mandi.updatedAt ? new Date(mandi.updatedAt).toLocaleString() : copy('Not provided')}</Text></View><Text style={[styles.label, { marginTop: 12 }]}>{copy("Available crop prices")}</Text>{mandi.prices?.length ? mandi.prices.map((p, i) => <View key={`${catalogName(p.crop, lang)}-${i}`} style={[styles.card, styles.between]}><View><Text style={{ color: COLORS.text, fontWeight: '800' }}>{catalogName(p.crop, lang)}</Text><Text style={styles.small}>{p.source || copy('Source not provided')} · {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : copy('Date not provided')}</Text></View><Text style={{ color: COLORS.primary, fontSize: 18, fontWeight: '900' }}>₹{p.price} / {p.unit || copy('quintal')}</Text></View>) : <EmptyState title={copy("No price records available")} subtitle={copy("This mandi has no crop prices recorded yet.")}/>}<Text style={[styles.small, { marginTop: 10 }]}>{copy("Always verify the price, source, commodity quality and trading date directly with the mandi before making a selling decision.")}</Text></Screen>;
}
