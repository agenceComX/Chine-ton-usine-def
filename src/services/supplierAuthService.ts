import { auth } from '../lib/firebaseClient';
import { User } from 'firebase/auth';

/**
 * Service pour gérer l'authentification et les informations du fournisseur
 */
class SupplierAuthService {
    private static instance: SupplierAuthService;

    static getInstance(): SupplierAuthService {
        if (!SupplierAuthService.instance) {
            SupplierAuthService.instance = new SupplierAuthService();
        }
        return SupplierAuthService.instance;
    }

    /**
     * Obtenir les informations du fournisseur actuellement connecté
     */
    getCurrentSupplier(): { id: string; name: string; email: string } | null {
        const user = auth.currentUser;

        if (user) {
            return {
                id: user.uid,
                name: user.displayName || 'Fournisseur',
                email: user.email || ''
            };
        }

        // Si pas d'utilisateur connecté, utiliser des données de démonstration
        const demoSupplier = localStorage.getItem('demo_supplier');
        if (demoSupplier) {
            try {
                return JSON.parse(demoSupplier);
            } catch (error) {
                console.error('Erreur lors du parsing des données demo supplier:', error);
            }
        }

        // Valeurs par défaut pour la démonstration
        return {
            id: 'demo_supplier_001',
            name: 'Fournisseur Démo',
            email: 'demo@supplier.com'
        };
    }

    /**
     * Définir un fournisseur de démonstration
     */
    setDemoSupplier(supplier: { id: string; name: string; email: string }): void {
        localStorage.setItem('demo_supplier', JSON.stringify(supplier));
    }

    /**
     * Vérifier si un utilisateur est connecté
     */
    isAuthenticated(): boolean {
        return auth.currentUser !== null || localStorage.getItem('demo_supplier') !== null;
    }

    /**
     * Obtenir l'ID du fournisseur actuel
     */
    getCurrentSupplierId(): string {
        const supplier = this.getCurrentSupplier();
        return supplier?.id || 'demo_supplier_001';
    }

    /**
     * Obtenir le nom du fournisseur actuel
     */
    getCurrentSupplierName(): string {
        const supplier = this.getCurrentSupplier();
        return supplier?.name || 'Fournisseur Démo';
    }
}

export const supplierAuthService = SupplierAuthService.getInstance();
