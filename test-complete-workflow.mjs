#!/usr/bin/env node

/**
 * Test complet avec Firebase réel - Simulation du workflow exact de l'application
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';

// Configuration Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBwqe0rHZYMcqXB_zCxjZcJU5-6pWF5QZo",
    authDomain: "chinetonu-b0d80.firebaseapp.com",
    projectId: "chinetonu-b0d80",
    storageBucket: "chinetonu-b0d80.firebasestorage.app",
    messagingSenderId: "30258437377",
    appId: "1:30258437377:web:8e2b9b4ad5a3a8b7b51c3e"
};

// Simulation exacte du SupplierService
class ExactSupplierService {
    constructor() {
        this.app = initializeApp(firebaseConfig);
        this.db = getFirestore(this.app);
    }

    async createSupplier(supplierData) {
        try {
            console.log('🔥 [SupplierService] Création du fournisseur...');

            const supplierWithTimestamps = {
                ...supplierData,
                joinedDate: Timestamp.fromDate(supplierData.joinedDate),
                lastActivity: Timestamp.fromDate(supplierData.lastActivity)
            };

            const docRef = await addDoc(collection(this.db, 'suppliers'), supplierWithTimestamps);
            console.log('✅ [SupplierService] Fournisseur créé avec l\'ID:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('❌ [SupplierService] Erreur:', error);
            throw new Error(`Erreur lors de la création: ${error.message}`);
        }
    }

    async getAllSuppliers() {
        try {
            console.log('📋 [SupplierService] Chargement des fournisseurs...');
            const querySnapshot = await getDocs(collection(this.db, 'suppliers'));
            const suppliers = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                suppliers.push({
                    id: doc.id,
                    ...data,
                    joinedDate: data.joinedDate?.toDate() || new Date(),
                    lastActivity: data.lastActivity?.toDate() || new Date()
                });
            });

            console.log(`✅ [SupplierService] ${suppliers.length} fournisseurs chargés`);
            return suppliers;
        } catch (error) {
            console.error('❌ [SupplierService] Erreur lors du chargement:', error);
            throw new Error(`Erreur lors du chargement: ${error.message}`);
        }
    }
}

// Simulation exacte du Modal
class ModalSimulation {
    constructor() {
        this.formData = {
            name: '',
            email: '',
            phone: '',
            location: '',
            address: '',
            specialties: '',
            description: '',
            website: '',
            businessLicense: ''
        };
        this.errors = {};
        this.loading = false;
    }

    // Simulation de la saisie utilisateur
    fillForm() {
        console.log('✏️ [Modal] Remplissage du formulaire...');
        this.formData = {
            name: 'Real Test Electronics',
            email: 'real.test@electronics.com',
            phone: '+86 888 888 8888',
            location: 'Shenzhen, Chine',
            address: '789 Real Street, Shenzhen',
            specialties: 'Électronique, Tests réels, Intégration',
            description: 'Entreprise de test avec vraie intégration Firebase',
            website: 'https://realtest.com',
            businessLicense: 'RT789123'
        };
        console.log('✅ [Modal] Formulaire rempli');
    }

    validateForm() {
        console.log('🔍 [Modal] Validation du formulaire...');
        const newErrors = {};

        if (!this.formData.name.trim()) {
            newErrors.name = 'Le nom est requis';
        }

        if (!this.formData.email.trim()) {
            newErrors.email = 'L\'email est requis';
        } else if (!/\S+@\S+\.\S+/.test(this.formData.email)) {
            newErrors.email = 'Email invalide';
        }

        if (!this.formData.location.trim()) {
            newErrors.location = 'La localisation est requise';
        }

        if (!this.formData.specialties.trim()) {
            newErrors.specialties = 'Les spécialités sont requises';
        }

        this.errors = newErrors;
        const isValid = Object.keys(newErrors).length === 0;

        if (isValid) {
            console.log('✅ [Modal] Validation réussie');
        } else {
            console.log('❌ [Modal] Validation échouée:', newErrors);
        }

        return isValid;
    }

    async handleSubmit(onSubmit) {
        console.log('🚀 [Modal] Début de la soumission...');

        if (!this.validateForm()) {
            console.log('❌ [Modal] Validation échouée, arrêt de la soumission');
            return { success: false, reason: 'validation' };
        }

        try {
            this.loading = true;
            console.log('⏳ [Modal] Loading activé');

            const supplierData = {
                name: this.formData.name.trim(),
                email: this.formData.email.trim(),
                phone: this.formData.phone.trim() || undefined,
                location: this.formData.location.trim(),
                address: this.formData.address.trim() || undefined,
                specialties: this.formData.specialties.split(',').map(s => s.trim()).filter(s => s),
                description: this.formData.description.trim() || undefined,
                website: this.formData.website.trim() || undefined,
                businessLicense: this.formData.businessLicense.trim() || undefined,
                rating: 0,
                totalProducts: 0,
                totalOrders: 0,
                status: 'pending',
                joinedDate: new Date(),
                lastActivity: new Date()
            };

            console.log('📋 [Modal] Données préparées:', supplierData);

            await onSubmit(supplierData);

            console.log('✅ [Modal] Soumission réussie, réinitialisation du formulaire');

            // Reset form
            this.formData = {
                name: '',
                email: '',
                phone: '',
                location: '',
                address: '',
                specialties: '',
                description: '',
                website: '',
                businessLicense: ''
            };
            this.errors = {};

            return { success: true };

        } catch (error) {
            console.error('❌ [Modal] Erreur lors de la soumission:', error);
            this.errors = { general: error.message };
            return { success: false, reason: 'submission', error: error.message };
        } finally {
            this.loading = false;
            console.log('⏳ [Modal] Loading désactivé');
        }
    }
}

// Simulation exacte de la SuppliersPage
class PageSimulation {
    constructor() {
        this.suppliers = [];
        this.loading = false;
        this.error = '';
        this.showCreateModal = false;
        this.supplierService = new ExactSupplierService();
    }

    async loadSuppliers() {
        console.log('📂 [Page] Chargement des fournisseurs...');
        this.loading = true;
        this.error = '';

        try {
            this.suppliers = await this.supplierService.getAllSuppliers();
            console.log(`✅ [Page] ${this.suppliers.length} fournisseurs chargés`);
        } catch (err) {
            console.error('❌ [Page] Erreur de chargement:', err);
            this.error = err.message;
        } finally {
            this.loading = false;
        }
    }

    async handleCreateSupplier(supplierData) {
        try {
            console.log('🏭 [Page] Début de la création du fournisseur...');
            this.loading = true;
            this.error = '';

            const supplierId = await this.supplierService.createSupplier(supplierData);
            console.log('✅ [Page] Fournisseur créé avec l\'ID:', supplierId);

            await this.loadSuppliers(); // Recharger la liste
            console.log('✅ [Page] Liste rechargée');

            this.showCreateModal = false;
            console.log('✅ [Page] Modal fermé');

            return supplierId;

        } catch (err) {
            console.error('❌ [Page] Erreur de création:', err);
            this.error = err.message;
            // Le modal reste ouvert en cas d'erreur
            throw err;
        } finally {
            this.loading = false;
        }
    }

    openCreateModal() {
        console.log('📂 [Page] Ouverture du modal de création');
        this.showCreateModal = true;
    }

    closeCreateModal() {
        console.log('🚪 [Page] Fermeture du modal');
        this.showCreateModal = false;
    }
}

// Test complet du workflow
async function testCompleteWorkflow() {
    console.log('🎬 === TEST COMPLET DU WORKFLOW RÉEL === 🎬\n');

    try {
        // 1. Initialisation
        console.log('1️⃣ === INITIALISATION === 1️⃣');
        const page = new PageSimulation();
        const modal = new ModalSimulation();

        // 2. Chargement initial
        console.log('\n2️⃣ === CHARGEMENT INITIAL === 2️⃣');
        await page.loadSuppliers();
        const initialCount = page.suppliers.length;
        console.log(`📊 Nombre initial de fournisseurs: ${initialCount}`);

        // 3. Ouverture du modal
        console.log('\n3️⃣ === OUVERTURE DU MODAL === 3️⃣');
        page.openCreateModal();

        // 4. Saisie des données
        console.log('\n4️⃣ === SAISIE DES DONNÉES === 4️⃣');
        modal.fillForm();

        // 5. Soumission du formulaire
        console.log('\n5️⃣ === SOUMISSION DU FORMULAIRE === 5️⃣');
        const submitResult = await modal.handleSubmit(async (supplierData) => {
            return await page.handleCreateSupplier(supplierData);
        });

        // 6. Vérification finale
        console.log('\n6️⃣ === VÉRIFICATION FINALE === 6️⃣');
        const finalCount = page.suppliers.length;
        console.log(`📊 Nombre final de fournisseurs: ${finalCount}`);
        console.log(`📈 Nouveaux fournisseurs créés: ${finalCount - initialCount}`);
        console.log(`🚪 Modal ouvert: ${page.showCreateModal}`);
        console.log(`📝 Formulaire réinitialisé: ${modal.formData.name === ''}`);

        // 7. Résultats
        console.log('\n🏆 === RÉSULTATS === 🏆');
        if (submitResult.success && !page.showCreateModal && modal.formData.name === '') {
            console.log('✅ TOUS LES TESTS RÉUSSIS !');
            console.log('🎉 Le workflow fonctionne parfaitement !');
            return true;
        } else {
            console.log('❌ TESTS ÉCHOUÉS');
            console.log('Détails:', {
                soumissionRéussie: submitResult.success,
                modalFermé: !page.showCreateModal,
                formulaireRéinitialisé: modal.formData.name === '',
                erreur: submitResult.error
            });
            return false;
        }

    } catch (error) {
        console.error('💥 ERREUR CRITIQUE:', error);
        return false;
    }
}

// Exécution du test
testCompleteWorkflow().then(success => {
    if (success) {
        console.log('\n🎯 Conclusion: Le problème de modal qui se remet à zéro devrait être résolu !');
    } else {
        console.log('\n⚠️ Conclusion: Il reste des problèmes à résoudre.');
    }
    process.exit(success ? 0 : 1);
});
