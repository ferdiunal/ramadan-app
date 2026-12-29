import AsyncStorage from "@react-native-async-storage/async-storage";
import type { DhikrState, FavoriteItem } from "./database.service";

// Browser storage also works on hosts without cross-origin isolation for SQLite WASM.
async function read<T>(key: string, fallback: T): Promise<T> {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
}

const favoritesKey = "@ramazan/favorites";

export const dbService = {
    async init() {},
    getSetting: read,
    saveSetting(key: string, value: unknown) {
        return AsyncStorage.setItem(key, JSON.stringify(value));
    },
    getFavorites() {
        return read<FavoriteItem[]>(favoritesKey, []);
    },
    async addFavorite(id: number) {
        const current = await this.getFavorites();
        if (!current.some(item => item.id === id)) {
            await this.saveSetting(favoritesKey, [{ id, addedAt: Date.now() }, ...current]);
        }
    },
    async removeFavorite(id: number) {
        const current = await this.getFavorites();
        await this.saveSetting(favoritesKey, current.filter(item => item.id !== id));
    },
    setFavoritesOrder(ids: number[]) {
        return this.saveSetting(favoritesKey, ids.map((id, i) => ({ id, addedAt: Date.now() - i })));
    },
    getDhikrState(userId = "guest") {
        return read<DhikrState | null>(`dhikr_state_${userId}`, null);
    },
    saveDhikrState(userId = "guest", count: number, step: number) {
        return this.saveSetting(`dhikr_state_${userId}`, { userId, count, step, lastUpdated: Date.now() });
    },
    async clearAll() {
        const keys = await AsyncStorage.getAllKeys();
        await AsyncStorage.multiRemove(keys.filter(key => key.startsWith("dhikr_state_") ||
            key === favoritesKey || key === "@notification_settings"));
    },
};
