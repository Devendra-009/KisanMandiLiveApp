import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from './src/stores/authStore';
import { usePreferencesStore } from './src/stores/preferencesStore';
import { useScreenTheme } from './src/components/Screen';
import { registerPushToken } from './src/services/pushNotifications';
import { setUnauthorizedHandler } from './src/services/api';
import { AppErrorBoundary } from './src/components/AppErrorBoundary';
import type { RootStackParamList, MainTabParamList } from './src/types';
import { t } from './src/i18n/translations';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import MandiScreen from './src/screens/MandiScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import ChatListScreen from './src/screens/ChatListScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { translate } from './src/i18n/copy';
import UserProfileScreen from './src/screens/UserProfileScreen';
import ChatDetailScreen from './src/screens/ChatDetailScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import FollowersScreen from './src/screens/FollowersScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30000, refetchOnWindowFocus: false }, mutations: { retry: 0 } } });

function MainTabs() {
  const { COLORS } = useScreenTheme();
  const insets = useSafeAreaInsets();
  const lang = usePreferencesStore(s => s.language);
  const labels = { Home: t('home', lang), Mandi: t('mandi', lang), Create: t('create', lang), Chat: t('chat', lang), News: translate('News', lang) };
  const icons: Record<keyof MainTabParamList, string> = { Home: '\u2302', Mandi: '\u25a6', Create: '+', Chat: '\u25a4', News: '\u25a3' };
  return <Tabs.Navigator screenOptions={({ route }) => ({
    headerShown: false,
    tabBarHideOnKeyboard: true,
    tabBarActiveTintColor: COLORS.primary,
    tabBarInactiveTintColor: COLORS.muted,
    tabBarStyle: { height: 60 + insets.bottom, paddingTop: 5, paddingBottom: Math.max(5, insets.bottom), borderTopColor: COLORS.border, backgroundColor: COLORS.card },
    tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
    tabBarIcon: ({ color, focused }) => <View style={{ width: 30, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: focused ? COLORS.light : 'transparent' }}><Text style={{ color, fontSize: route.name === 'Create' ? 27 : 21, fontWeight: '900', lineHeight: 25 }}>{icons[route.name]}</Text></View>,
    tabBarLabel: labels[route.name]
  })}>
    <Tabs.Screen name="Home" component={HomeScreen}/>
    <Tabs.Screen name="Mandi" component={MandiScreen}/>
    <Tabs.Screen name="Create" component={CreatePostScreen}/>
    <Tabs.Screen name="Chat" component={ChatListScreen}/>
    <Tabs.Screen name="News" getComponent={() => require('./src/screens/NewsScreen').default}/>
  </Tabs.Navigator>;
}

function AppNavigation() {
  const { COLORS } = useScreenTheme();
  const { isAuthenticated, isHydrating, hydrate } = useAuthStore();
  const { darkMode, hydrate: hydratePreferences } = usePreferencesStore();
  useEffect(() => { void hydrate(); void hydratePreferences(); setUnauthorizedHandler(() => { void useAuthStore.getState().expireSession(); }); return () => setUnauthorizedHandler(null); }, [hydrate, hydratePreferences]);
  useEffect(() => { if (isAuthenticated) void registerPushToken(); }, [isAuthenticated]);
  if (isHydrating) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.bg }}><ActivityIndicator size="large" color={COLORS.primary}/></View>;
  const baseTheme = darkMode ? DarkTheme : DefaultTheme;
  const navTheme = { ...baseTheme, colors: { ...baseTheme.colors, primary: COLORS.primary,
    background: COLORS.bg, card: COLORS.card, text: COLORS.text, border: COLORS.border } };
  return <NavigationContainer theme={navTheme}><Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: COLORS.bg } }}>
    {isAuthenticated ? <>
      <Stack.Screen name="MainTabs" component={MainTabs}/>
      <Stack.Screen name="Profile" component={ProfileScreen}/>
      <Stack.Screen name="PostDetail" getComponent={() => require('./src/screens/PostDetailScreen').default}/><Stack.Screen name="UserProfile" component={UserProfileScreen}/><Stack.Screen name="ChatDetail" component={ChatDetailScreen}/>
      <Stack.Screen name="MandiDetail" getComponent={() => require('./src/screens/MandiDetailScreen').default}/><Stack.Screen name="Notifications" component={NotificationsScreen}/><Stack.Screen name="AIAssistant" getComponent={() => require('./src/screens/AIAssistantScreen').default}/><Stack.Screen name="Settings" component={SettingsScreen}/><Stack.Screen name="CropDetail" getComponent={() => require('./src/screens/CropDetailScreen').default}/><Stack.Screen name="AdminPanel" getComponent={() => require('./src/screens/AdminPanelScreen').default}/><Stack.Screen name="Followers" component={FollowersScreen}/>
    </> : <><Stack.Screen name="Login" component={LoginScreen}/><Stack.Screen name="Register" component={RegisterScreen}/><Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen}/></>}
  </Stack.Navigator></NavigationContainer>;
}
export default function App() { return <AppErrorBoundary><SafeAreaProvider><QueryClientProvider client={queryClient}><AppNavigation/></QueryClientProvider></SafeAreaProvider></AppErrorBoundary>; }
