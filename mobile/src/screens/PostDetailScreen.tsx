import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import React, { useState } from 'react';
import { Alert, Image, Modal, Pressable, Share, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { updateAdmin } from '../services/admin';
import { contentService, reportReasons } from '../services/content';
import { useAuthStore } from '../stores/authStore';
import type { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Avatar, Button, EmptyState, ErrorState, Field, Header, Loading } from '../components/UI';
import { PostActions } from '../components/PostActions';
import { displayName, normalizeUser } from '../utils/normalize';
type Props = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;
export default function PostDetailScreen({ route, navigation }: Props) {
  const { copy, lang } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const { postId } = route.params; const [comment, setComment] = useState(''); const [editing, setEditing] = useState(false); const [editDescription, setEditDescription] = useState(''); const qc = useQueryClient(); const me = useAuthStore(s => s.user);
  const [reportOpen, setReportOpen] = useState(false);
  const report = useMutation({
    mutationFn: (reason: typeof reportReasons[number]) => contentService.reportPost(postId, reason),
    onSuccess: () => { setReportOpen(false); Alert.alert(copy('Reported')); },
    onError: error => Alert.alert(copy('Report failed'), copy(error.message)),
  });
  const comments = useQuery({ queryKey: ['comments', postId], queryFn: () => contentService.comments(postId) });
  const isAdmin = me?.role === 'admin';
  const review = Boolean(route.params.moderation && isAdmin);
  const query = useQuery({ queryKey: review ? ['post', postId, 'review'] : ['post', postId], queryFn: () => review ? contentService.moderationPost(postId) : contentService.post(postId) });
  const moderate = useMutation({
    mutationFn: () => updateAdmin('posts/' + encodeURIComponent(postId) + '/moderate', { status: 'rejected' }),
    onSuccess: () => { for (const key of ['posts','post','admin','crop-posts','my-posts']) void qc.invalidateQueries({queryKey:[key]}); navigation.goBack(); },
    onError: error => Alert.alert(copy('Action failed'), error.message),
  });
  const updateMutation = useMutation({ mutationFn: () => contentService.updatePost(postId, { description: editDescription }), onSuccess: () => { setEditing(false); void qc.invalidateQueries({ queryKey: ['post', postId] }); void qc.invalidateQueries({ queryKey: ['posts'] }); }, onError: e => Alert.alert(copy("Update failed"), (e as Error).message) });
  const deleteMutation = useMutation({ mutationFn: () => contentService.deletePost(postId), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['posts'] }); navigation.goBack(); }, onError: e => Alert.alert('Delete failed', (e as Error).message) });
  const commentMutation = useMutation({ mutationFn: () => contentService.comment(postId, comment.trim()), onSuccess: () => { setComment(''); void qc.invalidateQueries({ queryKey: ['comments', postId] }); }, onError: e => Alert.alert(copy("Comment failed"), (e as Error).message) });
  if (query.isLoading) return <Screen><Loading/></Screen>; if (query.isError || !query.data) return <Screen><Header title={copy("Post")} onBack={() => navigation.goBack()}/><ErrorState message={(query.error as Error)?.message || 'Post not found'} retry={() => void query.refetch()}/></Screen>;
  const post = query.data; const author = post.user ?? post.author; const isOwner = String(author?._id ?? author?.id ?? post.userId ?? '') === String(me?._id ?? me?.id ?? '');
  return <Screen scroll><Header title={copy("Crop post")} onBack={() => navigation.goBack()}/><Pressable onPress={() => author?._id || author?.id ? navigation.navigate('UserProfile', { userId: String(author._id ?? author.id) }) : null} style={styles.row}><Avatar uri={author?.profileImage} name={displayName(author)}/><View style={{ marginLeft: 10 }}><Text style={{ color: COLORS.text, fontWeight: '800' }}>{displayName(author)}</Text><Text style={styles.small}>{catalogName(post.location, lang, post.locationHi) || copy('India')}</Text></View></Pressable>
    {post.images?.map((uri, i) => <Image key={`${uri}-${i}`} source={{ uri }} style={{ width: '100%', height: 240, borderRadius: 15, marginTop: 12, backgroundColor: COLORS.light }}/>) }
    <Text style={{ fontSize: 22, fontWeight: '900', color: COLORS.primary, marginTop: 14 }}>{catalogName(post.cropName, lang, post.cropNameHi)}</Text><Text style={{ color: COLORS.text, fontSize: 18, fontWeight: '900', marginTop: 4 }}>{post.price ? `₹${post.price} / ${post.priceUnit || copy('quintal')}` : copy('Price not specified')}</Text>{editing ? <><Field value={editDescription} onChangeText={setEditDescription} label={copy("Edit description")} multiline/><Button title={copy("Save changes")} loading={updateMutation.isPending} onPress={() => updateMutation.mutate()}/><Button title={copy("Cancel")} secondary onPress={() => setEditing(false)} style={{ marginTop: 7 }}/></> : <Text style={{ color: COLORS.text, lineHeight: 22, marginTop: 10 }}>{post.description || copy('No description provided.')}</Text>}{post.quantity ? <Text style={styles.subtitle}>{copy('Quantity')}: {post.quantity} {post.quantityUnit || ''}</Text> : null}
    <View style={[styles.row, { gap: 18, marginTop: 16, borderTopWidth: 1, borderColor: COLORS.border, paddingTop: 12, flexWrap: 'wrap' }]}><PostActions post={post}/><Pressable onPress={() => Share.share({ message: `KisanMandi Live: ${post.cropName} ${post.price ? `₹${post.price}/${post.priceUnit || copy('quintal')}` : ''}` })}><Text style={{ color: COLORS.primary, fontWeight: '800' }}>↗ Share</Text></Pressable><Pressable onPress={() => setReportOpen(true)}><Text style={{ color: COLORS.danger, fontWeight: "800" }}>{copy("Report")}</Text></Pressable>{isOwner ? <Pressable onPress={() => { setEditDescription(post.description || ''); setEditing(true); }}><Text style={{ color: COLORS.primary, fontWeight: '800' }}>{copy("Edit")}</Text></Pressable> : null}{isOwner ? <Pressable onPress={() => Alert.alert(copy("Delete post"), 'This action cannot be undone.', [{ text: copy("Cancel"), style: 'cancel' }, { text: copy("Delete"), style: 'destructive', onPress: () => deleteMutation.mutate() }])}><Text style={{ color: COLORS.danger, fontWeight: '800' }}>{copy("Delete")}</Text></Pressable> : null}</View>
    {isAdmin && <Button title={copy('Remove post as admin')} loading={moderate.isPending}
      onPress={() => Alert.alert(copy('Remove post'), copy('Remove this post from public view?'), [
        { text: copy('Cancel'), style: 'cancel' }, { text: copy('Remove'), style: 'destructive', onPress: () => moderate.mutate() },
      ])}/>}
    <Modal visible={reportOpen} animationType="slide" onRequestClose={() => setReportOpen(false)}>
      <Screen scroll><Header title={copy('Report post')} onBack={() => setReportOpen(false)}/>
        <View style={{ gap: 8 }}>
          {reportReasons.map(reason => <Button key={reason} title={copy(reason)} secondary
            disabled={report.isPending} onPress={() => report.mutate(reason)}/>)}
        </View>
      </Screen>
    </Modal>
    <Text style={[styles.label, { marginTop: 20 }]}>{copy("Comments")}</Text><Field value={comment} onChangeText={setComment} placeholder={copy("Write a comment...")}/><Button title={copy("Post comment")} disabled={!comment.trim()} loading={commentMutation.isPending} onPress={() => commentMutation.mutate()}/>
    {comments.data?.length ? comments.data.map((c: any, i: number) => <View key={String(c._id ?? i)} style={[styles.row, { alignItems: 'flex-start', marginTop: 14 }]}><Avatar name={displayName(normalizeUser(c.user))} size={32}/><View style={{ flex: 1, marginLeft: 9, backgroundColor: COLORS.light, borderRadius: 12, padding: 10 }}><Text style={{ color: COLORS.text, fontWeight: '800', fontSize: 12 }}>{displayName(normalizeUser(c.user))}</Text><Text style={{ color: COLORS.text, marginTop: 4 }}>{c.text ?? c.comment}</Text></View></View>) : <EmptyState title={copy("No comments yet")} subtitle={copy("Start a useful conversation about this crop.")}/>}
  </Screen>;
}
