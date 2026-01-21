import type { NotificationSetting } from '@/hooks/use-notification-settings';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { PRAYER_NAMES_TR } from './prayer-service';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const NotificationService = {
    /**
     * Request permissions and configure channels (Android)
     */
    registerForPushNotificationsAsync: async () => {
        let token;

        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });

            // Ezan sesi için özel kanal
            await Notifications.setNotificationChannelAsync('ezan', {
                name: 'Ezan Vakti',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 500, 500, 500],
                sound: 'ezan.wav', // Bu dosyanın assets içinde olması gerekir, şimdilik dummy
            });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return;
        }
    },

    /**
     * Schedule notifications for a list of prayer times
     * @param prayerTimes Raw Date objects for prayer times
     * @param settings User notification settings
     */
    schedulePrayerNotifications: async (
        prayerTimes: { [key: string]: Date },
        settings: NotificationSetting[]
    ) => {
        // Önceki zamanlanmış bildirimleri temizle (opsiyonel, stratejiye bağlı)
        // await Notifications.cancelAllScheduledNotificationsAsync();
        // Ancak her gün için ayrı planlama yapılacaksa, sadece o gününkileri temizlemek daha iyi olabilir.
        // Şimdilik basitlik adına hepsini temizleyip yeniden planlayalım (demo için).
        // Gerçek app'te daha akıllı bir diff mekanizması gerekir.

        // Not: Bu implementasyon basitçe bir sonraki vakitler için planlama yapar.
        // Arka planda çalışan bir task (BackgroundFetch) ile her gün yenilenmelidir.

        for (const setting of settings) {
            if (!setting.enabled) continue;

            const prayerKey = setting.id; // 'imsak', 'ogle', etc.
            // Mapping from Turkish key to English key used in rawTimes
            const rawKeyMap: Record<string, string> = {
                'imsak': 'fajr',
                'gunes': 'sunrise',
                'ogle': 'dhuhr',
                'ikindi': 'asr',
                'aksam': 'maghrib',
                'yatsi': 'isha'
            };

            const rawKey = rawKeyMap[prayerKey];
            const prayerDate = prayerTimes[rawKey];

            if (!prayerDate) continue;

            // Calculate trigger time
            const triggerDate = new Date(prayerDate);
            triggerDate.setMinutes(triggerDate.getMinutes() - setting.offset);

            // Eğer zaman geçmişse planlama yapma
            if (triggerDate.getTime() < Date.now()) continue;

            const title = PRAYER_NAMES_TR[rawKey] || setting.label;
            const body = setting.offset === 0
                ? `${title} Vakti Girdi`
                : `${title} Vaktine ${setting.offset} Dakika Kaldı`;

            await Notifications.scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    sound: setting.sound === 'ezan' ? 'ezan.wav' : (setting.sound === 'silent' ? undefined : 'default'),
                    vibrate: setting.vibration ? [0, 250, 250, 250] : [],
                },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.DATE,
                    date: triggerDate,
                },
            });
        }
    },

    /**
     * Cancel all scheduled notifications
     */
    cancelAllNotifications: async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();
    },

    /**
     * Send an immediate test notification
     */
    sendTestNotification: async () => {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Test Bildirimi",
                body: "Ramazan uygulaması bildirimleri çalışıyor!",
                sound: 'default',
            },
            trigger: null, // null means immediate
        });
    }
};
