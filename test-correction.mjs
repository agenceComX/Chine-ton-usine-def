#!/usr/bin/env node

/**
 * Test rapide de la création de fournisseur après correction
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

// Configuration corrigée (même que dans firebaseClient.ts maintenant)
const firebaseConfig = {
    apiKey: "AIzaSyBwqe0rHZYMcqXB_zCxjZcJU5-6pWF5QZo",
    authDomain: "chinetonu-b0d80.firebaseapp.com",
    projectId: "chinetonu-b0d80",
    storageBucket: "chinetonu-b0d80.firebasestorage.app",
    messagingSenderId: "30258437377",
    appId: "1:30258437377:web:8e2b9b4ad5a3a8b7b51c3e"
};

async function testSupplierCreation() {
    try {
        console.log('🔧 === TEST APRÈS CORRECTION === 🔧\n');

        console.log('1. 🔗 Initialisation Firebase...');
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        console.log('✅ Firebase initialisé');

        console.log('\n2. 📝 Préparation des données...');
        const supplierData = {
            name: 'Test Correction Co.',
            email: 'test.correction@example.com',
            location: 'Shanghai, Chine',
            specialties: ['Correction', 'Test'],
            rating: 0,
            totalProducts: 0,
            totalOrders: 0,
            status: 'pending',
            joinedDate: Timestamp.fromDate(new Date()),
            lastActivity: Timestamp.fromDate(new Date())
        };
        console.log('✅ Données préparées');

        console.log('\n3. 🚀 Création du fournisseur...');
        const docRef = await addDoc(collection(db, 'suppliers'), supplierData);
        console.log(`✅ Fournisseur créé avec l'ID: ${docRef.id}`);

        console.log('\n🎉 === TEST RÉUSSI === 🎉');
        console.log('✅ La configuration Firebase est maintenant cohérente');
        console.log('✅ La création de fournisseur fonctionne');
        console.log('✅ Votre application devrait maintenant fonctionner');

        console.log('\n📋 === PROCHAINES ÉTAPES === 📋');
        console.log('1. Redémarrer votre application');
        console.log('2. Tester la création de fournisseur dans l\'interface');
        console.log('3. Vérifier que le modal ne se remet plus à zéro');

        return true;

    } catch (error) {
        console.error('❌ Erreur lors du test:', error.message);
        console.log('\n🔧 === DÉPANNAGE === 🔧');
        console.log('1. Vérifiez votre connexion internet');
        console.log('2. Vérifiez les règles de sécurité Firestore');
        console.log('3. Assurez-vous que le projet Firebase est actif');

        return false;
    }
}

testSupplierCreation();
