import React from 'react';
import { Alert, FlatList, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import type { RootStackParamList } from '../types';
import { contentService } from '../services/content';
import { useAuthStore } from '../stores/authStore';
import { entityId } from '../utils/normalize';
import { useCopy } from '../i18n/copy';
import { Screen } from '../components/Screen';
import { Header, Button, Loading, ErrorState, EmptyState } from '../components/UI';
import PostCard from '../components/PostCard';

export default function MyPostsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'MyPosts'>) {
  const { copy } = useCopy();
  const userId = useAuthStore(state => entityId(state.user));
  const cache = useQueryClient();
  const posts = useInfiniteQuery({ queryKey: ['my-posts', userId], initialPageParam: 1,
    queryFn: ({pageParam,signal}) => contentService.myPosts(pageParam,signal),
    getNextPageParam: page => page.nextPage, enabled: !!userId });
  const { fetchNextPage, isFetchNextPageError } = posts;
  const remove = useMutation({
    mutationFn: contentService.deletePost,
    onSuccess: () => { for (const key of ['my-posts','posts','crop-posts','post','user']) void cache.invalidateQueries({queryKey:[key]}); },
    onError: error => Alert.alert(copy('Action failed'), error.message),
  });
  return <Screen><Header title={copy('My posts')} onBack={navigation.goBack}/>
    {posts.isPending ? <Loading/> : posts.isError ? <ErrorState message={posts.error.message} retry={() => void posts.refetch()}/>
      : <FlatList data={[...new Map(posts.data.pages.flatMap(page => page.posts).map(post => [post._id, post])).values()]}
        onEndReached={() => { if (posts.hasNextPage && !posts.isFetching && !posts.isFetchNextPageError) void posts.fetchNextPage(); }}
        ListFooterComponent={posts.isFetchingNextPage ? <Loading/> : isFetchNextPageError
          ? <Button title={copy("Try again")} onPress={() => void fetchNextPage()}/> : undefined} keyExtractor={post => post._id} initialNumToRender={5}
        refreshing={posts.isRefetching && !posts.isFetchingNextPage} onRefresh={() => void posts.refetch()}
        ListEmptyComponent={<EmptyState title={copy('No posts yet')}/>}
        renderItem={({item}) => <View style={{ marginBottom: 16 }}>
          <PostCard post={item} onOpen={() => navigation.navigate('PostDetail', {postId: item._id})}/>
          <Button title={copy('Delete post')} secondary disabled={remove.isPending} onPress={() => Alert.alert(
            copy('Delete post'), copy('This action cannot be undone.'), [
              { text: copy('Cancel'), style: 'cancel' },
              { text: copy('Delete'), style: 'destructive', onPress: () => remove.mutate(item._id) },
            ])}/>
        </View>}/>}
  </Screen>;
}
