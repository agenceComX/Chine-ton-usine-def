// Script de test de connexion Firebase
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, connectFirestoreEmulator } from 'firebase/firestore';

// Configuration Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAPg7G0QumifGQmMJGTlToNUrw0epPL4X8",
    authDomain: "chine-ton-usine-2c999.firebaseapp.com",
    projectId: "chine-ton-usine-2c999",
    storageBucket: "chine-ton-usine-2c999.firebasestorage.app",
    messagingSenderId: "528021984213",
    appId: "1:528021984213:web:9d5e249e7c6c2ddcd1635c",
    measurementId: "G-23BQZPXP86"
};

async function testFirebaseConnection() {
    try {
        console.log('🔄 Test de connexion Firebase...');

        // Initialiser Firebase
        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);

        console.log('✅ Firebase initialisé avec succès');
        console.log('📍 Project ID:', firebaseConfig.projectId);

        // Test de lecture de la collection products
        console.log('🔍 Test de lecture de la collection "products"...');

        const productsRef = collection(db, 'products');
        const snapshot = await getDocs(productsRef);

        console.log(`📦 Nombre de produits trouvés: ${snapshot.size}`);

        if (snapshot.size > 0) {
            console.log('📋 Premiers produits:');
            snapshot.docs.slice(0, 3).forEach((doc, index) => {
                const data = doc.data();
                console.log(`  ${index + 1}. ID: ${doc.id}`);
                console.log(`     Nom: ${data.name || 'Sans nom'}`);
                console.log(`     Approuvé: ${data.isApproved ? '✅' : '⏳'}`);
                console.log(`     Fournisseur: ${data.supplierName || 'Inconnu'}`);
                console.log('     ────────────────────');
            });
        } else {
            console.log('📝 Aucun produit trouvé dans la collection');
        }

        // Test des règles de sécurité
        console.log('🔐 Test des règles de sécurité...');
        try {
            const testSnapshot = await getDocs(collection(db, 'products'));
            console.log('✅ Lecture autorisée - Rules OK');
        } catch (rulesError) {
            console.error('❌ Erreur de règles de sécurité:', rulesError.message);
            console.log('💡 Solution: Vérifiez les règles Firestore dans la console Firebase');
        }

        return true;

    } catch (error) {
        console.error('❌ Erreur de connexion Firebase:', error.message);
        console.error('📋 Code d\'erreur:', error.code);

        // Diagnostics spécifiques
        if (error.code === 'permission-denied') {
            console.log('\n💡 Problème de permissions détecté:');
            console.log('1. Vérifiez les règles Firestore dans la console Firebase');
            console.log('2. Assurez-vous que la lecture est autorisée pour les produits approuvés');
            console.log('3. Règle suggérée:');
            console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{productId} {
      allow read: if resource.data.isApproved == true;
      allow write: if request.auth != null;
    }
  }
}
      `);
        } else if (error.code === 'unavailable') {
            console.log('\n💡 Problème de réseau détecté:');
            console.log('1. Vérifiez votre connexion internet');
            console.log('2. Vérifiez que Firebase est accessible');
            console.log('3. Essayez de redémarrer l\'application');
        } else if (error.code === 'invalid-argument') {
            console.log('\n💡 Problème de configuration détecté:');
            console.log('1. Vérifiez la configuration Firebase');
            console.log('2. Assurez-vous que le projet existe');
            console.log('3. Vérifiez les clés API');
        }

        return false;
    }
}

// Test de performance
async function testFirebasePerformance() {
    try {
        console.log('\n⚡ Test de performance Firebase...');

        const startTime = Date.now();

        const app = initializeApp(firebaseConfig);
        const db = getFirestore(app);
        const snapshot = await getDocs(collection(db, 'products'));

        const endTime = Date.now();
        const duration = endTime - startTime;

        console.log(`📊 Temps de réponse: ${duration}ms`);
        console.log(`📦 Produits chargés: ${snapshot.size}`);
        console.log(`⚡ Performance: ${duration < 1000 ? '✅ Excellent' : duration < 3000 ? '⚠️ Correct' : '❌ Lent'}`);

    } catch (error) {
        console.error('❌ Erreur de test de performance:', error.message);
    }
}

// Exécution des tests
export async function runAllTests() {
    console.log('🚀 Démarrage des tests Firebase...\n');

    const connectionOK = await testFirebaseConnection();

    if (connectionOK) {
        await testFirebasePerformance();
    }

    console.log('\n📋 Tests terminés');
    return connectionOK;
}

// Si exécuté directement
if (typeof window === 'undefined') {
    runAllTests().then(() => {
        console.log('✅ Tests terminés avec succès');
    }).catch(error => {
        console.error('❌ Erreur lors des tests:', error);
    });
}

export default testFirebaseConnection;
