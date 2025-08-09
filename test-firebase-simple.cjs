// Script de test de connexion Firebase (version Node.js)
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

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
            console.log('💡 Vous pouvez ajouter des produits via l\'interface fournisseur');
        }

        return true;

    } catch (error) {
        console.error('❌ Erreur de connexion Firebase:', error.message);
        console.error('📋 Code d\'erreur:', error.code);

        // Diagnostics spécifiques
        if (error.code === 'permission-denied') {
            console.log('\n💡 Problème de permissions détecté:');
            console.log('1. Vérifiez les règles Firestore dans la console Firebase');
            console.log('2. Assurez-vous que la lecture est autorisée');
            console.log('3. Règle suggérée pour le développement:');
            console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
      `);
        } else if (error.code === 'unavailable') {
            console.log('\n💡 Problème de réseau détecté:');
            console.log('1. Vérifiez votre connexion internet');
            console.log('2. Vérifiez que Firebase est accessible');
        } else if (error.code === 'invalid-argument') {
            console.log('\n💡 Problème de configuration détecté:');
            console.log('1. Vérifiez la configuration Firebase');
            console.log('2. Assurez-vous que le projet existe');
        }

        return false;
    }
}

// Exécution du test
console.log('🚀 Démarrage du test Firebase...\n');

testFirebaseConnection().then((success) => {
    if (success) {
        console.log('\n✅ Connexion Firebase réussie!');
    } else {
        console.log('\n❌ Échec de la connexion Firebase');
    }
}).catch(error => {
    console.error('❌ Erreur critique:', error);
});
