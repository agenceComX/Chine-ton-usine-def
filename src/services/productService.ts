import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    getDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    onSnapshot,
    limit
} from 'firebase/firestore';
import { db } from '../lib/firebaseClient';
import { Product } from '../types';

export interface FirebaseProduct extends Omit<Product, 'id'> {
    id?: string;
    supplierId: string;
    supplierName: string;
    createdAt: any;
    updatedAt: any;
    isActive: boolean;
    isApproved: boolean;
    tags?: string[];
}

class ProductService {
    private collectionName = 'products';

    /**
     * Récupérer tous les produits d'un fournisseur
     */
    async getSupplierProducts(supplierId: string): Promise<FirebaseProduct[]> {
        try {
            // Requête simplifiée sans orderBy pour éviter les erreurs d'index
            const q = query(
                collection(db, this.collectionName),
                where('supplierId', '==', supplierId),
                limit(50) // Limiter pour éviter les requêtes trop lourdes
            );

            const querySnapshot = await getDocs(q);
            const products: FirebaseProduct[] = [];

            querySnapshot.forEach((doc) => {
                products.push({
                    id: doc.id,
                    ...doc.data()
                } as FirebaseProduct);
            });

            // Trier côté client pour éviter les problèmes d'index
            products.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date(0);
                const dateB = b.createdAt?.toDate?.() || new Date(0);
                return dateB.getTime() - dateA.getTime();
            });

            console.log(`✅ ${products.length} produits récupérés pour le fournisseur ${supplierId}`);
            return products;
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des produits:', error);
            // Retourner un tableau vide au lieu de lancer une erreur
            return [];
        }
    }

    /**
     * Ajouter un nouveau produit
     */
    async addProduct(productData: Partial<Product>, supplierId: string, supplierName: string): Promise<string> {
        try {
            const now = serverTimestamp();

            const firebaseProduct: Omit<FirebaseProduct, 'id'> = {
                ...productData as Product,
                supplierId,
                supplierName,
                createdAt: now,
                updatedAt: now,
                isActive: true,
                isApproved: false, // Les produits nécessitent une approbation admin
            };

            const docRef = await addDoc(collection(db, this.collectionName), firebaseProduct);
            console.log('✅ Produit ajouté dans Firebase avec ID:', docRef.id);

            return docRef.id;
        } catch (error) {
            console.error('❌ Erreur lors de l\'ajout du produit:', error);
            throw new Error('Impossible d\'ajouter le produit à la base de données');
        }
    }

    /**
     * Récupérer tous les produits approuvés (pour la page /products)
     */
    async getAllApprovedProducts(): Promise<FirebaseProduct[]> {
        try {
            // Requête simplifiée sans orderBy pour éviter les erreurs d'index
            const q = query(
                collection(db, this.collectionName),
                where('isActive', '==', true),
                where('isApproved', '==', true),
                limit(100) // Limiter pour éviter les requêtes trop lourdes
            );

            const querySnapshot = await getDocs(q);
            const products: FirebaseProduct[] = [];

            querySnapshot.forEach((doc) => {
                products.push({
                    id: doc.id,
                    ...doc.data()
                } as FirebaseProduct);
            });

            // Trier côté client
            products.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date(0);
                const dateB = b.createdAt?.toDate?.() || new Date(0);
                return dateB.getTime() - dateA.getTime();
            });

            console.log(`✅ ${products.length} produits approuvés récupérés`);
            return products;
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des produits approuvés:', error);
            // Retourner un tableau vide au lieu de lancer une erreur
            return [];
        }
    }

    /**
     * Récupérer tous les produits (pour l'administration)
     */
    async getAllProducts(): Promise<FirebaseProduct[]> {
        try {
            const q = query(
                collection(db, this.collectionName),
                limit(200)
            );

            const querySnapshot = await getDocs(q);
            const products: FirebaseProduct[] = [];

            querySnapshot.forEach((doc) => {
                products.push({
                    id: doc.id,
                    ...doc.data()
                } as FirebaseProduct);
            });

            console.log(`✅ ${products.length} produits totaux récupérés`);
            return products;
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des produits:', error);
            return [];
        }
    }

    /**
     * Mettre à jour un produit
     */
    async updateProduct(productId: string, updates: Partial<FirebaseProduct>): Promise<void> {
        try {
            const productRef = doc(db, this.collectionName, productId);
            await updateDoc(productRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });

            console.log('✅ Produit mis à jour:', productId);
        } catch (error) {
            console.error('❌ Erreur lors de la mise à jour du produit:', error);
            throw new Error('Impossible de mettre à jour le produit');
        }
    }

    /**
     * Supprimer un produit
     */
    async deleteProduct(productId: string): Promise<void> {
        try {
            const productRef = doc(db, this.collectionName, productId);
            await deleteDoc(productRef);

            console.log('✅ Produit supprimé:', productId);
        } catch (error) {
            console.error('❌ Erreur lors de la suppression du produit:', error);
            throw new Error('Impossible de supprimer le produit');
        }
    }

    /**
     * Approuver un produit (pour les admins)
     */
    async approveProduct(productId: string): Promise<void> {
        try {
            await this.updateProduct(productId, { isApproved: true });
            console.log('✅ Produit approuvé:', productId);
        } catch (error) {
            console.error('❌ Erreur lors de l\'approbation du produit:', error);
            throw error;
        }
    }

    /**
     * Rejeter un produit (pour les admins)
     */
    async rejectProduct(productId: string): Promise<void> {
        try {
            await this.updateProduct(productId, { isApproved: false, isActive: false });
            console.log('✅ Produit rejeté:', productId);
        } catch (error) {
            console.error('❌ Erreur lors du rejet du produit:', error);
            throw error;
        }
    }

    /**
     * Écouter les changements de produits en temps réel
     */
    onProductsChange(supplierId: string, callback: (products: FirebaseProduct[]) => void): () => void {
        const q = query(
            collection(db, this.collectionName),
            where('supplierId', '==', supplierId),
            orderBy('createdAt', 'desc')
        );

        return onSnapshot(q, (querySnapshot) => {
            const products: FirebaseProduct[] = [];
            querySnapshot.forEach((doc) => {
                products.push({
                    id: doc.id,
                    ...doc.data()
                } as FirebaseProduct);
            });
            callback(products);
        });
    }

    /**
     * Récupérer un produit par son ID
     */
    async getProductById(productId: string): Promise<FirebaseProduct | null> {
        try {
            const productRef = doc(db, this.collectionName, productId);
            const productSnap = await getDoc(productRef);

            if (productSnap.exists()) {
                return {
                    id: productSnap.id,
                    ...productSnap.data()
                } as FirebaseProduct;
            } else {
                return null;
            }
        } catch (error) {
            console.error('❌ Erreur lors de la récupération du produit:', error);
            throw new Error('Impossible de récupérer le produit');
        }
    }
}

export const productService = new ProductService();