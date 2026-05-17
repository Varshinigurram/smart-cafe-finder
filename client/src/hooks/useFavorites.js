/**
 * useFavorites — thin compatibility wrapper around AppContext.
 * The source of truth for favorites is now AppContext (AppProvider).
 * This hook exists for backward compatibility with any component that
 * previously imported it directly.
 */
import { useApp } from '../context/AppContext';

export function useFavorites() {
  const { favorites, favoritePlaceIds, toggleFavorite, loadFavorites } = useApp();
  return {
    favorites,
    favoriteIds: favoritePlaceIds,
    favoriteIdsSet: favoritePlaceIds,
    loading: false,
    toggleFavorite,
    refetch: loadFavorites,
  };
}
