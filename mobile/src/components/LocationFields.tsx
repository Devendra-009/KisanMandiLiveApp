import React, { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import districts from './indiaDistricts.json';
import { Screen, useScreenTheme } from './Screen';
import { Button, Field, Header } from './UI';
import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';

interface Props { state: string; district: string; onState: (value: string) => void; onDistrict: (value: string) => void }
const catalog: Record<string, string[]> = districts;
export function LocationFields({ state, district, onState, onDistrict }: Props) {
  const { copy, lang } = useCopy();
  const { styles, COLORS } = useScreenTheme();
  const [picker, setPicker] = useState<'State' | 'District'>();
  const [search, setSearch] = useState('');
  const [manual, setManual] = useState(false);
  const options = picker === 'State' ? Object.keys(catalog) : (catalog[state] ?? []);
  const label = picker === 'State' ? 'State' : 'District';
  const open = (value: 'State' | 'District') => { setSearch(''); setPicker(value); };
  function select(value: string) {
    if (picker === 'State') { if (state !== value) onDistrict(''); onState(value); setManual(false); }
    else onDistrict(value);
    setPicker(undefined);
  }
  return <View style={{ gap: 8, marginBottom: 12 }}>
    <Text style={styles.label}>{copy('State')}</Text>
    <Button title={catalogName(state, lang) || copy('Select state')} secondary onPress={() => open('State')}/>
    <Text style={styles.label}>{copy('District')}</Text>
    {manual ? <Field label={copy('District')} value={district} onChangeText={onDistrict} maxLength={80}/>
      : <Button title={catalogName(district, lang) || copy('Select district')} secondary disabled={!state} onPress={() => open('District')}/>}
    <Modal visible={!!picker} animationType="slide" onRequestClose={() => setPicker(undefined)}>
      <Screen keyboard><Header title={copy(label)} onBack={() => setPicker(undefined)}/>
        <Field value={search} onChangeText={setSearch} placeholder={copy('Search this list')}/>
        <FlatList data={options.filter(value => (value + ' ' + catalogName(value, lang)).toLowerCase().includes(search.trim().toLowerCase()))}
          keyExtractor={item => item} keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => select(item)}
            style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
            <Text style={styles.label}>{catalogName(item, lang)}</Text>
          </Pressable>}/>
        {picker === 'District' && <Button title={copy('Enter district manually')} secondary
          onPress={() => { setManual(true); setPicker(undefined); }}/>}
      </Screen>
    </Modal>
  </View>;
}
