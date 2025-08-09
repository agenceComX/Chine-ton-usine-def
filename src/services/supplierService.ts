import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
    DocumentData,
    QuerySnapshot
} from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { db } from '../lib/firebaseClient';

export interface Supplier {
    id: string;
    name: string;
    email: string;
    phone?: string;
    location: string;
    address?: string;
    specialties: string[];
    rating: number;
    totalProducts: number;
    totalOrders: number;
    status: 'active' | 'pending' | 'suspended';
    joinedDate: Date;
    lastActivity: Date;
    image?: string;
    description?: string;
    certifications?: string[];
    languages?: string[];
    businessLicense?: string;
    website?: string;
}

const SUPPLIERS_COLLECTION = 'suppliers';

export class SupplierService {

    /**
     * Assurer l'authentification (mode développement)
     */
    private static async ensureAuth(): Promise<void> {
        try {
            const auth = getAuth();
            if (!auth.currentUser) {
                console.log('🔐 Tentative de connexion anonyme...');
                await signInAnonymously(auth);
                console.log('✅ Connexion anonyme établie');
            }
        } catch (error) {
            console.log('ℹ️ Authentification anonyme non disponible, continuons sans auth');
        }
    }

    /**
     * Créer un nouveau fournisseur
     */
    static async createSupplier(supplierData: Omit<Supplier, 'id'>): Promise<string> {
        try {
            // Tentative d'authentification
            await this.ensureAuth();

            console.log('🏭 Création d\'un nouveau fournisseur:', supplierData.name);

            const docData = {
                ...supplierData,
                joinedDate: Timestamp.fromDate(supplierData.joinedDate),
                lastActivity: Timestamp.fromDate(supplierData.lastActivity),
                rating: supplierData.rating || 0,
                totalProducts: supplierData.totalProducts || 0,
                totalOrders: supplierData.totalOrders || 0,
                status: supplierData.status || 'pending'
            };

            const docRef = await addDoc(collection(db, SUPPLIERS_COLLECTION), docData);
            console.log('✅ Fournisseur créé avec l\'ID:', docRef.id);

            return docRef.id;
        } catch (error) {
            console.error('❌ Erreur lors de la création du fournisseur:', error);
            throw new Error('Impossible de créer le fournisseur');
        }
    }

    /**
     * Récupérer tous les fournisseurs
     */
    static async getAllSuppliers(): Promise<Supplier[]> {
        try {
            // Tentative d'authentification
            await this.ensureAuth();

            console.log('📋 Récupération de tous les fournisseurs...');

            const querySnapshot = await getDocs(
                query(
                    collection(db, SUPPLIERS_COLLECTION),
                    orderBy('joinedDate', 'desc')
                )
            );

            const suppliers = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    joinedDate: data.joinedDate?.toDate() || new Date(),
                    lastActivity: data.lastActivity?.toDate() || new Date(),
                } as Supplier;
            });

            console.log(`✅ ${suppliers.length} fournisseur(s) récupéré(s)`);
            return suppliers;
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des fournisseurs:', error);
            throw new Error('Impossible de récupérer les fournisseurs');
        }
    }

    /**
     * Récupérer un fournisseur par ID
     */
    static async getSupplierById(id: string): Promise<Supplier | null> {
        try {
            console.log('🔍 Récupération du fournisseur:', id);

            const docRef = doc(db, SUPPLIERS_COLLECTION, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const supplier = {
                    id: docSnap.id,
                    ...data,
                    joinedDate: data.joinedDate?.toDate() || new Date(),
                    lastActivity: data.lastActivity?.toDate() || new Date(),
                } as Supplier;

                console.log('✅ Fournisseur trouvé:', supplier.name);
                return supplier;
            } else {
                console.log('❌ Fournisseur non trouvé');
                return null;
            }
        } catch (error) {
            console.error('❌ Erreur lors de la récupération du fournisseur:', error);
            throw new Error('Impossible de récupérer le fournisseur');
        }
    }

    /**
     * Mettre à jour un fournisseur
     */
    static async updateSupplier(id: string, updates: Partial<Omit<Supplier, 'id'>>): Promise<void> {
        try {
            console.log('✏️ Mise à jour du fournisseur:', id);

            const docRef = doc(db, SUPPLIERS_COLLECTION, id);

            // Convertir les dates si nécessaire
            const updateData: any = { ...updates };
            if (updates.joinedDate) {
                updateData.joinedDate = Timestamp.fromDate(updates.joinedDate);
            }
            if (updates.lastActivity) {
                updateData.lastActivity = Timestamp.fromDate(updates.lastActivity);
            }

            await updateDoc(docRef, updateData);
            console.log('✅ Fournisseur mis à jour avec succès');
        } catch (error) {
            console.error('❌ Erreur lors de la mise à jour du fournisseur:', error);
            throw new Error('Impossible de mettre à jour le fournisseur');
        }
    }

    /**
     * Supprimer un fournisseur
     */
    static async deleteSupplier(id: string): Promise<void> {
        try {
            console.log('🗑️ Suppression du fournisseur:', id);

            const docRef = doc(db, SUPPLIERS_COLLECTION, id);
            await deleteDoc(docRef);

            console.log('✅ Fournisseur supprimé avec succès');
        } catch (error) {
            console.error('❌ Erreur lors de la suppression du fournisseur:', error);
            throw new Error('Impossible de supprimer le fournisseur');
        }
    }

    /**
     * Rechercher des fournisseurs par nom ou localisation
     */
    static async searchSuppliers(searchTerm: string): Promise<Supplier[]> {
        try {
            console.log('🔍 Recherche de fournisseurs:', searchTerm);

            // Récupérer tous les fournisseurs et filtrer côté client
            // (Firestore ne supporte pas la recherche de texte complète nativement)
            const allSuppliers = await this.getAllSuppliers();

            const filteredSuppliers = allSuppliers.filter(supplier =>
                supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                supplier.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                supplier.specialties.some(specialty =>
                    specialty.toLowerCase().includes(searchTerm.toLowerCase())
                )
            );

            console.log(`✅ ${filteredSuppliers.length} fournisseur(s) trouvé(s)`);
            return filteredSuppliers;
        } catch (error) {
            console.error('❌ Erreur lors de la recherche:', error);
            throw new Error('Impossible d\'effectuer la recherche');
        }
    }

    /**
     * Récupérer les fournisseurs par statut
     */
    static async getSuppliersByStatus(status: 'active' | 'pending' | 'suspended'): Promise<Supplier[]> {
        try {
            console.log('📊 Récupération des fournisseurs par statut:', status);

            const querySnapshot = await getDocs(
                query(
                    collection(db, SUPPLIERS_COLLECTION),
                    where('status', '==', status),
                    orderBy('joinedDate', 'desc')
                )
            );

            const suppliers = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    joinedDate: data.joinedDate?.toDate() || new Date(),
                    lastActivity: data.lastActivity?.toDate() || new Date(),
                } as Supplier;
            });

            console.log(`✅ ${suppliers.length} fournisseur(s) avec le statut ${status}`);
            return suppliers;
        } catch (error) {
            console.error('❌ Erreur lors de la récupération par statut:', error);
            throw new Error('Impossible de récupérer les fournisseurs par statut');
        }
    }

    /**
     * Mettre à jour la dernière activité d'un fournisseur
     */
    static async updateLastActivity(id: string): Promise<void> {
        try {
            const docRef = doc(db, SUPPLIERS_COLLECTION, id);
            await updateDoc(docRef, {
                lastActivity: Timestamp.fromDate(new Date())
            });
        } catch (error) {
            console.error('❌ Erreur lors de la mise à jour de l\'activité:', error);
        }
    }

    /**
     * Mettre à jour les statistiques d'un fournisseur
     */
    static async updateSupplierStats(id: string, stats: { totalProducts?: number, totalOrders?: number, rating?: number }): Promise<void> {
        try {
            console.log('📊 Mise à jour des statistiques du fournisseur:', id);

            const docRef = doc(db, SUPPLIERS_COLLECTION, id);
            await updateDoc(docRef, stats);

            console.log('✅ Statistiques mises à jour');
        } catch (error) {
            console.error('❌ Erreur lors de la mise à jour des statistiques:', error);
            throw new Error('Impossible de mettre à jour les statistiques');
        }
    }
}

export default SupplierService;
