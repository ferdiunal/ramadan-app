import { create } from 'zustand';
import { dbService } from '../services/database.service';

interface FavoritesState {
    favorites: number[];
    loading: boolean;
    initialized: boolean;
    loadFavorites: () => Promise<void>;
    toggleFavorite: (id: number) => Promise<void>;
    isFavorite: (id: number) => boolean;
    reorderFavorites: (newOrder: number[]) => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
    favorites: [],
    loading: true,
    initialized: false,

    loadFavorites: async () => {
        if (get().initialized) return;

        set({ loading: true });
        try {
            await dbService.init(); // Ensure DB is ready
            const items = await dbService.getFavorites();
            set({ favorites: items.map(i => i.id), initialized: true });
        } catch (error) {
            console.error('Failed to load favorites store:', error);
        } finally {
            set({ loading: false });
        }
    },

    toggleFavorite: async (id: number) => {
        const { favorites } = get();
        const isFav = favorites.includes(id);

        // Optimistic update
        if (isFav) {
            set({ favorites: favorites.filter(f => f !== id) });
            await dbService.removeFavorite(id);
        } else {
            set({ favorites: [...favorites, id] });
            await dbService.addFavorite(id);
        }
    },

    isFavorite: (id: number) => {
        return get().favorites.includes(id);
    },

    reorderFavorites: async (newOrder: number[]) => {
        // Optimistic update
        set({ favorites: newOrder });
        await dbService.setFavoritesOrder(newOrder);
    }
}));
