import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, deleteDoc, getDocs, doc } from 'firebase/firestore';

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

// Produits de démonstration avec structure cohérente
const demoProducts = [
    {
        nom: "iPhone 15 Pro Max 256GB",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Le smartphone le plus avancé d'Apple avec puce A17 Pro, appareil photo 48MP et écran Super Retina XDR",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "apple", "5g", "premium"],
        rating: 4.8,
        reviewCount: 2847,
        fournisseurId: "supplier_1"
    },
    {
        nom: "MacBook Air M3 13 pouces",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format",
        categorie: "Informatique",
        description: "Ordinateur portable ultra-mince avec puce M3, écran Liquid Retina 13.6\" et autonomie de 18h",
        disponible: true,
        dateAjout: new Date(),
        tags: ["laptop", "apple", "m3", "portable"],
        rating: 4.9,
        reviewCount: 1523,
        fournisseurId: "supplier_1"
    },
    {
        nom: "Sony WH-1000XM5",
        prix: 399,
        image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format",
        categorie: "Audio",
        description: "Casque sans fil haut de gamme avec la meilleure réduction de bruit du marché",
        disponible: true,
        dateAjout: new Date(),
        tags: ["casque", "sony", "bluetooth", "anc"],
        rating: 4.7,
        reviewCount: 3241,
        fournisseurId: "supplier_2"
    },
    {
        nom: "PlayStation 5 Digital Edition",
        prix: 399,
        image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format",
        categorie: "Gaming",
        description: "Console de jeu nouvelle génération avec SSD ultra-rapide et ray tracing",
        disponible: true,
        dateAjout: new Date(),
        tags: ["console", "playstation", "gaming", "sony"],
        rating: 4.6,
        reviewCount: 5678,
        fournisseurId: "supplier_3"
    },
    {
        nom: "Canon EOS R6 Mark II",
        prix: 2499,
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format",
        categorie: "Photo",
        description: "Appareil photo hybride full-frame 24.2MP avec vidéo 4K 60p et stabilisation 5 axes",
        disponible: true,
        dateAjout: new Date(),
        tags: ["appareil photo", "canon", "hybride", "fullframe"],
        rating: 4.8,
        reviewCount: 892,
        fournisseurId: "supplier_4"
    },
    {
        nom: "Samsung Galaxy Tab S9 Ultra",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Tablette premium 14.6 pouces avec S Pen inclus et écran AMOLED 120Hz",
        disponible: true,
        dateAjout: new Date(),
        tags: ["tablette", "samsung", "android", "s pen"],
        rating: 4.5,
        reviewCount: 1234,
        fournisseurId: "supplier_5"
    },
    {
        nom: "NVIDIA GeForce RTX 4080",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=400&h=300&fit=crop&auto=format",
        categorie: "Informatique",
        description: "Carte graphique high-end pour gaming 4K avec ray tracing et DLSS 3",
        disponible: true,
        dateAjout: new Date(),
        tags: ["carte graphique", "nvidia", "rtx", "gaming"],
        rating: 4.8,
        reviewCount: 234,
        fournisseurId: "supplier_6"
    },
    {
        nom: "AirPods Pro 2ème génération",
        prix: 279,
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop&auto=format",
        categorie: "Audio",
        description: "Écouteurs sans fil avec réduction de bruit active 2x plus puissante",
        disponible: true,
        dateAjout: new Date(),
        tags: ["airpods", "apple", "bluetooth", "anc"],
        rating: 4.4,
        reviewCount: 7890,
        fournisseurId: "supplier_1"
    },
    {
        nom: "Nintendo Switch OLED",
        prix: 349,
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format",
        categorie: "Gaming",
        description: "Console portable et de salon avec écran OLED 7 pouces vibrant",
        disponible: true,
        dateAjout: new Date(),
        tags: ["nintendo", "switch", "console", "portable"],
        rating: 4.6,
        reviewCount: 3456,
        fournisseurId: "supplier_7"
    },
    {
        nom: "Google Pixel 8 Pro",
        prix: 999,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Smartphone Android avec IA avancée et appareil photo révolutionnaire",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "google", "android", "ia"],
        rating: 4.5,
        reviewCount: 1890,
        fournisseurId: "supplier_8"
    },
    {
        nom: "DJI Air 3 Drone",
        prix: 1049,
        image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&auto=format",
        categorie: "Photo",
        description: "Drone avec double caméra 4K HDR et autonomie de vol de 46 minutes",
        disponible: true,
        dateAjout: new Date(),
        tags: ["drone", "dji", "4k", "photo"],
        rating: 4.7,
        reviewCount: 567,
        fournisseurId: "supplier_9"
    },
    {
        nom: "Tesla Model 3 Performance",
        prix: 55990,
        image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format",
        categorie: "Automobile",
        description: "Berline électrique haute performance avec autopilot et superchargeurs",
        disponible: true,
        dateAjout: new Date(),
        tags: ["tesla", "électrique", "performance", "autopilot"],
        rating: 4.7,
        reviewCount: 456,
        fournisseurId: "supplier_10"
    }
];

// Fonction pour nettoyer et réinitialiser la collection
async function cleanAndAddProducts() {
    console.log('🚀 Début du processus de nettoyage et ajout des produits...');

    try {
        // 1. Supprimer tous les produits existants
        console.log('🗑️ Suppression des anciens produits...');
        const existingDocs = await getDocs(collection(db, 'produits'));

        if (existingDocs.size > 0) {
            console.log(`📦 ${existingDocs.size} produits existants trouvés`);
            const deletePromises = existingDocs.docs.map(document => deleteDoc(document.ref));
            await Promise.all(deletePromises);
            console.log('✅ Anciens produits supprimés');
        } else {
            console.log('📦 Aucun produit existant trouvé');
        }

        // 2. Ajouter les nouveaux produits
        console.log('📝 Ajout des nouveaux produits...');
        let addedCount = 0;

        for (const product of demoProducts) {
            try {
                const docRef = await addDoc(collection(db, 'produits'), product);
                console.log(`✅ Produit ajouté: ${product.nom} (ID: ${docRef.id})`);
                addedCount++;

                // Petite pause pour éviter de surcharger Firestore
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                console.error(`❌ Erreur lors de l'ajout de ${product.nom}:`, error);
            }
        }

        console.log(`\n🎉 Processus terminé ! ${addedCount}/${demoProducts.length} produits ajoutés avec succès.`);
        console.log('📊 Catégories ajoutées:');

        const categories = [...new Set(demoProducts.map(p => p.categorie))];
        categories.forEach(cat => {
            const count = demoProducts.filter(p => p.categorie === cat).length;
            console.log(`   • ${cat}: ${count} produit(s)`);
        });

        // 3. Vérifier les produits ajoutés
        console.log('\n🔍 Vérification des produits ajoutés...');
        const verificationSnapshot = await getDocs(collection(db, 'produits'));
        console.log(`✅ ${verificationSnapshot.size} produits trouvés dans Firestore`);

        return { success: true, count: addedCount };

    } catch (error) {
        console.error('❌ Erreur générale:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
    }
}

// Fonction pour tester la connexion Firestore
async function testFirestoreConnection() {
    try {
        console.log('🔍 Test de connexion à Firestore...');
        const snapshot = await getDocs(collection(db, 'produits'));
        console.log(`✅ Connexion réussie! ${snapshot.size} produit(s) trouvé(s)`);

        if (snapshot.size > 0) {
            console.log('📦 Aperçu des produits:');
            snapshot.docs.slice(0, 3).forEach(doc => {
                const data = doc.data();
                console.log(`   • ${data.nom} - ${data.prix}€ (${data.categorie})`);
            });
        }

        return true;
    } catch (error) {
        console.error('❌ Erreur de connexion Firestore:', error);
        return false;
    }
}

// Exécuter le script
async function main() {
    console.log('🚀 Script de correction Firebase Products');
    console.log('=====================================\n');

    // Test de connexion
    const connectionOk = await testFirestoreConnection();
    if (!connectionOk) {
        console.log('❌ Impossible de se connecter à Firestore. Vérifiez votre configuration.');
        return;
    }

    // Nettoyage et ajout des produits
    const result = await cleanAndAddProducts();

    if (result.success) {
        console.log('\n✅ Script exécuté avec succès !');
        console.log('🔄 Actualisez votre application pour voir les changements.');
    } else {
        console.log('\n❌ Le script a échoué:', result.error);
    }
}

// Exécuter si appelé directement
if (process.argv[1].includes('fix-firebase-products')) {
    main();
}

export { cleanAndAddProducts, testFirestoreConnection, demoProducts };
