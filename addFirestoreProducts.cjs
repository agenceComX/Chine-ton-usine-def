const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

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
        categorie: "electronique",
        description: "Le smartphone le plus avancé d'Apple avec puce A17 Pro, appareil photo 48MP, écran Super Retina XDR et 5G",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "apple", "5g", "appareil photo", "premium"],
        rating: 4.8,
        reviewCount: 2847,
        promo: false,
        stock: 25
    },
    {
        nom: "MacBook Pro 14\" M3 Pro",
        prix: 2299,
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format",
        categorie: "informatique",
        description: "Ordinateur portable professionnel avec puce M3 Pro, écran Liquid Retina XDR 14 pouces, 18GB RAM, 512GB SSD",
        disponible: true,
        dateAjout: new Date(),
        tags: ["macbook", "apple", "m3", "professionnel", "laptop"],
        rating: 4.9,
        reviewCount: 1523,
        promo: true,
        prixOriginal: 2499,
        stock: 12
    },
    {
        nom: "Sony WH-1000XM5",
        prix: 399,
        image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format",
        categorie: "audio",
        description: "Casque sans fil à réduction de bruit active, 30h d'autonomie, son haute résolution",
        disponible: true,
        dateAjout: new Date(),
        tags: ["casque", "sony", "bluetooth", "reduction bruit", "audio"],
        rating: 4.7,
        reviewCount: 3241,
        promo: false,
        stock: 45
    },
    {
        nom: "PlayStation 5 Digital",
        prix: 399,
        image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format",
        categorie: "gaming",
        description: "Console de jeu nouvelle génération, SSD ultra-rapide, ray tracing, 4K jusqu'à 120fps",
        disponible: true,
        dateAjout: new Date(),
        tags: ["console", "playstation", "gaming", "4k", "sony"],
        rating: 4.6,
        reviewCount: 5678,
        promo: true,
        prixOriginal: 449,
        stock: 8
    },
    {
        nom: "Canon EOS R6 Mark II",
        prix: 2499,
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format",
        categorie: "photo",
        description: "Appareil photo hybride full-frame 24.2MP, vidéo 4K 60p, stabilisation 5 axes",
        disponible: true,
        dateAjout: new Date(),
        tags: ["appareil photo", "canon", "hybride", "fullframe", "4k"],
        rating: 4.8,
        reviewCount: 892,
        promo: false,
        stock: 15
    },
    {
        nom: "Samsung Galaxy Tab S9 Ultra",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format",
        categorie: "electronique",
        description: "Tablette premium 14.6 pouces, écran Dynamic AMOLED 2X, S Pen inclus, 12GB RAM",
        disponible: true,
        dateAjout: new Date(),
        tags: ["tablette", "samsung", "android", "spen", "premium"],
        rating: 4.5,
        reviewCount: 1234,
        promo: true,
        prixOriginal: 1349,
        stock: 22
    },
    {
        nom: "Tesla Model Y Performance",
        prix: 67990,
        image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format",
        categorie: "automobile",
        description: "SUV électrique haute performance, 0-100 km/h en 3.7s, 514 km d'autonomie",
        disponible: true,
        dateAjout: new Date(),
        tags: ["tesla", "electrique", "suv", "performance", "autopilot"],
        rating: 4.7,
        reviewCount: 456,
        promo: false,
        stock: 3
    },
    {
        nom: "Nintendo Switch OLED",
        prix: 349,
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format",
        categorie: "gaming",
        description: "Console de jeu portable et de salon, écran OLED 7 pouces, 64GB stockage",
        disponible: true,
        dateAjout: new Date(),
        tags: ["nintendo", "switch", "console", "portable", "oled"],
        rating: 4.6,
        reviewCount: 3456,
        promo: false,
        stock: 35
    },
    {
        nom: "AirPods Pro 3e génération",
        prix: 279,
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop&auto=format",
        categorie: "audio",
        description: "Écouteurs sans fil avec réduction de bruit adaptative, audio spatial, boîtier MagSafe",
        disponible: true,
        dateAjout: new Date(),
        tags: ["airpods", "apple", "bluetooth", "reduction bruit", "magsafe"],
        rating: 4.4,
        reviewCount: 7890,
        promo: true,
        prixOriginal: 329,
        stock: 67
    },
    {
        nom: "MSI GeForce RTX 4080 SUPER",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=400&h=300&fit=crop&auto=format",
        categorie: "informatique",
        description: "Carte graphique high-end pour gaming 4K, ray tracing, DLSS 3, 16GB GDDR6X",
        disponible: true,
        dateAjout: new Date(),
        tags: ["carte graphique", "nvidia", "rtx", "gaming", "4k"],
        rating: 4.8,
        reviewCount: 234,
        promo: false,
        stock: 9
    },
    {
        nom: "DJI Air 3 Drone",
        prix: 1049,
        image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&auto=format",
        categorie: "photo",
        description: "Drone avec double caméra 4K HDR, 46 minutes de vol, détection d'obstacles omnidirectionnelle",
        disponible: true,
        dateAjout: new Date(),
        tags: ["drone", "dji", "4k", "vol", "camera"],
        rating: 4.7,
        reviewCount: 567,
        promo: true,
        prixOriginal: 1199,
        stock: 18
    },
    {
        nom: "Google Pixel 8 Pro",
        prix: 999,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "electronique",
        description: "Smartphone Android pur avec IA avancée, appareil photo Magic Eraser, écran 120Hz",
        disponible: true,
        dateAjout: new Date(),
        tags: ["smartphone", "google", "android", "pixel", "ia"],
        rating: 4.5,
        reviewCount: 1890,
        promo: false,
        stock: 33
    },
    {
        nom: "Bose SoundLink Revolve+",
        prix: 329,
        image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&h=300&fit=crop&auto=format",
        categorie: "audio",
        description: "Enceinte Bluetooth portable 360°, résistante à l'eau, 17h d'autonomie",
        disponible: true,
        dateAjout: new Date(),
        tags: ["enceinte", "bose", "bluetooth", "portable", "etanche"],
        rating: 4.6,
        reviewCount: 2234,
        promo: true,
        prixOriginal: 379,
        stock: 41
    },
    {
        nom: "Surface Pro 9",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format",
        categorie: "informatique",
        description: "Tablette 2-en-1 professionnelle, écran PixelSense 13 pouces, Intel Core i7, 16GB RAM",
        disponible: true,
        dateAjout: new Date(),
        tags: ["surface", "microsoft", "tablette", "2en1", "professionnel"],
        rating: 4.3,
        reviewCount: 1456,
        promo: false,
        stock: 27
    },
    {
        nom: "Xbox Series X",
        prix: 499,
        image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format",
        categorie: "gaming",
        description: "Console de jeu nouvelle génération, 4K natif, 120fps, SSD 1TB, rétrocompatibilité",
        disponible: true,
        dateAjout: new Date(),
        tags: ["xbox", "microsoft", "console", "4k", "gaming"],
        rating: 4.7,
        reviewCount: 4567,
        promo: true,
        prixOriginal: 549,
        stock: 16
    },
    {
        nom: "iPhone 14 128GB",
        prix: 829,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "electronique",
        description: "Smartphone Apple avec puce A15 Bionic, appareil photo 12MP, écran Super Retina XDR 6.1\"",
        disponible: true,
        dateAjout: new Date(),
        tags: ["iphone", "apple", "smartphone", "a15", "retina"],
        rating: 4.6,
        reviewCount: 5432,
        promo: true,
        prixOriginal: 909,
        stock: 52
    },
    {
        nom: "GoPro HERO12 Black",
        prix: 449,
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format",
        categorie: "photo",
        description: "Caméra d'action 5.3K, stabilisation HyperSmooth 6.0, étanche 10m, Bluetooth et WiFi",
        disponible: true,
        dateAjout: new Date(),
        tags: ["gopro", "action cam", "5k", "etanche", "sport"],
        rating: 4.5,
        reviewCount: 3210,
        promo: false,
        stock: 29
    },
    {
        nom: "Logitech MX Master 3S",
        prix: 109,
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=300&fit=crop&auto=format",
        categorie: "informatique",
        description: "Souris sans fil ergonomique pour professionnels, capteur 8K DPI, 70 jours d'autonomie",
        disponible: true,
        dateAjout: new Date(),
        tags: ["souris", "logitech", "bluetooth", "ergonomique", "professionnel"],
        rating: 4.7,
        reviewCount: 1876,
        promo: true,
        prixOriginal: 129,
        stock: 83
    },
    {
        nom: "Samsung Galaxy S24 Ultra",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format",
        categorie: "electronique",
        description: "Smartphone premium avec S Pen, appareil photo 200MP, écran 6.8\" 120Hz, IA intégrée",
        disponible: true,
        dateAjout: new Date(),
        tags: ["samsung", "galaxy", "spen", "200mp", "premium"],
        rating: 4.8,
        reviewCount: 2109,
        promo: false,
        stock: 19
    },
    {
        nom: "Meta Quest 3 128GB",
        prix: 549,
        image: "https://images.unsplash.com/photo-1592478411213-6153e4ebc696?w=400&h=300&fit=crop&auto=format",
        categorie: "gaming",
        description: "Casque VR autonome, réalité mixte, résolution 4K+, contrôleurs sans manettes",
        disponible: true,
        dateAjout: new Date(),
        tags: ["vr", "meta", "quest", "realite mixte", "4k"],
        rating: 4.4,
        reviewCount: 1687,
        promo: true,
        prixOriginal: 629,
        stock: 14
    }
];

// Fonction pour ajouter tous les produits
async function addAllProducts() {
    console.log('🚀 Début de l\'ajout des produits dans Firestore...');
    
    try {
        let addedCount = 0;
        
        for (const product of demoProducts) {
            try {
                const docRef = await addDoc(collection(db, 'produits'), product);
                console.log(`✅ Produit ajouté: ${product.nom} (ID: ${docRef.id})`);
                addedCount++;
            } catch (error) {
                console.error(`❌ Erreur lors de l'ajout de ${product.nom}:`, error);
            }
        }
        
        console.log(`\n🎉 Processus terminé ! ${addedCount}/${demoProducts.length} produits ajoutés avec succès.`);
        
    } catch (error) {
        console.error('❌ Erreur générale:', error);
    }
}

// Exécuter le script
addAllProducts();
