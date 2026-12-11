import { useCopy } from '../i18n/copy';
import React, { useState } from 'react';
import { Alert, Image, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { contentService } from '../services/content';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, Header } from '../components/UI';

type Props = NativeStackScreenProps<RootStackParamList, 'AIAssistant'>;

export default function AIAssistantScreen({ navigation }: Props) {
  const { copy } = useCopy();
  const { COLORS, styles } = useScreenTheme();
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const prediction = useMutation({
    mutationFn: (image: ImagePicker.ImagePickerAsset) => contentService.identifyCrop({
      uri: image.uri,
      name: image.fileName || 'crop.jpg',
      type: image.mimeType || 'image/jpeg',
    }),
    onError: error => Alert.alert(copy("Crop prediction failed"), error.message),
  });

  async function choosePhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(copy("Photo access required"), 'Allow photo library access to choose a crop image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
    if (!result.canceled) {
      setPhoto(result.assets[0]);
      prediction.reset();
    }
  }

  return <Screen scroll>
    <Header title={copy("Crop prediction")} onBack={() => navigation.goBack()}/>
    <Text style={styles.subtitle}>{copy("Choose a clear photo of a crop or plant.")}</Text>
    <Button title={copy("Choose photo")} secondary disabled={prediction.isPending} onPress={() => void choosePhoto()}/>
    {photo && <Image source={{ uri: photo.uri }} style={{ width: '100%', height: 220, borderRadius: 12 }} resizeMode="contain"/>}
    <Button title={copy("Identify crop")} loading={prediction.isPending} disabled={!photo}
      onPress={() => { if (photo) prediction.mutate(photo); }}/>
    {prediction.data && <Text selectable style={styles.subtitle}>
      {typeof prediction.data === 'string' ? prediction.data : JSON.stringify(prediction.data, null, 2)}
    </Text>}
  </Screen>;
}
