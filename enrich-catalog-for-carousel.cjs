const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, getDocs } = require('firebase/firestore');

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

// Produits supplémentaires pour enrichir le carrousel
const produitsSupplementaires = [
    {
        nom: 'Apple Watch Series 9',
        prix: 429,
        image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Montre connectée avec écran Retina toujours actif',
        disponible: true,
        dateAjout: new Date(),
        tags: ['apple', 'montre', 'connectée'],
        rating: 4.6,
        reviewCount: 1234
    },
    {
        nom: 'Samsung Galaxy S24 Ultra',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400&h=300&fit=crop&auto=format',
        categorie: 'electronique',
        description: 'Smartphone Android haut de gamme avec S Pen',
        disponible: true,
        dateAjout: new Date(),
        tags: ['samsung', 'android', 's-pen'],
        rating: 4.7,
        reviewCount: 856
    },
    {
        nom: 'ASUS ROG Gaming Laptop',
        prix: 1899,
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=300&fit=crop&auto=format',
        categorie: 'informatique',
        description: 'Ordinateur portable gaming RTX 4070',
        disponible: true,
        dateAjout: new Date(),
        tags: ['gaming', 'laptop', 'rtx'],
        rating: 4.8,
        reviewCount: 432
    },
    {
        nom: 'iPad Pro 12.9"',
        prix: 1199,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format',
        categorie: 'informatique',
        description: 'Tablette professionnelle avec puce M2',
        disponible: true,
        dateAjout: new Date(),
        tags: ['apple', 'tablette', 'm2'],
        rating: 4.9,
        reviewCount: 567
    },
    {
        nom: 'Bose QuietComfort 45',
        prix: 329,
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=300&fit=crop&auto=format',
        categorie: 'audio',
        description: 'Casque à réduction de bruit active premium',
        disponible: true,
        dateAjout: new Date(),
        tags: ['bose', 'casque', 'noise-cancelling'],
        rating: 4.5,
        reviewCount: 789
    },
    {
        nom: 'JBL Charge 5',
        prix: 149,
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop&auto=format',
        categorie: 'audio',
        description: 'Enceinte Bluetooth portable étanche',
        disponible: true,
        dateAjout: new Date(),
        tags: ['jbl', 'enceinte', 'bluetooth'],
        rating: 4.4,
        reviewCount: 1123
    },
    {
        nom: 'Xbox Series X',
        prix: 499,
        image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=400&h=300&fit=crop&auto=format',
        categorie: 'gaming',
        description: 'Console de jeu 4K ultra haute performance',
        disponible: true,
        dateAjout: new Date(),
        tags: ['xbox', 'console', '4k'],
        rating: 4.7,
        reviewCount: 2341
    },
    {
        nom: 'Razer Gaming Mouse',
        prix: 89,
        image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=300&fit=crop&auto=format',
        categorie: 'gaming',
        description: 'Souris gaming RGB haute précision',
        disponible: true,
        dateAjout: new Date(),
        tags: ['razer', 'souris', 'rgb'],
        rating: 4.3,
        reviewCount: 456
    },
    {
        nom: 'BMW X5 Hybrid',
        prix: 75000,
        image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop&auto=format',
        categorie: 'featured',
        description: 'SUV hybride de luxe premium',
        disponible: true,
        dateAjout: new Date(),
        tags: ['bmw', 'hybrid', 'luxury'],
        rating: 4.8,
        reviewCount: 123
    },
    {
        nom: 'Mercedes-Benz EQS',
        prix: 89000,
        image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop&auto=format',
        categorie: 'featured',
        description: 'Berline électrique de luxe ultimate',
        disponible: true,
        dateAjout: new Date(),
        tags: ['mercedes', 'électrique', 'luxe'],
        rating: 4.9,
        reviewCount: 89
    }
];

async function enrichirCatalogue() {
    try {
        console.log('🎯 Enrichissement du catalogue pour le carrousel...');

        // Vérifier combien de produits nous avons déjà
        const produitsRef = collection(db, 'produits');
        const snapshot = await getDocs(produitsRef);
        console.log(`📦 Produits actuels: ${snapshot.size}`);

        if (snapshot.size >= 15) {
            console.log('✅ Catalogue déjà suffisamment riche !');

            // Afficher un résumé
            const categories = {};
            snapshot.forEach((doc) => {
                const data = doc.data();
                const cat = data.categorie || 'autres';
                categories[cat] = (categories[cat] || 0) + 1;
            });

            console.log('\n📊 Répartition actuelle:');
            Object.entries(categories).forEach(([cat, count]) => {
                console.log(`  📂 ${cat}: ${count} produits`);
            });

            return;
        }

        console.log('📦 Ajout de produits supplémentaires...');

        // Ajouter les nouveaux produits
        for (const produit of produitsSupplementaires) {
            const docRef = await addDoc(produitsRef, produit);
            console.log(`✅ "${produit.nom}" ajouté (${produit.categorie}) - ID: ${docRef.id}`);
        }

        // Vérifier le résultat final
        const finalSnapshot = await getDocs(produitsRef);
        console.log(`\n🎉 Catalogue enrichi ! Total: ${finalSnapshot.size} produits`);

        // Statistiques par catégorie
        const finalCategories = {};
        finalSnapshot.forEach((doc) => {
            const data = doc.data();
            const cat = data.categorie || 'autres';
            finalCategories[cat] = (finalCategories[cat] || 0) + 1;
        });

        console.log('\n📊 Répartition finale:');
        Object.entries(finalCategories).forEach(([cat, count]) => {
            console.log(`  📂 ${cat}: ${count} produits`);
        });

        console.log('\n🎯 Le carrousel "Tous les Produits" sera maintenant plus impressionnant !');

    } catch (error) {
        console.error('❌ Erreur lors de l\'enrichissement:', error);
    }
}

// Exécuter l'enrichissement
enrichirCatalogue();
