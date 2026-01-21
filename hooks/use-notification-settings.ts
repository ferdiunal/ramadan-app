import { useEffect } from 'react';
import { DEFAULT_SETTINGS, NotificationSetting, PrayerTimeKey, useSettingsStore } from '../store/settings-store';

// Export types and defaults for backward compatibility
export { DEFAULT_SETTINGS };
export type { NotificationSetting, PrayerTimeKey };

export function useNotificationSettings() {
    const {
        settings,
        loading,
        updateSetting,
        getSetting,
        loadSettings,
        saveSettings
    } = useSettingsStore();

    // Initial load
    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    return {
        settings,
        loading,
        updateSetting,
        getSetting,
        refresh: loadSettings,
        saveSettings
    };
}
