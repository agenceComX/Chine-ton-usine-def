import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function diagnosticComplet() {
    console.log('🔥 === DIAGNOSTIC FIREBASE COMPLET ===');
    console.log();

    try {
        // 1. Vérifier la connexion
        console.log('1️⃣ Test de connexion Firebase...');
        const produitsRef = collection(db, 'produits');
        const snapshot = await getDocs(produitsRef);
        console.log('✅ Connexion Firebase réussie');
        console.log();

        // 2. Compter les produits
        console.log('2️⃣ Analyse des produits...');
        console.log(`📦 Nombre total de produits: ${snapshot.size}`);
        console.log();

        // 3. Lister les produits par catégorie
        console.log('3️⃣ Répartition par catégorie...');
        const categories = new Map();

        snapshot.forEach((doc) => {
            const data = doc.data();
            const cat = data.categorie || 'sans catégorie';
            categories.set(cat, (categories.get(cat) || 0) + 1);
        });

        categories.forEach((count, cat) => {
            console.log(`  📂 ${cat}: ${count} produit(s)`);
        });
        console.log();

        // 4. Détails des produits
        console.log('4️⃣ Détails des produits...');
        snapshot.forEach((doc, index) => {
            const data = doc.data();
            console.log(`  ${index + 1}. ${data.nom}`);
            console.log(`     💰 Prix: ${data.prix}€`);
            console.log(`     🏷️ Catégorie: ${data.categorie || 'N/A'}`);
            console.log(`     ⭐ Note: ${data.rating || 'N/A'}/5`);
            console.log(`     📅 ID: ${doc.id}`);
            console.log();
        });

        // 5. Résumé
        console.log('✅ === DIAGNOSTIC TERMINÉ ===');
        console.log(`🎯 Statut: Tout fonctionne correctement`);
        console.log(`📊 ${snapshot.size} produits disponibles`);
        console.log(`🏪 ${categories.size} catégories`);
        console.log(`🔗 Projet: chine-ton-usine-2c999`);
        console.log(`👤 Compte: comx.agence@gmail.com`);

    } catch (error) {
        console.error('❌ Erreur lors du diagnostic:', error);
        console.error('💡 Solutions possibles:');
        console.error('  - Vérifier la connexion internet');
        console.error('  - Vérifier les règles Firestore');
        console.error('  - Redéployer avec: firebase deploy --only firestore:rules');
    }
}

// Exécuter le diagnostic
diagnosticComplet();
