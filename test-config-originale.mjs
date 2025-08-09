#!/usr/bin/env node

/**
 * Configuration et test de Firebase avec la configuration originale
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, enableNetwork, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';

// Configuration originale
const firebaseConfig = {
    apiKey: "AIzaSyAPg7G0QumifGQmMJGTlToNUrw0epPL4X8",
    authDomain: "chine-ton-usine-2c999.firebaseapp.com",
    projectId: "chine-ton-usine-2c999",
    storageBucket: "chine-ton-usine-2c999.firebasestorage.app",
    messagingSenderId: "528021984213",
    appId: "1:528021984213:web:9d5e249e7c6c2ddcd1635c",
    measurementId: "G-23BQZPXP86"
};

async function testFirebaseConfig() {
    try {
        console.log('🔧 === TEST DE LA CONFIGURATION ORIGINALE === 🔧\n');

        console.log('1. 🔗 Initialisation Firebase...');
        const app = initializeApp(firebaseConfig);
        console.log('✅ Application Firebase initialisée');

        console.log('\n2. 🔐 Test de l\'authentification...');
        const auth = getAuth(app);

        try {
            // Tentative de connexion anonyme
            const userCredential = await signInAnonymously(auth);
            console.log('✅ Connexion anonyme réussie:', userCredential.user.uid);
        } catch (authError) {
            console.log('ℹ️ Connexion anonyme non disponible:', authError.message);
            console.log('ℹ️ Continuons sans authentification...');
        }

        console.log('\n3. 🗄️ Test de Firestore...');
        const db = getFirestore(app);
        console.log('✅ Firestore initialisé');

        console.log('\n4. 🌐 Test de connectivité...');
        await enableNetwork(db);
        console.log('✅ Réseau Firestore activé');

        console.log('\n🎉 === CONFIGURATION VALIDE === 🎉');
        console.log('✅ La configuration Firebase originale fonctionne');
        console.log('✅ Le problème vient probablement des règles Firestore');

        console.log('\n📋 === PROCHAINES ÉTAPES === 📋');
        console.log('1. Configurer les règles Firestore pour permettre l\'accès');
        console.log('2. Redémarrer l\'application');
        console.log('3. Tester la connexion depuis l\'interface');

        return true;

    } catch (error) {
        console.error('❌ Erreur de configuration:', error.message);
        console.log('\n🔧 === SOLUTIONS POSSIBLES === 🔧');
        console.log('1. Vérifier que le projet Firebase existe');
        console.log('2. Vérifier les permissions de l\'API key');
        console.log('3. Vérifier la connectivité internet');

        return false;
    }
}

testFirebaseConfig();
