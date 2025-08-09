// Script pour initialiser les collections Firebase pour les devis
import { db } from '../lib/firebaseClient.js';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Structure de collection pour les devis
const initializeFirebaseCollections = async () => {
    try {
        console.log('🔧 Initialisation des collections Firebase...');

        // Créer un devis exemple pour initialiser la collection
        const exampleQuoteId = 'example_quote_init';
        const exampleQuoteRef = doc(db, 'quotes', exampleQuoteId);

        await setDoc(exampleQuoteRef, {
            userId: 'example_user',
            items: [],
            totalAmount: 0,
            status: 'draft',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            notes: 'Devis d\'exemple pour initialiser la collection'
        });

        console.log('✅ Collection "quotes" initialisée');

        // Créer des index recommandés (à faire via la console Firebase)
        console.log('📋 Indexes recommandés à créer dans la console Firebase:');
        console.log('  1. Collection: quotes');
        console.log('     Champs: userId (Ascending), status (Ascending), updatedAt (Descending)');
        console.log('  2. Collection: quotes');
        console.log('     Champs: userId (Ascending), updatedAt (Descending)');

        console.log('🎉 Initialisation terminée !');

    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
    }
};

// Exécuter l'initialisation si ce script est lancé directement
if (typeof window === 'undefined') {
    initializeFirebaseCollections();
}

export { initializeFirebaseCollections };
