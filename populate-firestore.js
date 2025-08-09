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

// Produits de démonstration à ajouter
const produitsDemo = [
    {
        nom: 'iPhone 15 Pro Max 256GB',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Le smartphone le plus avancé d\'Apple avec puce A17 Pro',
        disponible: true,
        dateAjout: new Date(),
        tags: ['smartphone', 'apple', '5g'],
        rating: 4.8,
        reviewCount: 2847
    },
    {
        nom: 'MacBook Pro 14" M3',
        prix: 2299,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format',
        categorie: 'informatique',
        description: 'Ordinateur portable professionnel avec puce M3 Pro',
        disponible: true,
        dateAjout: new Date(),
        tags: ['macbook', 'apple', 'm3'],
        rating: 4.9,
        reviewCount: 1523
    },
    {
        nom: 'Sony WH-1000XM5',
        prix: 399,
        image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format',
        categorie: 'audio',
        description: 'Casque sans fil à réduction de bruit active',
        disponible: true,
        dateAjout: new Date(),
        tags: ['casque', 'sony', 'bluetooth'],
        rating: 4.7,
        reviewCount: 3241
    },
    {
        nom: 'PlayStation 5 Digital',
        prix: 399,
        image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format',
        categorie: 'gaming',
        description: 'Console de jeu nouvelle génération',
        disponible: true,
        dateAjout: new Date(),
        tags: ['console', 'playstation', 'gaming'],
        rating: 4.6,
        reviewCount: 5678
    },
    {
        nom: 'Tesla Model Y Performance',
        prix: 67990,
        image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format',
        categorie: 'featured',
        description: 'SUV électrique haute performance',
        disponible: true,
        dateAjout: new Date(),
        tags: ['tesla', 'electrique', 'suv'],
        rating: 4.7,
        reviewCount: 456
    }
];

async function ajouterProduitsSiBesoin() {
    try {
        console.log('🔍 Vérification des produits existants...');

        // Vérifier s'il y a déjà des produits
        const produitsRef = collection(db, 'produits');
        const snapshot = await getDocs(produitsRef);

        if (snapshot.size >= 5) {
            console.log(`✅ Base déjà peuplée avec ${snapshot.size} produits`);
            return;
        }

        console.log(`📦 Seulement ${snapshot.size} produits trouvés, ajout de produits de démonstration...`);

        // Ajouter les produits de démonstration
        for (const produit of produitsDemo) {
            const docRef = await addDoc(produitsRef, produit);
            console.log(`✅ Produit "${produit.nom}" ajouté avec l'ID: ${docRef.id}`);
        }

        // Vérifier le résultat final
        const finalSnapshot = await getDocs(produitsRef);
        console.log(`🎉 Base maintenant peuplée avec ${finalSnapshot.size} produits`);

    } catch (error) {
        console.error('❌ Erreur lors de l\'ajout des produits:', error);
    }
}

// Exécuter le script
ajouterProduitsSiBesoin();
