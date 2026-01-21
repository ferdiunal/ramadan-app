import AsyncStorage from '@react-native-async-storage/async-storage';
import { dbService } from './database.service';

const MIGRATION_KEY = '@migration_v1_complete';

// Old keys
const FAVORITES_KEY = '@favorites_v1';
const STORAGE_KEY = '@notification_settings';
// Dhikr keys dynamic: dhikr_state_${userId || 'guest'}

export const migrationService = {
    async migrateIfNeeded() {
        try {
            const isMigrated = await AsyncStorage.getItem(MIGRATION_KEY);
            if (isMigrated === 'true') {
                return;
            }

            console.log('Starting data migration to SQLite...');
            await dbService.init();

            // 1. Migrate Favorites
            const favoritesJson = await AsyncStorage.getItem(FAVORITES_KEY);
            if (favoritesJson) {
                const favorites: number[] = JSON.parse(favoritesJson);
                for (const id of favorites) {
                    await dbService.addFavorite(id);
                }
                console.log(`Migrated ${favorites.length} favorites.`);
            }

            // 2. Migrate Notification Settings
            const settingsJson = await AsyncStorage.getItem(STORAGE_KEY);
            if (settingsJson) {
                // We just store it as blob in new DB
                const settings = JSON.parse(settingsJson);
                await dbService.saveSetting(STORAGE_KEY, settings);
                console.log('Migrated notification settings.');
            }

            // 3. Migrate Dhikr (Guest only primarily)
            const guestDhikr = await AsyncStorage.getItem('dhikr_state_guest');
            if (guestDhikr) {
                const { count, step } = JSON.parse(guestDhikr);
                await dbService.saveDhikrState('guest', count || 0, step || 0);
                console.log('Migrated guest dhikr state.');
            }

            // Mark as complete
            await AsyncStorage.setItem(MIGRATION_KEY, 'true');
            console.log('Migration completed successfully.');

        } catch (error) {
            console.error('Migration failed:', error);
        }
    }
};
