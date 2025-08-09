import { useState, useEffect } from 'react';
import { collection, getDocs, onSnapshot, query, limit } from 'firebase/firestore';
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

    const processFirebaseData = (data: any): FirebaseProduct => {
        // Nettoyer et valider les données Firebase pour éviter les objets React invalides
        return {
            id: String(data.id || ''),
            nom: String(data.name || data.nom || ''),
            prix: Number(data.price || data.prix || 0),
            image: String(data.images?.[0] || data.image || ''),
            categorie: String(data.category || data.categorie || ''),
            description: String(data.description || ''),
            disponible: Boolean(data.disponible !== false),
            dateAjout: data.dateAjout?.toDate?.() || new Date(),
            fournisseurId: String(data.supplier?.id || data.fournisseurId || ''),
            tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
            rating: Number(data.rating || 4.0),
            reviewCount: Number(data.reviewCount || 0)
        };
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError(null);

            // Connexion Firestore de base
            const testSnapshot = await getDocs(query(collection(db, 'products'), limit(1)));
            console.log('🔍 Connexion Firestore OK, produits disponibles:', testSnapshot.size > 0);

            // Requête simple pour éviter les index composés - récupérer tous les produits
            const q = query(collection(db, 'products'));
            const querySnapshot = await getDocs(q);
            console.log(`📦 ${querySnapshot.size} produits récupérés de Firestore`);

            let fetchedProducts: FirebaseProduct[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                // Utiliser la fonction de nettoyage pour éviter les objets React invalides
                const cleanProduct = processFirebaseData({
                    id: doc.id,
                    ...data
                });
                fetchedProducts.push(cleanProduct);
            });

            // Filtrage côté client pour éviter les index composés Firestore
            if (category) {
                fetchedProducts = fetchedProducts.filter(product =>
                    product.categorie?.toLowerCase() === category.toLowerCase()
                );
                console.log(`🔍 Filtrage par catégorie "${category}": ${fetchedProducts.length} produits`);
            }

            // Tri côté client
            fetchedProducts.sort((a, b) => {
                const field = orderByField as keyof FirebaseProduct;
                const aValue = a[field];
                const bValue = b[field];

                if (aValue instanceof Date && bValue instanceof Date) {
                    return orderDirection === 'desc'
                        ? bValue.getTime() - aValue.getTime()
                        : aValue.getTime() - bValue.getTime();
                }

                if (typeof aValue === 'number' && typeof bValue === 'number') {
                    return orderDirection === 'desc' ? bValue - aValue : aValue - bValue;
                }

                if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return orderDirection === 'desc'
                        ? bValue.localeCompare(aValue)
                        : aValue.localeCompare(bValue);
                }

                return 0;
            });

            // Limitation côté client
            if (maxProducts > 0 && fetchedProducts.length > maxProducts) {
                fetchedProducts = fetchedProducts.slice(0, maxProducts);
                console.log(`✂️ Limitation à ${maxProducts} produits`);
            }

            // SEULS LES PRODUITS FIREBASE SONT UTILISÉS
            setProducts(fetchedProducts);
            setError(null);
            console.log('✅ Produits Firebase chargés avec succès:', fetchedProducts.length, 'produits');

            if (fetchedProducts.length === 0) {
                console.log('⚠️ Aucun produit trouvé dans Firebase');
            }
        } catch (err) {
            console.error('❌ Erreur lors de la récupération des produits Firebase:', err);

            const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue';
            setError(`Impossible de récupérer les produits depuis Firebase: ${errorMessage}`);

            // PLUS DE FALLBACK - SEULE FIREBASE EST UTILISÉE
            setProducts([]);
            console.log('❌ Aucun produit affiché - connexion Firebase requise');
        } finally {
            setLoading(false);
        }
    };

    const refresh = async () => {
        await fetchProducts();
    };

    useEffect(() => {
        if (realtime) {
            // Utiliser onSnapshot pour les mises à jour en temps réel - requête simple
            const q = query(collection(db, 'products'));

            const unsubscribe = onSnapshot(
                q,
                (querySnapshot) => {
                    console.log(`🔄 Mise à jour temps réel: ${querySnapshot.size} produits`);
                    let fetchedProducts: FirebaseProduct[] = [];

                    querySnapshot.forEach((doc) => {
                        const data = doc.data();
                        // Utiliser la fonction de nettoyage pour éviter les objets React invalides
                        const cleanProduct = processFirebaseData({
                            id: doc.id,
                            ...data
                        });
                        fetchedProducts.push(cleanProduct);
                    });

                    // Filtrage côté client pour le temps réel
                    if (category) {
                        fetchedProducts = fetchedProducts.filter(product =>
                            product.categorie?.toLowerCase() === category.toLowerCase()
                        );
                        console.log(`🔍 Filtrage temps réel par catégorie "${category}": ${fetchedProducts.length} produits`);
                    }

                    // Tri côté client pour le temps réel
                    fetchedProducts.sort((a, b) => {
                        const field = orderByField as keyof FirebaseProduct;
                        const aValue = a[field];
                        const bValue = b[field];

                        if (aValue instanceof Date && bValue instanceof Date) {
                            return orderDirection === 'desc'
                                ? bValue.getTime() - aValue.getTime()
                                : aValue.getTime() - bValue.getTime();
                        }

                        if (typeof aValue === 'number' && typeof bValue === 'number') {
                            return orderDirection === 'desc' ? bValue - aValue : aValue - bValue;
                        }

                        if (typeof aValue === 'string' && typeof bValue === 'string') {
                            return orderDirection === 'desc'
                                ? bValue.localeCompare(aValue)
                                : aValue.localeCompare(bValue);
                        }

                        return 0;
                    });

                    // Limitation côté client pour le temps réel
                    if (maxProducts > 0 && fetchedProducts.length > maxProducts) {
                        fetchedProducts = fetchedProducts.slice(0, maxProducts);
                        console.log(`✂️ Limitation temps réel à ${maxProducts} produits`);
                    }

                    setProducts(fetchedProducts);
                    setLoading(false);
                    setError(null);
                    console.log('✅ Produits temps réel mis à jour:', fetchedProducts.length, 'produits');

                    if (fetchedProducts.length === 0) {
                        console.log('⚠️ Aucun produit trouvé dans Firebase (temps réel)');
                    }
                },
                (err) => {
                    console.error('❌ Erreur lors de l\'écoute en temps réel:', err);
                    const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue';
                    setError(`Impossible de récupérer les produits en temps réel: ${errorMessage}`);
                    setLoading(false);

                    // PLUS DE FALLBACK - SEULE FIREBASE EST UTILISÉE
                    setProducts([]);
                    console.log('❌ Mode temps réel impossible - connexion Firebase requise');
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
