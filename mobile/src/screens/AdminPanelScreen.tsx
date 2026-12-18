import { LocationFields } from '../components/LocationFields';
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCatalog, listAdmin, updateAdmin, type AdminSection } from '../services/admin';
import { RootStackParamList } from '../types';
import { Screen, useScreenTheme } from '../components/Screen';
import { Button, EmptyState, ErrorState, Field, Header, Loading } from '../components/UI';
import { useCopy } from '../i18n/copy';
import { catalogName } from '../i18n/catalog';
import { useAuthStore } from '../stores/authStore';
import { entityId } from '../utils/normalize';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminPanel'>;
const sections = { reports: 'Reports', users: 'Users', posts: 'Posts', crops: 'Crops', mandis: 'Mandis' } as const;
const empty = { name: '', nameHi: '', district: '', state: '' };

export default function AdminPanelScreen({ navigation }: Props) {
  const { styles } = useScreenTheme();
  const { copy, lang } = useCopy();
  const viewer = useAuthStore(state => state.user);
  const [section, setSection] = useState<AdminSection>('reports');
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(25);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(empty);
  const [editing, setEditing] = useState<string>();
  const [hindiName, setHindiName] = useState('');
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ['admin', section], queryFn: () => listAdmin(section), enabled: viewer?.role === 'admin' });
  const refresh = () => {
    for (const key of ['admin', 'posts', 'crop-posts', 'post', 'crops', 'mandis', 'post-mandis', 'mandi', 'home-people']) {
      void cache.invalidateQueries({ queryKey: [key] });
    }
  };
  const change = useMutation({
    mutationFn: ({ path, data }: { path: string; data?: Record<string, unknown> }) => updateAdmin(path, data),
    onSuccess: () => { setEditing(undefined); refresh(); },
    onError: error => Alert.alert(copy('Action failed'), error.message),
  });
  const create = useMutation({
    mutationFn: (catalog: 'crops' | 'mandis') => createCatalog(catalog, draft),
    onSuccess: () => { setAdding(false); setDraft(empty); refresh(); },
    onError: error => Alert.alert(copy('Could not add item'), error.message),
  });
  const confirm = (label: string, path: string, data?: Record<string, unknown>) =>
    Alert.alert(copy(label), copy('Apply this change?'), [
      { text: copy('Cancel'), style: 'cancel' },
      { text: copy(label), style: 'destructive', onPress: () => change.mutate({ path, data }) },
    ]);
  if (viewer?.role !== 'admin') return <Screen><Header title={copy('Admin')} onBack={navigation.goBack}/></Screen>;
  const catalog = section === 'crops' || section === 'mandis';
  const rows = (query.data ?? []).filter(row => [row.name, row.nameHi, row.district, row.state, row.fullName, row.reason,
    row.farmer?.fullName, row.description, row.post?.description, row.crop?.name, row.crop?.nameHi]
    .some(value => value?.toLowerCase().includes(search.trim().toLowerCase())) || !search.trim());
  const busy = change.isPending || create.isPending;

  return <Screen scroll>
    <Header title={copy('Admin')} onBack={navigation.goBack}/>
    <View style={[styles.row, { flexWrap: 'wrap', gap: 6, marginBottom: 12 }]}>
      {(Object.keys(sections) as AdminSection[]).map(key => <Button key={key} title={copy(sections[key])}
        secondary={section !== key} onPress={() => { setSection(key); setSearch(''); setVisible(25); setAdding(false); setEditing(undefined); }}/>)}
    </View>
    <Field placeholder={copy('Search this list')} value={search} onChangeText={value => { setSearch(value); setVisible(25); }}/>
    {catalog && <Button title={copy(adding ? 'Cancel' : section === 'crops' ? 'Add crop' : 'Add mandi')}
      secondary onPress={() => { setDraft(empty); setAdding(!adding); }}/>}
    {adding && (section === 'crops' || section === 'mandis') && <View style={styles.card}>
      <Field label={copy('English name')} value={draft.name} maxLength={120} onChangeText={name => setDraft({ ...draft, name })}/>
      <Field label={copy('Hindi name')} value={draft.nameHi} maxLength={120} onChangeText={nameHi => setDraft({ ...draft, nameHi })}/>
      {section === 'mandis' && <>
        <LocationFields state={draft.state} district={draft.district}
          onState={state => setDraft(current => ({...current,state}))}
          onDistrict={district => setDraft(current => ({...current,district}))}/>
      </>}
      <Button title={copy('Add')} loading={create.isPending}
        disabled={!draft.name.trim() || !draft.nameHi.trim() || (section === 'mandis' && (!draft.district.trim() || !draft.state.trim()))}
        onPress={() => create.mutate(section)}/>
    </View>}
    {query.isLoading ? <Loading/> : query.isError
      ? <ErrorState message={query.error.message} retry={() => void query.refetch()}/>
      : !rows.length ? <EmptyState title={copy('No results')}/> : rows.slice(0, visible).map(item => {
        const path = section + '/' + encodeURIComponent(item._id);
        const title = catalog ? catalogName(item.name, lang, item.nameHi)
          : section === 'users' ? item.fullName
          : section === 'posts' ? catalogName(item.crop?.name, lang, item.crop?.nameHi) || copy('Post')
          : copy(item.reason || 'Report');
        const details = catalog ? [catalogName(item.district, lang), catalogName(item.state, lang)].filter(Boolean).join(', ')
          : section === 'users' ? copy(item.role || 'User')
          : section === 'posts' ? [item.farmer?.fullName, item.description].filter(Boolean).join(' · ')
          : item.details || item.post?.description;
        return <View key={item._id} style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {!!details && <Text numberOfLines={5} style={styles.subtitle}>{details}</Text>}
          <View style={[styles.row, { gap: 8, marginTop: 9, flexWrap: 'wrap' }]}>
            {section === 'users' && item._id !== entityId(viewer) && <Button title={copy(item.isBlocked ? 'Unblock user' : 'Block user')}
              disabled={busy} secondary onPress={() => confirm(item.isBlocked ? 'Unblock user' : 'Block user', path + (item.isBlocked ? '/unblock' : '/block'))}/>}
            {section === 'posts' && <Button title={copy('Review full post')} secondary onPress={() => navigation.navigate('PostDetail', { postId: item._id, moderation: true })}/>}
            {section === 'posts' && item.isActive !== false && <Button title={copy('Remove post')} secondary disabled={busy}
              onPress={() => confirm('Remove post', path + '/moderate', { status: 'rejected' })}/>}
            {section === 'posts' && item.isActive === false && <Text style={styles.subtitle}>{copy('Removed')}</Text>}
            {section === 'reports' && <>
              <Text style={styles.subtitle}>{copy(item.status || 'open')}</Text>
              {item.status === 'open' && <Button title={copy('Mark reviewed')} disabled={busy} secondary
                onPress={() => change.mutate({ path: path + '/review', data: { status: 'reviewed' } })}/>}
              {item.post?._id && <Button title={copy('Remove reported post')} disabled={busy} secondary
                onPress={() => confirm('Remove reported post', 'posts/' + encodeURIComponent(item.post!._id) + '/moderate', { status: 'rejected' })}/>}
            </>}
            {catalog && <>
              <Button title={copy(item.isActive === false ? 'Restore' : 'Remove')} secondary disabled={busy}
                onPress={() => confirm(item.isActive === false ? 'Restore' : 'Remove', path, { isActive: item.isActive === false })}/>
              <Button title={copy('Edit Hindi name')} secondary onPress={() => { setEditing(item._id); setHindiName(item.nameHi || ''); }}/>
            </>}
          </View>
          {editing === item._id && <View style={{ marginTop: 8 }}>
            <Field label={copy('Hindi name')} value={hindiName} maxLength={120} onChangeText={setHindiName}/>
            <Button title={copy('Save')} disabled={busy || !hindiName.trim()} onPress={() => change.mutate({ path, data: { nameHi: hindiName } })}/>
          </View>}
        </View>;
      })}
    {visible < rows.length && <Button title={copy("Show more")} secondary onPress={() => setVisible(visible + 25)}/>}
  </Screen>;
}
