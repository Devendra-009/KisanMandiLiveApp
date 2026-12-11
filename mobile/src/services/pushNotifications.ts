import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { api } from './api';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true, shouldShowBanner: true, shouldShowList: true }) });

/** Registers the device token with the API. The backend must implement this endpoint. */
export async function registerPushToken(): Promise<string | null> {
  try {
    if (!Device.isDevice) return null;
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return null;
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('default', { name: 'Default', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 250, 250, 250] });
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId || projectId.startsWith('REPLACE_WITH_')) return null;
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    try { await api.post('/notifications/register-device', { token, platform: Platform.OS }); } catch { /* App inbox still works if the backend has not added device registration. */ }
    return token;
  } catch {
    // Push permissions/configuration must never prevent login or app startup.
    return null;
  }
}
