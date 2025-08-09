import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

// Configuration Firebase (même que dans firebaseClient.ts)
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

// Produits de démonstration pour peupler Firestore
const demoProducts = [
    {
        nom: "iPhone 15 Pro Max 256GB",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Le smartphone le plus avancé d'Apple avec puce A17 Pro, appareil photo 48MP, écran Super Retina XDR et 5G",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "apple", "5g", "appareil photo", "premium"],
        rating: 4.8,
        reviewCount: 2847,
        fournisseurId: "supplier_1"
    },
    {
        nom: "Samsung Galaxy S24 Ultra",
        prix: 1099,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Smartphone Android premium avec S Pen intégré, zoom 100x et intelligence artificielle",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "samsung", "android", "s pen", "zoom"],
        rating: 4.7,
        reviewCount: 1923,
        fournisseurId: "supplier_2"
    },
    {
        nom: "MacBook Air M3",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Ordinateur portable ultra-mince avec puce M3, écran Liquid Retina 13.6\" et autonomie de 18h",
        disponible: true,
        dateAjout: new Date(),
        tags: ["laptop", "apple", "m3", "portable", "design"],
        rating: 4.9,
        reviewCount: 3421,
        fournisseurId: "supplier_1"
    },
    {
        nom: "AirPods Pro 2ème génération",
        prix: 279,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Écouteurs sans fil avec réduction de bruit active 2x plus puissante et audio spatial personnalisé",
        disponible: true,
        dateAjout: new Date(),
        tags: ["écouteurs", "sans fil", "apple", "noise cancelling"],
        rating: 4.6,
        reviewCount: 1567,
        fournisseurId: "supplier_1"
    },
    {
        nom: "T-Shirt Premium Coton Bio",
        prix: 35,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop&auto=format",
        categorie: "Mode",
        description: "T-shirt 100% coton biologique, coupe moderne et confortable, disponible en 8 couleurs",
        disponible: true,
        dateAjout: new Date(),
        tags: ["vêtement", "coton bio", "mode", "basique", "durable"],
        rating: 4.4,
        reviewCount: 756,
        fournisseurId: "supplier_3"
    },
    {
        nom: "Jean Slim Fit Premium",
        prix: 89,
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=300&fit=crop&auto=format",
        categorie: "Mode",
        description: "Jean en denim premium avec coupe slim moderne, stretch confortable et finitions soignées",
        disponible: true,
        dateAjout: new Date(),
        tags: ["jean", "denim", "slim fit", "mode", "confortable"],
        rating: 4.5,
        reviewCount: 892,
        fournisseurId: "supplier_3"
    },
    {
        nom: "Baskets Running Performance",
        prix: 149,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop&auto=format",
        categorie: "Mode",
        description: "Chaussures de course avec technologie d'amortissement avancée, respirantes et ultra-légères",
        disponible: true,
        dateAjout: new Date(),
        tags: ["running", "sport", "amortissement", "léger", "respirant"],
        rating: 4.6,
        reviewCount: 1247,
        fournisseurId: "supplier_4"
    },
    {
        nom: "Perceuse Visseuse Sans Fil 18V",
        prix: 129,
        image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400&h=300&fit=crop&auto=format",
        categorie: "Outils",
        description: "Perceuse-visseuse sans fil avec batterie lithium-ion, couple de serrage 65 Nm et mandrin 13mm",
        disponible: true,
        dateAjout: new Date(),
        tags: ["outil", "perceuse", "sans fil", "bricolage", "professionnel"],
        rating: 4.7,
        reviewCount: 453,
        fournisseurId: "supplier_5"
    },
    {
        nom: "Canapé 3 Places Scandinave",
        prix: 899,
        image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&auto=format",
        categorie: "Maison",
        description: "Canapé 3 places au design scandinave, tissu bouclé doux et structure en bois massif",
        disponible: true,
        dateAjout: new Date(),
        tags: ["canapé", "scandinave", "salon", "confort", "design"],
        rating: 4.3,
        reviewCount: 234,
        fournisseurId: "supplier_6"
    },
    {
        nom: "Table Basse Moderne",
        prix: 299,
        image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop&auto=format",
        categorie: "Maison",
        description: "Table basse design avec plateau en verre trempé et pieds en métal noir mat",
        disponible: true,
        dateAjout: new Date(),
        tags: ["table", "verre", "design", "moderne", "salon"],
        rating: 4.2,
        reviewCount: 167,
        fournisseurId: "supplier_6"
    },
    {
        nom: "Aspirateur Robot Intelligent",
        prix: 399,
        image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop&auto=format",
        categorie: "Électroménager",
        description: "Aspirateur robot avec navigation laser, cartographie intelligente et vidange automatique",
        disponible: true,
        dateAjout: new Date(),
        tags: ["aspirateur", "robot", "intelligent", "automatique", "laser"],
        rating: 4.5,
        reviewCount: 789,
        fournisseurId: "supplier_7"
    },
    {
        nom: "Machine à Café Espresso",
        prix: 549,
        image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop&auto=format",
        categorie: "Électroménager",
        description: "Machine à café automatique avec broyeur intégré, écran tactile et système de nettoyage auto",
        disponible: true,
        dateAjout: new Date(),
        tags: ["café", "espresso", "automatique", "broyeur", "tactile"],
        rating: 4.8,
        reviewCount: 634,
        fournisseurId: "supplier_7"
    },
    {
        nom: "Sac à Dos Voyage 40L",
        prix: 79,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop&auto=format",
        categorie: "Accessoires",
        description: "Sac à dos de voyage imperméable avec compartiment laptop, système anti-vol et garantie 5 ans",
        disponible: true,
        dateAjout: new Date(),
        tags: ["sac", "voyage", "imperméable", "laptop", "anti-vol"],
        rating: 4.3,
        reviewCount: 892,
        fournisseurId: "supplier_8"
    },
    {
        nom: "Montre Connectée Sport",
        prix: 299,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Montre intelligente avec GPS intégré, suivi de santé avancé, étanche 50m et autonomie 7 jours",
        disponible: true,
        dateAjout: new Date(),
        tags: ["montre", "sport", "gps", "santé", "étanche"],
        rating: 4.5,
        reviewCount: 1672,
        fournisseurId: "supplier_9"
    },
    {
        nom: "Drone Caméra 4K Professional",
        prix: 699,
        image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Drone professionnel avec caméra 4K stabilisée 3 axes, GPS, mode follow me et autonomie 30 min",
        disponible: true,
        dateAjout: new Date(),
        tags: ["drone", "caméra", "4k", "gps", "professionnel"],
        rating: 4.4,
        reviewCount: 387,
        fournisseurId: "supplier_10"
    },
    {
        nom: "Lampe LED Connectée RGB",
        prix: 89,
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop&auto=format",
        categorie: "Maison",
        description: "Lampe connectée avec 16 millions de couleurs, contrôle vocal Alexa/Google et programmation horaire",
        disponible: true,
        dateAjout: new Date(),
        tags: ["lampe", "led", "connectée", "couleurs", "vocal"],
        rating: 4.2,
        reviewCount: 523,
        fournisseurId: "supplier_11"
    },
    {
        nom: "Tablette Graphique Professionnelle",
        prix: 249,
        image: "https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Tablette graphique avec stylet 8192 niveaux de pression, surface active 10x6.25\" et 8 touches express",
        disponible: true,
        dateAjout: new Date(),
        tags: ["tablette", "graphique", "dessin", "stylet", "professionnel"],
        rating: 4.6,
        reviewCount: 445,
        fournisseurId: "supplier_12"
    },
    {
        nom: "Clavier Mécanique Gaming RGB",
        prix: 159,
        image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400&h=300&fit=crop&auto=format",
        categorie: "Électronique",
        description: "Clavier mécanique avec switches Cherry MX, rétroéclairage RGB personnalisable et touches programmables",
        disponible: true,
        dateAjout: new Date(),
        tags: ["clavier", "mécanique", "gaming", "rgb", "cherry mx"],
        rating: 4.7,
        reviewCount: 1234,
        fournisseurId: "supplier_13"
    },
    {
        nom: "Matelas Mémoire de Forme",
        prix: 599,
        image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop&auto=format",
        categorie: "Maison",
        description: "Matelas en mousse à mémoire de forme 25cm, 7 zones de confort et housse hypoallergénique amovible",
        disponible: true,
        dateAjout: new Date(),
        tags: ["matelas", "mémoire forme", "confort", "hypoallergénique", "7 zones"],
        rating: 4.4,
        reviewCount: 678,
        fournisseurId: "supplier_14"
    },
    {
        nom: "Vélo Électrique Urbain",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400&h=300&fit=crop&auto=format",
        categorie: "Sport",
        description: "Vélo électrique urbain avec moteur 250W, autonomie 70km, freins hydrauliques et écran LCD",
        disponible: true,
        dateAjout: new Date(),
        tags: ["vélo", "électrique", "urbain", "autonomie", "écologique"],
        rating: 4.5,
        reviewCount: 345,
        fournisseurId: "supplier_15"
    }
];

async function addProductsToFirestore() {
    console.log('🚀 Début de l\'ajout des produits dans Firestore...');

    try {
        for (let i = 0; i < demoProducts.length; i++) {
            const product = demoProducts[i];

            // Ajouter le produit à Firestore
            const docRef = await addDoc(collection(db, 'produits'), product);

            console.log(`✅ Produit ${i + 1}/${demoProducts.length} ajouté: ${product.nom} (ID: ${docRef.id})`);

            // Petite pause pour éviter de surcharger Firestore
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        console.log('🎉 Tous les produits ont été ajoutés avec succès dans Firestore !');
        console.log(`📊 Total: ${demoProducts.length} produits ajoutés`);

    } catch (error) {
        console.error('❌ Erreur lors de l\'ajout des produits:', error);
    }
}

// Exécuter le script si appelé directement
if (process.argv[1].includes('addFirestoreProducts')) {
    addProductsToFirestore();
}

export { addProductsToFirestore, demoProducts };
