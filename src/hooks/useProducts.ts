import { useState, useEffect } from 'react';
import { collection, getDocs, getDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';
import { productsService } from '../services/productsService';
import { productService, FirebaseProduct } from '../services/productService';
import { Product as MockProduct } from '../types';

// Interface pour les éléments de liste de produits
export interface ProductListItem {
  id: string;
  name: string;
  price: number;
  moq: number;
  category: string;
  image: string; // URL de l'image principale
  supplier: {
    id: string;
    name: string;
    email: string;
    location: string;
    rating: number;
    verified: boolean;
  };
  description: string;
  variants: string[]; // Noms simplifiés des variantes
  stock: number;
  tags: string[];
  discount?: {
    minQty: number;
    percentage: number;
  };
}

// Fonction pour convertir un Product mock en ProductListItem
const convertMockProductToListItem = (product: MockProduct): ProductListItem => {
  return {
    id: product.id,
    name: typeof product.name === 'object' ? product.name.fr : product.name,
    price: (() => {
      console.log('🔍 [MOCK PRICE DEBUG] Prix original:', product.price);
      console.log('🔍 [MOCK PRICE DEBUG] Type:', typeof product.price);

      if (typeof product.price === 'object') {
        // Convertir les prix CNY en EUR (1 CNY = 0.13 EUR)
        const convertedPrice = Math.round(product.price.cny * 0.13 * 100) / 100;
        console.log('💱 [MOCK CONVERSION] CNY vers EUR:', product.price.cny, '→', convertedPrice);
        return convertedPrice;
      } else {
        // Les prix numériques sont déjà en EUR
        console.log('💰 [MOCK PRICE] Prix déjà en EUR:', product.price);
        return product.price;
      }
    })(),
    moq: product.moq,
    category: product.category,
    image: product.images[0] || '',
    supplier: {
      id: product.supplier.id,
      name: product.supplier.name,
      email: product.supplier.email || 'contact@supplier.com',
      location: product.supplier.location,
      rating: 4.5,
      verified: true
    },
    description: typeof product.description === 'object' ? product.description.fr : product.description,
    variants: [],
    stock: 1000,
    tags: [],
    discount: product.discount ? {
      minQty: 100,
      percentage: product.discount
    } : undefined
  };
};

// Fonction pour convertir un produit Firebase en ProductListItem
const convertFirebaseProductToListItem = (firebaseProduct: FirebaseProduct): ProductListItem => {
  const extractValue = (value: any) => {
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value && value.fr) return value.fr;
    if (typeof value === 'object' && value && value.en) return value.en;
    if (typeof value === 'object' && value) return Object.values(value)[0];
    return value;
  };

  const name = extractValue(firebaseProduct.name) || 'Produit Firebase';
  const description = extractValue(firebaseProduct.description) || 'Description Firebase';

  return {
    id: firebaseProduct.id || '',
    name: name,
    price: (() => {
      if (firebaseProduct.price && typeof firebaseProduct.price === 'object' && firebaseProduct.price.cny) {
        // Convertir CNY en EUR (1 CNY = 0.13 EUR)
        return Math.round(firebaseProduct.price.cny * 0.13 * 100) / 100;
      }
      return typeof firebaseProduct.price === 'number' ? firebaseProduct.price : 100;
    })(),
    moq: firebaseProduct.moq || 1,
    category: firebaseProduct.category || 'Général',
    image: (firebaseProduct.images && firebaseProduct.images[0]) || 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format',
    supplier: {
      id: firebaseProduct.supplierId,
      name: firebaseProduct.supplierName,
      email: 'contact@supplier.com',
      location: 'Guangzhou, Chine',
      rating: 4.5,
      verified: firebaseProduct.isApproved
    },
    description: description,
    variants: [],
    stock: 1000,
    tags: firebaseProduct.tags || [],
    discount: undefined
  };
};

// Fonction pour convertir un produit Firestore en ProductListItem
const convertFirestoreProductToListItem = (firestoreProduct: any): ProductListItem => {
  // Fonction helper pour extraire les valeurs
  const extractValue = (value: any) => {
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value && value.fr) return value.fr;
    if (typeof value === 'object' && value && value.en) return value.en;
    if (typeof value === 'object' && value) return Object.values(value)[0];
    return value;
  };

  // Fonction helper pour extraire l'URL d'une image
  const extractImageUrl = (imageData: any): string => {
    // Si c'est déjà une string (URL directe)
    if (typeof imageData === 'string' && imageData.trim()) {
      // Vérifier si c'est une URL valide
      try {
        new URL(imageData);
        return imageData;
      } catch {
        // Si ce n'est pas une URL valide, retourner l'image par défaut
        return 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format';
      }
    }

    // Si c'est un objet avec une propriété url (format Firebase)
    if (typeof imageData === 'object' && imageData && imageData.url && typeof imageData.url === 'string') {
      try {
        new URL(imageData.url);
        return imageData.url;
      } catch {
        return 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format';
      }
    }

    // Fallback vers image par défaut
    return 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format';
  };

  const name = extractValue(firestoreProduct.name) || 'Produit sans nom';
  const description = extractValue(firestoreProduct.description) || 'Aucune description';

  // Extraction de l'image avec gestion des objets
  let imageUrl = 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format';

  if (firestoreProduct.images && Array.isArray(firestoreProduct.images) && firestoreProduct.images.length > 0) {
    imageUrl = extractImageUrl(firestoreProduct.images[0]);
  } else if (firestoreProduct.image) {
    imageUrl = extractImageUrl(firestoreProduct.image);
  }

  return {
    id: firestoreProduct.id,
    name: name,
    price: (() => {
      console.log('🔍 [PRICE DEBUG] Prix original:', firestoreProduct.price);
      console.log('🔍 [PRICE DEBUG] Type:', typeof firestoreProduct.price);
      console.log('🔍 [PRICE DEBUG] Has CNY?:', firestoreProduct.price?.cny);

      if (firestoreProduct.price?.cny) {
        const convertedPrice = Math.round(firestoreProduct.price.cny * 0.13 * 100) / 100;
        console.log('💱 [CONVERSION] CNY vers EUR:', firestoreProduct.price.cny, '→', convertedPrice);
        return convertedPrice;
      } else {
        const finalPrice = firestoreProduct.price || 100;
        console.log('💰 [PRICE] Prix déjà en EUR:', finalPrice);
        return finalPrice;
      }
    })(),
    moq: firestoreProduct.moq || 1,
    category: firestoreProduct.category || 'Général',
    image: imageUrl,
    supplier: {
      id: firestoreProduct.supplierId || 'supplier_001',
      name: firestoreProduct.supplier?.name || 'Fournisseur Premium',
      email: firestoreProduct.supplier?.email || 'contact@supplier.com',
      location: firestoreProduct.supplier?.location || 'Guangzhou, Chine',
      rating: firestoreProduct.supplier?.rating || 4.5,
      verified: firestoreProduct.supplier?.verified || true
    },
    description: description,
    variants: [],
    stock: firestoreProduct.stock || 1000,
    tags: firestoreProduct.tags || [],
    discount: firestoreProduct.discount &&
      typeof firestoreProduct.discount === 'object' &&
      firestoreProduct.discount.percentage &&
      typeof firestoreProduct.discount.percentage === 'number' ? {
      minQty: firestoreProduct.discount.minQty || 100,
      percentage: firestoreProduct.discount.percentage
    } : undefined
  };
};

// Hook pour récupérer tous les produits
export const useProducts = () => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('🔄 Chargement des produits depuis multiple sources...');

        // 1. Récupérer les produits approuvés depuis Firebase
        let firebaseProducts: ProductListItem[] = [];
        try {
          const approvedFirebaseProducts = await productService.getAllApprovedProducts();
          firebaseProducts = approvedFirebaseProducts.map(convertFirebaseProductToListItem);
          console.log('✅ Produits Firebase approuvés chargés:', firebaseProducts.length);
        } catch (firebaseError) {
          console.warn('⚠️ Erreur lors du chargement des produits Firebase:', firebaseError);
        }

        // 2. Récupérer les produits depuis le service global (incluant les produits locaux)
        let globalProducts: ProductListItem[] = [];
        try {
          const allGlobalProducts = await productsService.getAllProducts();
          globalProducts = allGlobalProducts.map(convertMockProductToListItem);
          console.log('✅ Produits globaux chargés:', globalProducts.length);
        } catch (globalError) {
          console.warn('⚠️ Erreur lors du chargement des produits globaux:', globalError);
        }

        // 3. Récupérer les produits depuis Firestore (collection traditionnelle)
        let firestoreProducts: ProductListItem[] = [];
        try {
          const productsCollection = collection(db, 'products');
          const querySnapshot = await getDocs(productsCollection);

          querySnapshot.forEach((doc) => {
            const productData = doc.data();
            const convertedProduct = convertFirestoreProductToListItem({
              id: doc.id,
              ...productData
            });
            firestoreProducts.push(convertedProduct);
          });
          console.log('✅ Produits Firestore chargés:', firestoreProducts.length);
        } catch (firestoreError) {
          console.warn('⚠️ Erreur lors du chargement des produits Firestore:', firestoreError);
        }

        // 4. Combiner tous les produits et supprimer les doublons
        const allProducts = [...firebaseProducts, ...globalProducts, ...firestoreProducts];

        // Supprimer les doublons par ID
        const uniqueProducts = allProducts.filter((product, index, self) =>
          self.findIndex(p => p.id === product.id) === index
        );

        console.log(`🎯 Total produits uniques: ${uniqueProducts.length} (${firebaseProducts.length} Firebase + ${globalProducts.length} Globaux + ${firestoreProducts.length} Firestore)`);

        setProducts(uniqueProducts);

      } catch (err) {
        console.error('❌ Erreur lors du chargement des produits:', err);
        setError(err instanceof Error ? err.message : 'Erreur de chargement');

        // En cas d'erreur totale, au moins essayer de charger les produits locaux
        try {
          const fallbackProducts = productsService.getLocalProducts();
          const convertedFallback = fallbackProducts.map(convertMockProductToListItem);
          setProducts(convertedFallback);
          console.log('🔄 Produits de secours chargés:', convertedFallback.length);
        } catch (fallbackError) {
          console.error('❌ Impossible de charger les produits de secours:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 Rechargement des produits depuis Firestore...');

      // Récupérer les produits depuis Firestore
      const querySnapshot = await getDocs(collection(db, 'products'));
      const firestoreProducts: any[] = [];

      querySnapshot.forEach((doc) => {
        firestoreProducts.push({
          id: doc.id,
          ...doc.data()
        });
      });

      console.log(`📦 ${firestoreProducts.length} produits rechargés depuis Firestore`);

      // Convertir les produits Firestore vers le format attendu
      const convertedProducts = firestoreProducts.map(convertFirestoreProductToListItem);
      setProducts(convertedProducts);

      console.log('✅ Produits rechargés et convertis:', convertedProducts.length);
    } catch (err) {
      console.error('❌ Erreur lors du rechargement des produits:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  return { products, loading, error, refetch };
};

// Hook pour récupérer un produit par ID
export const useProduct = (productId: string | undefined) => {
  const [product, setProduct] = useState<ProductListItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        // Récupérer le produit spécifique depuis Firestore
        const productDoc = await getDoc(doc(db, 'products', productId));

        if (!productDoc.exists()) {
          setProduct(null);
          setError('Produit non trouvé');
          return;
        }

        const firestoreProduct = { id: productDoc.id, ...productDoc.data() };
        const convertedProduct = convertFirestoreProductToListItem(firestoreProduct);
        setProduct(convertedProduct);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        console.error('Erreur lors du chargement du produit:', err);

        // Fallback vers les données mock si Firestore échoue
        try {
          const foundProduct = productsService.getProductById(productId);
          if (foundProduct) {
            // Convertir le produit mock au format ProductListItem
            const convertedMockProduct: ProductListItem = {
              id: foundProduct.id,
              name: typeof foundProduct.name === 'object' ? foundProduct.name.fr : foundProduct.name,
              price: typeof foundProduct.price === 'object' ? foundProduct.price.cny * 0.13 : foundProduct.price,
              moq: foundProduct.moq,
              category: foundProduct.category,
              image: foundProduct.images[0] || 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop',
              supplier: {
                id: foundProduct.supplier.id,
                name: foundProduct.supplier.name,
                email: foundProduct.supplier.email || 'contact@supplier.com',
                location: foundProduct.supplier.location,
                rating: 4.5,
                verified: true
              },
              description: typeof foundProduct.description === 'object' ? foundProduct.description.fr : foundProduct.description,
              variants: [],
              stock: 1000,
              tags: [],
              discount: foundProduct.discount ? {
                minQty: 100,
                percentage: foundProduct.discount
              } : undefined
            };
            setProduct(convertedMockProduct);
            setError(null);
          }
        } catch (mockErr) {
          console.error('Erreur fallback mock:', mockErr);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  return { product, loading, error };
};

// Hook pour filtrer les produits
export const useProductFilters = (products: ProductListItem[]) => {
  const [filters, setFilters] = useState({
    category: 'Toutes',
    priceRange: { min: 0, max: 1000 },
    moqRange: { min: 0, max: 1000 },
    searchTerm: ''
  });

  const filteredProducts = products.filter(product => {
    const matchesCategory = filters.category === 'Toutes' || product.category === filters.category;
    const matchesPrice = product.price >= filters.priceRange.min && product.price <= filters.priceRange.max;
    const matchesMoq = product.moq >= filters.moqRange.min && product.moq <= filters.moqRange.max;
    const matchesSearch = !filters.searchTerm ||
      product.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(filters.searchTerm.toLowerCase());

    return matchesCategory && matchesPrice && matchesMoq && matchesSearch;
  });

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => {
    setFilters({
      category: 'Toutes',
      priceRange: { min: 0, max: 1000 },
      moqRange: { min: 0, max: 1000 },
      searchTerm: ''
    });
  };

  return { filteredProducts, filters, updateFilters, clearFilters };
};
