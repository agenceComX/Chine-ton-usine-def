import { useState, useEffect } from 'react';
import { collection, getDocs, onSnapshot, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';

export interface FirebaseProduct {
    id: string;
    nom: string;
    prix: number;
    image: string;
    categorie?: string;
    description?: string;
    disponible?: boolean;
    dateAjout?: Date;
    fournisseurId?: string;
    tags?: string[];
    rating?: number;
    reviewCount?: number;
}

interface UseFirebaseProductsOptions {
    maxProducts?: number;
    category?: string;
    realtime?: boolean;
    orderByField?: string;
    orderDirection?: 'asc' | 'desc';
}

interface UseFirebaseProductsReturn {
    products: FirebaseProduct[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
}

// Données de fallback quand Firebase n'est pas accessible
const fallbackProducts: FirebaseProduct[] = [
    {
        id: '1',
        nom: 'iPhone 15 Pro Max 256GB',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Le smartphone le plus avancé d\'Apple avec puce A17 Pro',
        disponible: true,
        dateAjout: new Date(),
        tags: ['smartphone', 'apple', '5g'],
        rating: 4.8,
        reviewCount: 2847
    },
    {
        id: '2',
        nom: 'MacBook Pro 14" M3',
        prix: 2299,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format',
        categorie: 'informatique',
        description: 'Ordinateur portable professionnel avec puce M3 Pro',
        disponible: true,
        dateAjout: new Date(),
        tags: ['macbook', 'apple', 'm3'],
        rating: 4.9,
        reviewCount: 1523
    },
    {
        id: '3',
        nom: 'Sony WH-1000XM5',
        prix: 399,
        image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format',
        categorie: 'audio',
        description: 'Casque sans fil à réduction de bruit active',
        disponible: true,
        dateAjout: new Date(),
        tags: ['casque', 'sony', 'bluetooth'],
        rating: 4.7,
        reviewCount: 3241
    },
    {
        id: '4',
        nom: 'PlayStation 5 Digital',
        prix: 399,
        image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format',
        categorie: 'gaming',
        description: 'Console de jeu nouvelle génération',
        disponible: true,
        dateAjout: new Date(),
        tags: ['console', 'playstation', 'gaming'],
        rating: 4.6,
        reviewCount: 5678
    },
    {
        id: '5',
        nom: 'Canon EOS R6 Mark II',
        prix: 2499,
        image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format',
        categorie: 'photo',
        description: 'Appareil photo hybride full-frame 24.2MP',
        disponible: true,
        dateAjout: new Date(),
        tags: ['appareil photo', 'canon', 'hybride'],
        rating: 4.8,
        reviewCount: 892
    },
    {
        id: '6',
        nom: 'Samsung Galaxy Tab S9',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Tablette premium 14.6 pouces',
        disponible: true,
        dateAjout: new Date(),
        tags: ['tablette', 'samsung', 'android'],
        rating: 4.5,
        reviewCount: 1234
    },
    {
        id: '7',
        nom: 'MSI GeForce RTX 4080',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=400&h=300&fit=crop&auto=format',
        categorie: 'informatique',
        description: 'Carte graphique high-end pour gaming 4K',
        disponible: true,
        dateAjout: new Date(),
        tags: ['carte graphique', 'nvidia', 'rtx'],
        rating: 4.8,
        reviewCount: 234
    },
    {
        id: '8',
        nom: 'AirPods Pro 3e génération',
        prix: 279,
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop&auto=format',
        categorie: 'audio',
        description: 'Écouteurs sans fil avec réduction de bruit',
        disponible: true,
        dateAjout: new Date(),
        tags: ['airpods', 'apple', 'bluetooth'],
        rating: 4.4,
        reviewCount: 7890
    },
    {
        id: '9',
        nom: 'Nintendo Switch OLED',
        prix: 349,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        categorie: 'gaming',
        description: 'Console portable et de salon avec écran OLED',
        disponible: true,
        dateAjout: new Date(),
        tags: ['nintendo', 'switch', 'console'],
        rating: 4.6,
        reviewCount: 3456
    },
    {
        id: '10',
        nom: 'Google Pixel 8 Pro',
        prix: 999,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Smartphone Android avec IA avancée',
        disponible: true,
        dateAjout: new Date(),
        tags: ['smartphone', 'google', 'android'],
        rating: 4.5,
        reviewCount: 1890
    },
    {
        id: '11',
        nom: 'Tesla Model Y Performance',
        prix: 67990,
        image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format',
        categorie: 'featured',
        description: 'SUV électrique haute performance',
        disponible: true,
        dateAjout: new Date(),
        tags: ['tesla', 'electrique', 'suv'],
        rating: 4.7,
        reviewCount: 456
    },
    {
        id: '12',
        nom: 'DJI Air 3 Drone',
        prix: 1049,
        image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&auto=format',
        categorie: 'photo',
        description: 'Drone avec double caméra 4K HDR',
        disponible: true,
        dateAjout: new Date(),
        tags: ['drone', 'dji', '4k'],
        rating: 4.7,
        reviewCount: 567
    }
];

export const useFirebaseProducts = (
    options: UseFirebaseProductsOptions = {}
): UseFirebaseProductsReturn => {
    const {
        maxProducts = 20,
        category,
        realtime = false,
        orderByField = 'dateAjout',
        orderDirection = 'desc'
    } = options;

    const [products, setProducts] = useState<FirebaseProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError(null);

            // Construire la requête
            let q = query(collection(db, 'produits'));

            // Ajouter le filtre par catégorie si spécifié
            if (category) {
                q = query(q, where('categorie', '==', category));
            }

            // Ajouter l'ordre
            q = query(q, orderBy(orderByField, orderDirection));

            // Limiter le nombre de résultats
            if (maxProducts > 0) {
                q = query(q, limit(maxProducts));
            }

            const querySnapshot = await getDocs(q);
            const fetchedProducts: FirebaseProduct[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                fetchedProducts.push({
                    id: doc.id,
                    nom: data.nom || '',
                    prix: data.prix || 0,
                    image: data.image || '',
                    categorie: data.categorie || '',
                    description: data.description || '',
                    disponible: data.disponible !== false,
                    dateAjout: data.dateAjout?.toDate() || new Date(),
                    fournisseurId: data.fournisseurId || '',
                    tags: data.tags || [],
                    rating: data.rating || 4.0,
                    reviewCount: data.reviewCount || 0
                });
            });

            setProducts(fetchedProducts);
        } catch (err) {
            console.error('Erreur lors de la récupération des produits Firebase:', err);
            setError('Utilisation des données de démonstration - Firebase non accessible');

            // Fallback vers des données de démonstration
            let demoData = [...fallbackProducts];

            // Filtrer par catégorie si nécessaire
            if (category) {
                demoData = demoData.filter(product => product.categorie === category);
            }

            // Limiter le nombre de produits
            if (maxProducts > 0 && demoData.length > maxProducts) {
                demoData = demoData.slice(0, maxProducts);
            }

            setProducts(demoData);
        } finally {
            setLoading(false);
        }
    };

    const refresh = async () => {
        await fetchProducts();
    };

    useEffect(() => {
        if (realtime) {
            // Utiliser onSnapshot pour les mises à jour en temps réel
            let q = query(collection(db, 'produits'));

            if (category) {
                q = query(q, where('categorie', '==', category));
            }

            q = query(q, orderBy(orderByField, orderDirection));

            if (maxProducts > 0) {
                q = query(q, limit(maxProducts));
            }

            const unsubscribe = onSnapshot(
                q,
                (querySnapshot) => {
                    const fetchedProducts: FirebaseProduct[] = [];

                    querySnapshot.forEach((doc) => {
                        const data = doc.data();
                        fetchedProducts.push({
                            id: doc.id,
                            nom: data.nom || '',
                            prix: data.prix || 0,
                            image: data.image || '',
                            categorie: data.categorie || '',
                            description: data.description || '',
                            disponible: data.disponible !== false,
                            dateAjout: data.dateAjout?.toDate() || new Date(),
                            fournisseurId: data.fournisseurId || '',
                            tags: data.tags || [],
                            rating: data.rating || 4.0,
                            reviewCount: data.reviewCount || 0
                        });
                    });

                    setProducts(fetchedProducts);
                    setLoading(false);
                    setError(null);
                },
                (err) => {
                    console.error('Erreur lors de l\'écoute en temps réel:', err);
                    setError('Utilisation des données de démonstration - Firebase non accessible');
                    setLoading(false);

                    // Fallback vers des données de démonstration
                    let demoData = [...fallbackProducts];

                    // Filtrer par catégorie si nécessaire
                    if (category) {
                        demoData = demoData.filter(product => product.categorie === category);
                    }

                    // Limiter le nombre de produits
                    if (maxProducts > 0 && demoData.length > maxProducts) {
                        demoData = demoData.slice(0, maxProducts);
                    }

                    setProducts(demoData);
                }
            );

            return () => unsubscribe();
        } else {
            // Fetch initial
            fetchProducts();
        }
    }, [maxProducts, category, realtime, orderByField, orderDirection]);

    return { products, loading, error, refresh };
};

export default useFirebaseProducts;
