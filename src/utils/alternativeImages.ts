// Sources d'images alternatives pour les produits
export const ALTERNATIVE_IMAGE_SOURCES = {
    // Images d'électronique
    electronics: [
        'https://picsum.photos/800/800?random=1', // Lorem Picsum
        'https://source.unsplash.com/800x800/?electronics,gadget',
        'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
        'https://placeimg.com/800/800/tech', // PlaceIMG
    ],

    // Images de mode et accessoires
    fashion: [
        'https://picsum.photos/800/800?random=2',
        'https://source.unsplash.com/800x800/?fashion,clothing',
        'https://images.pexels.com/photos/1631677/pexels-photo-1631677.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
        'https://placeimg.com/800/800/fashion',
    ],

    // Images de maison et décoration
    home: [
        'https://picsum.photos/800/800?random=3',
        'https://source.unsplash.com/800x800/?home,interior',
        'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
        'https://placeimg.com/800/800/arch',
    ],

    // Images de bagagerie
    baggage: [
        'https://picsum.photos/800/800?random=4',
        'https://source.unsplash.com/800x800/?bag,luggage',
        'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
        'https://placeimg.com/800/800/objects',
    ],

    // Images génériques
    general: [
        'https://picsum.photos/800/800?random=5',
        'https://source.unsplash.com/800x800/?product,object',
        'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
        'https://placeimg.com/800/800/any',
    ]
};

// Images spécifiques par produit avec correspondance exacte aux noms
export const PRODUCT_SPECIFIC_IMAGES: Record<string, string[]> = {
    // Écouteurs Bluetooth
    'écouteurs bluetooth premium': [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=800&h=800&fit=crop&q=80'
    ],
    'écouteurs bluetooth pro': [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop&q=80'
    ],
    'écouteurs': [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop&q=80'
    ],

    // Smartphones
    'smartphone android': [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop&q=80'
    ],
    'smartphone': [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&q=80'
    ],

    // Powerbank
    'powerbank': [
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        'https://images.unsplash.com/photo-1585979542925-f4c7c52b1c1c?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1605811748877-9a78b0b9c2b5?w=800&h=800&fit=crop&q=80'
    ],

    // Chargeurs
    'chargeur sans fil': [
        'https://images.unsplash.com/photo-1553556135-009e5858adce?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        'https://images.unsplash.com/photo-1609592806003-c8b24c4e16db?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1621570180008-3be2e4bbf56b?w=800&h=800&fit=crop&q=80'
    ],
    'chargeur': [
        'https://images.unsplash.com/photo-1553556135-009e5858adce?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
        'https://images.unsplash.com/photo-1609592806003-c8b24c4e16db?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=800&fit=crop&q=80'
    ],

    // Montres connectées
    'montre connectée': [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&h=800&fit=crop&q=80'
    ],
    'smartwatch': [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=800&fit=crop&q=80'
    ],
    'montre': [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=800&fit=crop&q=80'
    ],

    // Lunettes
    'lunettes de soleil': [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&h=800&fit=crop&q=80'
    ],
    'lunettes': [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&h=800&fit=crop&q=80'
    ],

    // Housses et coques
    'housse téléphone': [
        'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1571490165200-7e34adba4590?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=800&h=800&fit=crop&q=80'
    ],
    'housse': [
        'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1571490165200-7e34adba4590?w=800&h=800&fit=crop&q=80'
    ],
    'coque': [
        'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop&q=80',
        'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=800&h=800&fit=crop&q=80'
    ]
};

export function getAlternativeImageUrl(productName: string, category: string, attemptIndex: number = 0): string {
    const productNameLower = productName.toLowerCase().trim();
    const categoryLower = category.toLowerCase();

    // Chercher une correspondance exacte d'abord
    if (PRODUCT_SPECIFIC_IMAGES[productNameLower]) {
        const images = PRODUCT_SPECIFIC_IMAGES[productNameLower];
        return images[attemptIndex % images.length] || images[0];
    }

    // Chercher une image spécifique pour le produit par mots-clés (tri par longueur décroissante)
    const keywords = Object.keys(PRODUCT_SPECIFIC_IMAGES).sort((a, b) => b.length - a.length);

    for (const productKey of keywords) {
        if (productNameLower.includes(productKey)) {
            const urls = PRODUCT_SPECIFIC_IMAGES[productKey];
            return urls[attemptIndex % urls.length] || urls[0];
        }
    }

    // Recherche par mots individuels si aucune correspondance exacte
    const productWords = productNameLower.split(/\s+/);
    for (const word of productWords) {
        if (word.length > 3) { // Ignorer les mots trop courts comme "de", "le", etc.
            for (const productKey of keywords) {
                if (productKey.includes(word) || word.includes(productKey)) {
                    const urls = PRODUCT_SPECIFIC_IMAGES[productKey];
                    return urls[attemptIndex % urls.length] || urls[0];
                }
            }
        }
    }

    // Sinon, utiliser les images par catégorie
    let categoryImages: string[] = ALTERNATIVE_IMAGE_SOURCES.general;

    if (categoryLower.includes('électronique') || categoryLower.includes('electronic')) {
        categoryImages = ALTERNATIVE_IMAGE_SOURCES.electronics;
    } else if (categoryLower.includes('mode') || categoryLower.includes('fashion')) {
        categoryImages = ALTERNATIVE_IMAGE_SOURCES.fashion;
    } else if (categoryLower.includes('maison') || categoryLower.includes('home')) {
        categoryImages = ALTERNATIVE_IMAGE_SOURCES.home;
    } else if (categoryLower.includes('bagagerie') || categoryLower.includes('bag')) {
        categoryImages = ALTERNATIVE_IMAGE_SOURCES.baggage;
    }

    return categoryImages[attemptIndex % categoryImages.length] || categoryImages[0];
}

// Fonction pour obtenir une image de secours robuste
export function getReliableFallbackImage(category?: string): string {
    // Utiliser des services d'images plus fiables
    const fallbacks = [
        'https://via.placeholder.com/800x800/e2e8f0/64748b?text=Produit',
        'https://dummyimage.com/800x800/e2e8f0/64748b&text=Image+Produit',
        'https://picsum.photos/800/800?blur=1',
    ];

    // Ajouter une image spécifique selon la catégorie
    if (category?.toLowerCase().includes('électronique')) {
        fallbacks.unshift('https://via.placeholder.com/800x800/dddeff/6666cc?text=Électronique');
    } else if (category?.toLowerCase().includes('mode')) {
        fallbacks.unshift('https://via.placeholder.com/800x800/ffeeee/cc6666?text=Mode');
    } else if (category?.toLowerCase().includes('maison')) {
        fallbacks.unshift('https://via.placeholder.com/800x800/eeffee/66bb66?text=Maison');
    }

    return fallbacks[0];
}
