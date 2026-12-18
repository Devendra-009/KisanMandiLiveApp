import { useCopy } from '../i18n/copy';
import React from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { contentService, type PostPage } from '../services/content';
import { useAuthStore } from '../stores/authStore';
import type { CropPost } from '../types';
import { countValue, entityId } from '../utils/normalize';
import { useScreenTheme } from './Screen';

export function PostActions({ post }: { post: CropPost }) {
  const { copy } = useCopy();
  const { COLORS } = useScreenTheme();
  const userId = useAuthStore(state => entityId(state.user));
  const cache = useQueryClient();
  const savedKey = ['saved-post-ids', userId];
  const savedPosts = useQuery({ queryKey: savedKey, queryFn: contentService.savedPostIds, enabled: Boolean(userId) });
  const saved = savedPosts.data?.includes(post._id) ?? false;
  const liked = Array.isArray(post.likes) ? post.likes.some(user => entityId(user) === userId) : Boolean(post.liked);

  const like = useMutation({
    mutationFn: () => contentService.toggleLike(post._id, liked),
    onSuccess: result => {
      const update = (current: CropPost) => ({ ...current, likes: result.likes, liked: !liked });
      cache.setQueryData<CropPost>(['post', post._id], current => current && update(current));
      for (const queryKey of [['posts', 'home'], ['my-posts']]) cache.setQueriesData<InfiniteData<PostPage>>({ queryKey }, data => data && ({
        ...data, pages: data.pages.map(page => ({ ...page, posts: page.posts.map(item => item._id === post._id ? update(item) : item) })),
      }));
      for (const key of ['crop-posts']) {
        cache.setQueriesData<CropPost[]>({ queryKey: [key] }, entries =>
          entries?.map(item => item._id === post._id ? update(item) : item));
      }
    },
    onError: error => Alert.alert(copy("Could not update like"), error.message),
  });

  const save = useMutation({
    mutationFn: () => contentService.toggleSave(post._id, saved),
    onSuccess: ids => cache.setQueryData(savedKey, ids),
    onError: error => Alert.alert(copy("Could not update saved post"), error.message),
  });

  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={copy(liked ? 'Unlike post' : 'Like post')}
      accessibilityState={{ selected: liked, disabled: like.isPending }} hitSlop={8}
      disabled={!userId || like.isPending} onPress={() => like.mutate()}>
      <Text style={{ color: liked ? COLORS.heart : COLORS.muted, fontWeight: '800' }}>
        {liked ? '\u2665' : '\u2661'} {countValue(post.likes)}
      </Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={copy(saved ? 'Remove saved post' : 'Save post')}
      accessibilityState={{ selected: saved, disabled: save.isPending || savedPosts.isPending }} hitSlop={8}
      disabled={!userId || save.isPending || savedPosts.isPending}
      onPress={() => {
        if (savedPosts.isError && !savedPosts.data) {
          void savedPosts.refetch().then(result => {
            if (result.isError) Alert.alert(copy("Could not load saved posts"), result.error.message);
          });
          return;
        }
        save.mutate();
      }}>
      <Text style={{ color: saved ? COLORS.bookmark : COLORS.muted, fontWeight: '800' }}>
        {saved ? '\u25c6' : '\u25c7'} {copy(saved ? 'Saved' : 'Save')}
      </Text>
    </Pressable>
  </>;
}
