import { useEffect } from 'react';
import { useFavoritesStore } from '../store/favorites-store';

export interface FavoriteItem {
    id: number;
    addedAt: number;
}

export const useFavorites = () => {
    const {
        favorites,
        loading,
        toggleFavorite,
        isFavorite,
        reorderFavorites,
        loadFavorites
    } = useFavoritesStore();

    useEffect(() => {
        loadFavorites();
    }, [loadFavorites]);

    return {
        favorites,
        loading,
        toggleFavorite,
        isFavorite,
        reorderFavorites,
        loadFavorites
    };
};
