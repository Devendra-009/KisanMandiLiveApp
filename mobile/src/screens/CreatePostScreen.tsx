import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MAX_IMAGE_COUNT } from '../config/api';
import { contentService } from '../services/content';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Field, Header } from '../components/UI';
import { usePreferencesStore } from '../stores/preferencesStore';
import { t } from '../i18n/translations';

export default function CreatePostScreen() {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const lang = usePreferencesStore(s => s.language); const qc = useQueryClient();
  const [crop, setCrop] = useState(''); const [mandi, setMandi] = useState(''); const [quality, setQuality] = useState('A');
  const crops = useQuery({ queryKey: ['crops'], queryFn: () => contentService.crops() });
  const mandis = useQuery({ queryKey: ['post-mandis'], queryFn: () => contentService.mandis() }); const [description, setDescription] = useState(''); const [price, setPrice] = useState(''); const [quantity, setQuantity] = useState(''); const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const mutation = useMutation({ mutationFn: () => contentService.createPost({ crop: crop || undefined, mandi, quality, description: description.trim() || undefined, price: price.trim(), quantity: quantity.trim() || undefined, images: images.map((x, i) => ({ uri: x.uri, name: x.fileName || `crop-${Date.now()}-${i}.jpg`, type: x.mimeType || 'image/jpeg' })) }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['posts'] }); void qc.invalidateQueries({ queryKey: ['my-posts'] }); setCrop(''); setMandi(''); setQuality('A'); setDescription(''); setPrice(''); setQuantity(''); setImages([]); Alert.alert(copy("Published"), 'Your crop post was published successfully.'); }, onError: e => Alert.alert(copy("Could not publish"), (e as Error).message) });
  const addImages = async (assets: ImagePicker.ImagePickerAsset[]) => setImages(prev => [...prev, ...assets].slice(0, MAX_IMAGE_COUNT));
  const pickImages = async () => { const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!permission.granted) { Alert.alert(copy("Permission needed"), 'Allow photo library access to select crop images.'); return; } const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: MAX_IMAGE_COUNT, quality: 0.82 }); if (!result.canceled) await addImages(result.assets); };
  const takePhoto = async () => { const permission = await ImagePicker.requestCameraPermissionsAsync(); if (!permission.granted) { Alert.alert(copy("Permission needed"), 'Allow camera access to take crop photos.'); return; } const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.82 }); if (!result.canceled) await addImages(result.assets); };
  const valid = Boolean(mandi && images.length) && isPositive(price) && (!quantity.trim() || isPositive(quantity));
  return <Screen tab scroll><Header title={copy("Create crop post")}/><Text style={styles.subtitle}>{copy("Share your crop details and price with farmers and buyers.")}</Text>
    <View style={[styles.card, { marginTop: 12 }]}><Text style={styles.label}>{t('addPhotos', lang)}</Text><View style={{ flexDirection: 'row', gap: 8 }}><Pressable onPress={pickImages} style={{ flex: 1, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', backgroundColor: COLORS.light, borderRadius: 14, minHeight: 92, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 23 }}>▧</Text><Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 12 }}>{copy("Choose photos")}</Text></Pressable><Pressable onPress={takePhoto} style={{ flex: 1, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', backgroundColor: COLORS.light, borderRadius: 14, minHeight: 92, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 23 }}>📷</Text><Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 12 }}>{copy("Take photo")}</Text></Pressable></View>{images.length > 0 ? <ScrollView horizontal style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }}>{images.map((x, i) => <View key={`${x.uri}-${i}`}><Image source={{ uri: x.uri }} style={{ width: 86, height: 86, borderRadius: 10 }}/><Pressable onPress={() => setImages(prev => prev.filter((_, j) => j !== i))} style={{ position: 'absolute', right: 3, top: 3, backgroundColor: COLORS.card, borderRadius: 12, paddingHorizontal: 5 }}><Text style={{ color: COLORS.danger, fontWeight: '900' }}>×</Text></Pressable></View>)}</ScrollView> : null}</View>
    <CatalogChoice label={copy("Crop (optional)")} catalog="crop" searchable options={(crops.data ?? []).map(item => ({ ...item, alias: item.name + ' ' + catalogName(item.name, 'hi', item.nameHi), name: catalogName(item.name, lang, item.nameHi) }))} value={crop} onSelect={setCrop}/>
    {crop !== "" && <Button title={copy("Clear crop")} secondary onPress={() => setCrop("")}/>}
    <CatalogChoice label={copy("Mandi")} catalog="mandi" searchable options={(mandis.data ?? []).map(item => ({ ...item, alias: item.name + ' ' + catalogName(item.name, 'hi', item.nameHi), name: [catalogName(item.name, lang, item.nameHi), catalogName(item.district, lang), catalogName(item.state, lang)].filter(Boolean).join(', ') }))} value={mandi} onSelect={setMandi}/>
    {(crops.isError || mandis.isError) && <Button title={copy("Retry loading crops and mandis")} secondary onPress={() => { void crops.refetch(); void mandis.refetch(); }}/>}
    <CatalogChoice label={copy("Quality")} options={['A', 'B', 'C'].map(name => ({ _id: name, name }))} value={quality} onSelect={setQuality}/>
    <Field label={copy("Description (optional)")} value={description} onChangeText={setDescription} autoCorrect={false} multiline/>
    <Field label={copy("Price (\u20b9 per quintal)")} value={price} onChangeText={setPrice} keyboardType="decimal-pad"/>
    <Field label={copy("Quantity in quintals (optional)")} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad"/>
    <Text style={styles.small}>{copy("Prices are shared by users and are not automatically verified official mandi rates.")}</Text>
    <Button title={t('publish', lang)} loading={mutation.isPending} disabled={!valid} onPress={() => mutation.mutate()} style={{ marginTop: 16 }}/>
  </Screen>;
}

function isPositive(value: string) {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}

function CatalogChoice({ label, options, value, onSelect, searchable = false, catalog }: {
  label: string;
  options: Array<{ _id: string; name: string; alias?: string }>;
  value: string;
  searchable?: boolean;
  catalog?: 'crop' | 'mandi';
  onSelect: (value: string) => void;
}) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(false);
  const selected = options.find(option => option._id === value);
  if (searchable) {
    const results = options.filter(option => (option.name + ' ' + (option.alias || '')).toLowerCase().includes(search.trim().toLowerCase()));
    return <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <Button title={selected?.name ?? copy(catalog === 'crop' ? 'Select crop' : 'Select mandi')} secondary
        onPress={() => { setExpanded(!expanded); setSearch(''); }}/>
      {expanded && <View style={{ marginTop: 8 }}>
        <Field placeholder={copy(catalog === 'crop' ? 'Search crops' : 'Search mandis')} value={search} onChangeText={setSearch}/>
        {results.length === 0 && <Text style={styles.subtitle}>{copy("No matches found.")}</Text>}
        {(search.trim() ? results : results.slice(0, 5)).map(option =>
          <Pressable key={option._id} accessibilityRole="button" accessibilityState={{ selected: option._id === value }}
            onPress={() => { onSelect(option._id); setExpanded(false); }}
            style={{ padding: 12, borderBottomWidth: 1, borderColor: COLORS.border }}>
            <Text style={styles.label}>{option.name}</Text>
          </Pressable>)}
        {!search.trim() && results.length > 5 && <Text style={styles.small}>{copy("Search to find more options.")}</Text>}
      </View>}
    </View>;
  }
  return <View style={{ marginBottom: 12 }}>
    <Text style={styles.label}>{label}</Text>
    <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
      {options.map(option => <Button key={option._id} title={option.name}
        secondary={option._id !== value} onPress={() => onSelect(option._id)} />)}
    </ScrollView>
  </View>;
}
