// Script pour tester la création de fournisseurs
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';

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

// Fonction pour tester la création d'un fournisseur
async function testSupplierCreation() {
    try {
        console.log('🔥 Test de connexion Firebase...');

        // Test de connexion basique
        const testCollection = collection(db, 'suppliers');
        console.log('✅ Connexion à la collection suppliers réussie');

        // Créer un fournisseur de test
        const testSupplier = {
            name: 'Test Electronics Co.',
            email: 'test@electronics.com',
            location: 'Shanghai, Chine',
            specialties: ['Électronique', 'Composants'],
            rating: 4.5,
            totalProducts: 0,
            totalOrders: 0,
            status: 'pending',
            joinedDate: new Date(),
            lastActivity: new Date()
        };

        console.log('📋 Création du fournisseur test:', testSupplier);

        const docRef = await addDoc(testCollection, testSupplier);
        console.log('✅ Fournisseur créé avec l\'ID:', docRef.id);

        // Vérifier la création en récupérant tous les fournisseurs
        const querySnapshot = await getDocs(testCollection);
        console.log('📊 Nombre total de fournisseurs:', querySnapshot.size);

        querySnapshot.forEach((doc) => {
            console.log('👤 Fournisseur:', doc.id, '→', doc.data().name);
        });

        console.log('🎉 Test réussi !');

    } catch (error) {
        console.error('❌ Erreur lors du test:', error);
    }
}

// Exécuter le test
testSupplierCreation();
