#!/usr/bin/env node

/**
 * Diagnostic complet du problème de création de fournisseur
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';

// Configuration utilisée par l'application
const appConfig = {
    apiKey: "AIzaSyAPg7G0QumifGQmMJGTlToNUrw0epPL4X8",
    authDomain: "chine-ton-usine-2c999.firebaseapp.com",
    projectId: "chine-ton-usine-2c999",
    storageBucket: "chine-ton-usine-2c999.firebasestorage.app",
    messagingSenderId: "528021984213",
    appId: "1:528021984213:web:9d5e249e7c6c2ddcd1635c",
    measurementId: "G-23BQZPXP86"
};

// Configuration utilisée dans les tests
const testConfig = {
    apiKey: "AIzaSyBwqe0rHZYMcqXB_zCxjZcJU5-6pWF5QZo",
    authDomain: "chinetonu-b0d80.firebaseapp.com",
    projectId: "chinetonu-b0d80",
    storageBucket: "chinetonu-b0d80.firebasestorage.app",
    messagingSenderId: "30258437377",
    appId: "1:30258437377:web:8e2b9b4ad5a3a8b7b51c3e"
};

console.log('🔍 === DIAGNOSTIC DU PROBLÈME FOURNISSEUR === 🔍\n');

async function testFirebaseConnection(config, name) {
    try {
        console.log(`🔗 Test de connexion Firebase: ${name}`);
        console.log(`📋 Project ID: ${config.projectId}`);

        const app = initializeApp(config, name);
        const db = getFirestore(app);

        // Test de lecture de la collection suppliers
        console.log('📖 Test de lecture...');
        const suppliersRef = collection(db, 'suppliers');
        const snapshot = await getDocs(suppliersRef);
        console.log(`✅ Connexion réussie - ${snapshot.size} documents trouvés`);

        // Test de création (simulé)
        console.log('✏️ Test de création (simulation)...');
        const testSupplier = {
            name: 'Test Diagnostic Co.',
            email: 'test@diagnostic.com',
            location: 'Test City',
            specialties: ['Test'],
            rating: 0,
            totalProducts: 0,
            totalOrders: 0,
            status: 'pending',
            joinedDate: Timestamp.fromDate(new Date()),
            lastActivity: Timestamp.fromDate(new Date())
        };

        // Tentative de création réelle
        const docRef = await addDoc(suppliersRef, testSupplier);
        console.log(`✅ Création réussie - ID: ${docRef.id}`);

        return { success: true, docCount: snapshot.size, testId: docRef.id };

    } catch (error) {
        console.log(`❌ Erreur de connexion: ${error.message}`);
        return { success: false, error: error.message };
    }
}

async function runDiagnostic() {
    console.log('🏥 Diagnostic en cours...\n');

    // Test avec la configuration de l'application
    console.log('1️⃣ === TEST APPLICATION CONFIG === 1️⃣');
    const appResult = await testFirebaseConnection(appConfig, 'app-config');

    console.log('\n2️⃣ === TEST CONFIG ALTERNATIVE === 2️⃣');
    const testResult = await testFirebaseConnection(testConfig, 'test-config');

    console.log('\n📊 === RÉSULTATS === 📊');
    console.log(`App Config (${appConfig.projectId}):`);
    console.log(`  - Succès: ${appResult.success}`);
    if (appResult.success) {
        console.log(`  - Documents: ${appResult.docCount}`);
        console.log(`  - Test créé: ${appResult.testId}`);
    } else {
        console.log(`  - Erreur: ${appResult.error}`);
    }

    console.log(`\nTest Config (${testConfig.projectId}):`);
    console.log(`  - Succès: ${testResult.success}`);
    if (testResult.success) {
        console.log(`  - Documents: ${testResult.docCount}`);
        console.log(`  - Test créé: ${testResult.testId}`);
    } else {
        console.log(`  - Erreur: ${testResult.error}`);
    }

    // Recommandations
    console.log('\n🎯 === RECOMMANDATIONS === 🎯');

    if (appResult.success && testResult.success) {
        console.log('✅ Les deux configurations fonctionnent');
        console.log('🔄 Problème potentiel: Configurations mixtes');
        console.log('📝 Solution: Utiliser une seule configuration cohérente');
    } else if (appResult.success && !testResult.success) {
        console.log('✅ Configuration de l\'application fonctionne');
        console.log('❌ Configuration de test ne fonctionne pas');
        console.log('📝 Solution: Utiliser la configuration de l\'application');
    } else if (!appResult.success && testResult.success) {
        console.log('❌ Configuration de l\'application ne fonctionne pas');
        console.log('✅ Configuration de test fonctionne');
        console.log('📝 Solution: Mettre à jour la configuration de l\'application');
    } else {
        console.log('❌ Aucune configuration ne fonctionne');
        console.log('🔧 Solution: Vérifier les permissions et la connectivité');
    }

    console.log('\n🚀 === PROCHAINES ÉTAPES === 🚀');
    console.log('1. Vérifier les règles de sécurité Firestore');
    console.log('2. S\'assurer de l\'authentification si requise');
    console.log('3. Vérifier la connectivité réseau');
    console.log('4. Unifier les configurations Firebase');
}

runDiagnostic().catch(console.error);
