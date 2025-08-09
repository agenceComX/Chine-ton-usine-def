// Données pour les suggestions de recherche dynamiques basées sur les vrais produits
export const realProductSuggestions = [
    // Noms exacts des produits actuels dans Firebase
    'Lunettes de Soleil Premium UV400',
    'Montre Connectée Smartwatch Pro X1',
    'Powerbank 20000mAh Ultra-Compact',
    'Chargeur Sans Fil Rapide 15W',
    'Écouteurs Bluetooth Pro 5.0',
    'Housse Téléphone Protection 360°',
    'Smartphone Android 12',

    // Variations et termes de recherche populaires
    'lunettes de soleil',
    'lunettes uv400',
    'montre connectée',
    'smartwatch',
    'powerbank',
    'batterie externe',
    'chargeur sans fil',
    'chargeur rapide',
    'écouteurs bluetooth',
    'écouteurs pro',
    'housse téléphone',
    'protection téléphone',
    'smartphone android',
    'téléphone',

    // Catégories et mots-clés
    'électronique',
    'accessoires',
    'audio',
    'chargeur',
    'protection',
    'bluetooth',
    'sans fil',
    'premium',
    'pro',
    'ultra-compact',
    'rapide'
];

export const categoryBasedSuggestions = {
    electronics: [
        'Écouteurs Bluetooth Pro 5.0',
        'Powerbank 20000mAh Ultra-Compact',
        'Chargeur Sans Fil Rapide 15W',
        'Montre Connectée Smartwatch Pro X1',
        'Smartphone Android 12',
        'bluetooth',
        'sans fil',
        'batterie',
        'chargeur',
        'audio'
    ],
    accessories: [
        'Lunettes de Soleil Premium UV400',
        'Housse Téléphone Protection 360°',
        'accessoires téléphone',
        'protection',
        'lunettes',
        'housse',
        'uv400',
        'premium'
    ],
    fashion: [
        'Lunettes de Soleil Premium UV400',
        'lunettes de soleil',
        'accessoires mode',
        'protection solaire',
        'uv400',
        'fashion'
    ]
};

// Mots-clés optimisés pour l'autocomplétion
export const optimizedKeywords = [
    // Produits principaux
    'écouteurs', 'bluetooth', 'pro',
    'powerbank', 'batterie', 'externe', 'ultra-compact',
    'chargeur', 'sans fil', 'rapide',
    'montre', 'connectée', 'smartwatch',
    'lunettes', 'soleil', 'uv400', 'premium',
    'housse', 'téléphone', 'protection',
    'smartphone', 'android',

    // Caractéristiques
    '20000mah', '15w', '5.0', '360°',

    // Catégories
    'électronique', 'accessoires', 'audio',
    'mode', 'tech', 'mobile'
];

// Fonction pour obtenir des suggestions intelligentes
export function getSmartSuggestions(query: string, limit: number = 8): string[] {
    const lowerQuery = query.toLowerCase().trim();

    if (lowerQuery.length < 2) {
        return realProductSuggestions.slice(0, limit);
    }

    // Recherche dans les suggestions réelles
    const filtered = realProductSuggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(lowerQuery)
    );

    // Ajouter des suggestions de catégorie si pertinent
    Object.values(categoryBasedSuggestions).forEach(categorySuggestions => {
        categorySuggestions.forEach(suggestion => {
            if (suggestion.toLowerCase().includes(lowerQuery) &&
                !filtered.includes(suggestion)) {
                filtered.push(suggestion);
            }
        });
    });

    return filtered.slice(0, limit);
}

// Fonction pour obtenir des suggestions avec indication du type
export function getSmartSuggestionsWithType(query: string, limit: number = 8): Array<{ text: string, isProduct: boolean }> {
    const suggestions = getSmartSuggestions(query, limit);

    return suggestions.map(suggestion => ({
        text: suggestion,
        isProduct: realProductSuggestions.includes(suggestion)
    }));
}
