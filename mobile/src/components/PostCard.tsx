import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import React, { useState } from 'react';
import { FlatList, Image, Pressable, Share, Text, View, useWindowDimensions } from 'react-native';
import type { CropPost } from '../types';
import { PostActions } from './PostActions';
import { Avatar } from './UI';
import { useScreenTheme } from './Screen';
import { countValue, displayName } from '../utils/normalize';
function PostCard({ post, onOpen }: { post: CropPost; onOpen: () => void }) {
  const { copy, lang } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const [index, setIndex] = useState(0); const { width } = useWindowDimensions(); const user = post.user ?? post.author; const images = post.images ?? [];
  return <View style={styles.card}>
    <Pressable onPress={onOpen} style={styles.row}>
      <Avatar uri={user?.profileImage} name={displayName(user)} size={42}/>
      <View style={{ flex: 1, marginLeft: 10 }}><Text style={{ color: COLORS.text, fontWeight: '800' }}>{displayName(user)}</Text><Text style={styles.small}>{catalogName(post.location, lang, post.locationHi) || user?.village || user?.district || copy('India')} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : copy('Recently')}</Text></View>
      <Text style={{ color: COLORS.muted, fontSize: 22 }}>•••</Text>
    </Pressable>
    {images.length > 0 ? <View style={{ marginTop: 12, marginHorizontal: -14 }}><FlatList data={images} initialNumToRender={1} maxToRenderPerBatch={2} windowSize={3} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(item, i) => `${item}-${i}`} onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width))} renderItem={({item}) => <Pressable onPress={onOpen}><Image source={{ uri: item }} style={{ width: width - 64, height: Math.min(260, Math.max(180, (width - 64) * 0.68)), backgroundColor: COLORS.light }} resizeMode="cover" resizeMethod="resize"/></Pressable>}/>{images.length > 1 ? <Text style={{ textAlign: 'center', color: COLORS.muted, fontSize: 11, paddingTop: 5 }}>{index + 1} / {images.length}</Text> : null}</View> : null}
    <Pressable onPress={onOpen} style={{ marginTop: 11 }}>
      <View style={styles.between}><Text style={{ color: COLORS.primary, fontWeight: '900', fontSize: 17 }}>{catalogName(post.cropName, lang, post.cropNameHi) || post.title || copy('Crop update')}</Text>{post.price !== undefined && post.price !== '' ? <Text style={{ color: COLORS.primaryDark, fontWeight: '900', fontSize: 17 }}>₹{post.price}<Text style={{ fontWeight: '500', fontSize: 11 }}> / {post.priceUnit || copy('quintal')}</Text></Text> : null}</View>
      {post.description ? <Text numberOfLines={3} style={{ color: COLORS.text, lineHeight: 20, marginTop: 5 }}>{post.description}</Text> : null}
      {post.quantity ? <Text style={[styles.small, { marginTop: 5 }]}>{copy('Quantity')}: {post.quantity} {post.quantityUnit || ''}</Text> : null}
    </Pressable>
    <View style={[styles.row, { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 12, paddingTop: 10, justifyContent: 'space-between' }]}>
      <PostActions post={post}/>
      <Pressable onPress={onOpen}><Text style={{ color: COLORS.muted, fontWeight: '700' }}>◯ {countValue(post.comments)} {copy('comments')}</Text></Pressable>
      <Pressable onPress={() => Share.share({ message: `KisanMandi Live: ${catalogName(post.cropName, lang, post.cropNameHi) || post.title || copy('Crop update')}${post.price ? ` at ₹${post.price}/${post.priceUnit || copy('quintal')}` : ''}. ${post.description || ''}` })}><Text style={{ color: COLORS.muted, fontWeight: '700' }}>↗ Share</Text></Pressable>
    </View>
  </View>;
}

export default React.memo(PostCard);
