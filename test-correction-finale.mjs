#!/usr/bin/env node

/**
 * Test simple de la configuration Firebase corrigée
 */

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyAPg7G0QumifGQmMJGTlToNUrw0epPL4X8",
    authDomain: "chine-ton-usine-2c999.firebaseapp.com",
    projectId: "chine-ton-usine-2c999",
    storageBucket: "chine-ton-usine-2c999.firebasestorage.app",
    messagingSenderId: "528021984213",
    appId: "1:528021984213:web:9d5e249e7c6c2ddcd1635c",
    measurementId: "G-23BQZPXP86"
};

async function testCorrection() {
    console.log('🔧 === TEST DE LA CORRECTION === 🔧\n');

    try {
        console.log('1. 🔗 Initialisation Firebase...');
        const app = initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const db = getFirestore(app);
        console.log('✅ Firebase initialisé');

        console.log('\n2. 🔐 Test d\'authentification anonyme...');
        try {
            const userCredential = await signInAnonymously(auth);
            console.log('✅ Connexion anonyme réussie:', userCredential.user.uid);
        } catch (authError) {
            console.log('⚠️ Authentification anonyme échouée:', authError.message);
            console.log('ℹ️ Tentative sans authentification...');
        }

        console.log('\n3. 🧪 Test de création de fournisseur...');
        const testData = {
            name: 'Test Correction Auth',
            email: 'test.auth@correction.com',
            location: 'Test Location',
            specialties: ['Test'],
            rating: 0,
            totalProducts: 0,
            totalOrders: 0,
            status: 'pending',
            joinedDate: Timestamp.fromDate(new Date()),
            lastActivity: Timestamp.fromDate(new Date())
        };

        const docRef = await addDoc(collection(db, 'suppliers'), testData);
        console.log('✅ Fournisseur test créé avec l\'ID:', docRef.id);

        console.log('\n🎉 === CORRECTION RÉUSSIE === 🎉');
        console.log('✅ Configuration Firebase fonctionnelle');
        console.log('✅ Authentification gérée');
        console.log('✅ Création de fournisseur possible');

        console.log('\n📋 === INSTRUCTIONS === 📋');
        console.log('1. Redémarrez votre application (npm run dev)');
        console.log('2. Testez la connexion dans l\'interface');
        console.log('3. Essayez de créer un fournisseur');
        console.log('4. L\'erreur auth/api-key-not-valid devrait être résolue');

    } catch (error) {
        console.error('❌ Erreur:', error.message);

        if (error.message.includes('api-key-not-valid')) {
            console.log('\n🔧 === SOLUTION API KEY === 🔧');
            console.log('1. Vérifiez que le projet chine-ton-usine-2c999 existe');
            console.log('2. Régénérez l\'API key dans la console Firebase');
            console.log('3. Mettez à jour firebaseClient.ts avec la nouvelle clé');
        } else if (error.message.includes('permission-denied')) {
            console.log('\n🔧 === SOLUTION PERMISSIONS === 🔧');
            console.log('1. Configurez les règles Firestore (voir firestore-rules-dev.txt)');
            console.log('2. Activez l\'authentification anonyme');
        } else {
            console.log('\n🔧 === AUTRES SOLUTIONS === 🔧');
            console.log('1. Vérifiez votre connexion internet');
            console.log('2. Vérifiez que tous les services Firebase sont activés');
        }
    }
}

testCorrection();
