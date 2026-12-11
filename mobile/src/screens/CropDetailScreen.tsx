import { useCopy } from '../i18n/copy';
import React from 'react';
import { FlatList, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { contentService } from '../services/content';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { EmptyState, ErrorState, Header, Loading } from '../components/UI';
import PostCard from '../components/PostCard';
type Props = NativeStackScreenProps<RootStackParamList, 'CropDetail'>;
export default function CropDetailScreen({ route, navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const { cropId, cropName } = route.params; const query = useQuery({ queryKey: ['crop-posts', cropId], queryFn: () => contentService.posts({ crop: cropId, limit: 30 }) });
  return <Screen><Header title={cropName || 'Crop details'} onBack={() => navigation.goBack()}/><Text style={[styles.subtitle, { marginBottom: 12 }]}>{copy("Farmer-shared updates for this crop. Prices are user submitted unless separately marked as official.")}</Text>{query.isLoading ? <Loading/> : query.isError ? <ErrorState message={(query.error as Error).message} retry={() => void query.refetch()}/> : <FlatList data={query.data} keyExtractor={x => x._id} ListEmptyComponent={<EmptyState title={copy("No posts for this crop")} subtitle={copy("Check again later or explore other crop categories.")}/>} renderItem={({item}) => <PostCard post={item} onOpen={() => navigation.navigate('PostDetail', { postId: item._id })}/>}/>}</Screen>;
}
