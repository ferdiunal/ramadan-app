import { create } from 'zustand';
import { dbService } from '../services/database.service';

const STORAGE_KEY = '@notification_settings';

export type PrayerTimeKey = 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';

export interface NotificationSetting {
    id: PrayerTimeKey;
    label: string;
    offset: number; // minutes before: 0, 15, 30, 45
    sound: 'standard' | 'ezan' | 'silent';
    vibration: boolean;
    enabled: boolean;
}

export const DEFAULT_SETTINGS: NotificationSetting[] = [
    { id: 'imsak', label: 'İmsak', offset: 0, sound: 'ezan', vibration: true, enabled: true },
    { id: 'gunes', label: 'Güneş', offset: 15, sound: 'standard', vibration: true, enabled: true },
    { id: 'ogle', label: 'Öğle', offset: 0, sound: 'ezan', vibration: true, enabled: true },
    { id: 'ikindi', label: 'İkindi', offset: 0, sound: 'ezan', vibration: true, enabled: true },
    { id: 'aksam', label: 'Akşam', offset: 0, sound: 'ezan', vibration: true, enabled: true },
    { id: 'yatsi', label: 'Yatsı', offset: 30, sound: 'standard', vibration: true, enabled: true },
];

interface SettingsState {
    settings: NotificationSetting[];
    loading: boolean;
    initialized: boolean;

    // Actions
    loadSettings: () => Promise<void>;
    updateSetting: (id: PrayerTimeKey, updates: Partial<NotificationSetting>) => Promise<void>;
    saveSettings: (newSettings: NotificationSetting[]) => Promise<void>;
    getSetting: (id: string) => NotificationSetting | undefined;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
    settings: DEFAULT_SETTINGS,
    loading: true,
    initialized: false,

    loadSettings: async () => {
        if (get().initialized) return;

        set({ loading: true });
        try {
            await dbService.init();
            const storedSettings = await dbService.getSetting<NotificationSetting[]>(STORAGE_KEY, DEFAULT_SETTINGS);

            // Merge logic to handle new keys in future
            const mergedSettings = DEFAULT_SETTINGS.map(def => {
                const stored = storedSettings.find((s: NotificationSetting) => s.id === def.id);
                return stored ? { ...def, ...stored } : def;
            });

            set({ settings: mergedSettings, initialized: true });
        } catch (error) {
            console.error('Failed to load settings:', error);
            // Fallback to defaults
            set({ settings: DEFAULT_SETTINGS, initialized: true });
        } finally {
            set({ loading: false });
        }
    },

    updateSetting: async (id: PrayerTimeKey, updates: Partial<NotificationSetting>) => {
        const { settings } = get();
        const newSettings = settings.map(item =>
            item.id === id ? { ...item, ...updates } : item
        );

        set({ settings: newSettings });
        await dbService.saveSetting(STORAGE_KEY, newSettings);
    },

    saveSettings: async (newSettings: NotificationSetting[]) => {
        set({ settings: newSettings });
        await dbService.saveSetting(STORAGE_KEY, newSettings);
    },

    getSetting: (id: string) => {
        return get().settings.find(s => s.id === id);
    }
}));
