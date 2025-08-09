// Placeholder images pour les produits
export const PLACEHOLDER_IMAGES = {
    electronics: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjgwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkZGZmIi8+CiAgPGNpcmNsZSBjeD0iNDAwIiBjeT0iMzAwIiByPSI2MCIgZmlsbD0iIzk5OTlmZiIvPgogIDxyZWN0IHg9IjMwMCIgeT0iNDAwIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzk5OTlmZiIvPgogIDx0ZXh0IHg9IjQwMCIgeT0iNTUwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM2NjY2Y2MiIHRleHQtYW5jaG9yPSJtaWRkbGUiPsOJbGVjdHJvbmlxdWU8L3RleHQ+Cjwvc3ZnPg==',
    fashion: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjgwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZmZlZWVlIi8+CiAgPHBhdGggZD0iTTMwMCAyMDBMNTAwIDIwMEw0ODAgNTAwTDMyMCA1MDBaIiBmaWxsPSIjZmZiYmJiIi8+CiAgPHRleHQgeD0iNDAwIiB5PSI1NTAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0iI2NjNjY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+TW9kZTwvdGV4dD4KPC9zdmc+',
    home: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjgwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZWVmZmVlIi8+CiAgPHJlY3QgeD0iMjUwIiB5PSIzMDAiIHdpZHRoPSIzMDAiIGhlaWdodD0iMjUwIiBmaWxsPSIjYmJmZmJiIi8+CiAgPHBvbHlnb24gcG9pbnRzPSIyMDAsMzAwIDQwMCwyMDAgNjAwLDMwMCIgZmlsbD0iIzk5ZGQ5OSIvPgogIDx0ZXh0IHg9IjQwMCIgeT0iNTgwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM2NmJiNjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk1haXNvbjwvdGV4dD4KPC9zdmc+',
    default: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjgwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+CiAgPGNpcmNsZSBjeD0iNDAwIiBjeT0iMzUwIiByPSI4MCIgZmlsbD0iIzk0YTNiOCIvPgogIDx0ZXh0IHg9IjQwMCIgeT0iNTAwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM2Mzc0OGIiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlByb2R1aXQ8L3RleHQ+Cjwvc3ZnPg=='
};

export function getPlaceholderImage(category?: string): string {
    const categoryLower = category?.toLowerCase() || '';

    if (categoryLower.includes('électronique') || categoryLower.includes('electronic')) {
        return PLACEHOLDER_IMAGES.electronics;
    }
    if (categoryLower.includes('mode') || categoryLower.includes('fashion') || categoryLower.includes('vêtement')) {
        return PLACEHOLDER_IMAGES.fashion;
    }
    if (categoryLower.includes('maison') || categoryLower.includes('home')) {
        return PLACEHOLDER_IMAGES.home;
    }

    return PLACEHOLDER_IMAGES.default;
}
