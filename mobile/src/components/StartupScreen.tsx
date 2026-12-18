import React from 'react';
import { Text, View } from 'react-native';
import { Screen, useScreenTheme } from './Screen';
import { usePreferencesStore } from '../stores/preferencesStore';
import { t } from '../i18n/translations';

export default function StartupScreen() {
  const { COLORS, styles } = useScreenTheme();
  const lang = usePreferencesStore(state => state.language);
  return <Screen>
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('loading', lang)}>
      <View style={[styles.row, { justifyContent: 'space-between', paddingVertical: 16 }]}>
        <Text style={[styles.title, { color: COLORS.primary }]}>{t('appName', lang)}</Text>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.light }}/>
      </View>
      <View style={{ height: 42, borderRadius: 14, backgroundColor: COLORS.light, marginBottom: 16 }}/>
      {[0, 1].map(index => <View key={index} style={styles.card}>
        <View style={[styles.row, { gap: 10, marginBottom: 12 }]}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.light }}/>
          <View style={{ width: '40%', height: 12, borderRadius: 6, backgroundColor: COLORS.light }}/>
        </View>
        <View style={{ height: 146, borderRadius: 12, backgroundColor: COLORS.light }}/>
        <View style={{ height: 12, width: '55%', marginTop: 14, borderRadius: 6, backgroundColor: COLORS.light }}/>
      </View>)}
    </View>
  </Screen>;
}
