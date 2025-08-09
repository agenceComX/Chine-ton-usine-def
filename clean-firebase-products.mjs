#!/usr/bin/env node

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

// Configuration Firebase (remplacez par votre config)
const firebaseConfig = {
    apiKey: "AIzaSyBBc4J_48E4Qn0lRD2K8vJWGtOG9vGbIPs",
    authDomain: "chinetonal.firebaseapp.com",
    projectId: "chinetonal",
    storageBucket: "chinetonal.firebasestorage.app",
    messagingSenderId: "236344846952",
    appId: "1:236344846952:web:39b00e48de67fb0dc6ca10",
    measurementId: "G-3P1NPTL9E5"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log('🧹 NETTOYAGE BASE DE DONNÉES FIREBASE');
console.log('='.repeat(50));
console.log('');

async function cleanFirebaseProducts() {
    try {
        console.log('🔍 Récupération de tous les produits...');

        const productsRef = collection(db, 'products');
        const snapshot = await getDocs(productsRef);

        console.log(`📦 ${snapshot.size} produits trouvés dans Firebase`);
        console.log('');

        if (snapshot.empty) {
            console.log('✅ Aucun produit à supprimer.');
            return;
        }

        console.log('📋 PRODUITS ACTUELS:');
        console.log('='.repeat(25));

        const products = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            const product = {
                id: doc.id,
                nom: data.name || data.nom || 'Sans nom',
                prix: data.price || data.prix || 0,
                categorie: data.category || data.categorie || 'Aucune'
            };
            products.push(product);
            console.log(`• ${product.nom} - ${product.prix}€ (${product.categorie})`);
        });

        console.log('');
        console.log('🗑️ SUPPRESSION EN COURS...');
        console.log('='.repeat(30));

        let deletedCount = 0;

        for (const product of products) {
            try {
                await deleteDoc(doc(db, 'products', product.id));
                console.log(`✅ Supprimé: ${product.nom}`);
                deletedCount++;
            } catch (error) {
                console.error(`❌ Erreur suppression ${product.nom}:`, error.message);
            }
        }

        console.log('');
        console.log('📊 RÉSULTAT:');
        console.log('='.repeat(15));
        console.log(`✅ ${deletedCount} produits supprimés`);
        console.log(`❌ ${products.length - deletedCount} erreurs`);
        console.log('');

        if (deletedCount === products.length) {
            console.log('🎉 NETTOYAGE TERMINÉ AVEC SUCCÈS !');
            console.log('');
            console.log('✨ Votre base Firebase est maintenant vide');
            console.log('💡 Ajoutez maintenant vos vrais produits');
            console.log('🌐 Le carrousel n\'affichera plus aucun produit jusqu\'à ce que vous en ajoutiez');
        } else {
            console.log('⚠️ Nettoyage partiellement réussi');
            console.log('🔄 Relancez le script si nécessaire');
        }

    } catch (error) {
        console.error('❌ Erreur lors du nettoyage:', error.message);
        console.log('');
        console.log('🔧 Vérifiez:');
        console.log('• La configuration Firebase');
        console.log('• Les permissions Firestore');
        console.log('• La connexion internet');
    }
}

// Instructions avant exécution
console.log('⚠️ ATTENTION - SUPPRESSION DÉFINITIVE');
console.log('='.repeat(40));
console.log('');
console.log('Ce script va SUPPRIMER TOUS les produits de Firebase !');
console.log('');
console.log('🔍 VÉRIFIEZ D\'ABORD:');
console.log('• Que vous voulez vraiment tout supprimer');
console.log('• Que vous avez une sauvegarde si nécessaire');
console.log('• Que la configuration Firebase est correcte');
console.log('');
console.log('💡 APRÈS LE NETTOYAGE:');
console.log('• Le carrousel sera vide');
console.log('• Vous pourrez ajouter vos vrais produits');
console.log('• Plus de confusion avec les produits de démo');
console.log('');

// Décommenter la ligne suivante pour exécuter le nettoyage
// cleanFirebaseProducts();

console.log('🚨 POUR EXÉCUTER LE NETTOYAGE:');
console.log('Décommentez la ligne "cleanFirebaseProducts();" dans le script');
console.log('');
console.log('🎯 OU utilisez directement Firebase Console:');
console.log('1. Allez sur https://console.firebase.google.com');
console.log('2. Sélectionnez votre projet');
console.log('3. Ouvrez Firestore Database');
console.log('4. Supprimez la collection "products" entière');
console.log('5. Recréez la collection avec vos vrais produits');
