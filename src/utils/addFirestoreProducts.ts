import { collection, addDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';

interface DemoProduct {
    nom: string;
    prix: number;
    image: string;
    description: string;
    rating: number;
    category: string;
    inStock: boolean;
    tags: string[];
    brand: string;
}

const demoProducts: DemoProduct[] = [
    {
        nom: "iPhone 15 Pro Max",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop",
        description: "Le smartphone le plus avancé d'Apple avec puce A17 Pro et caméra 48MP révolutionnaire",
        rating: 4.8,
        category: "electronique",
        inStock: true,
        tags: ["smartphone", "apple", "5g", "premium"],
        brand: "Apple"
    },
    {
        nom: "MacBook Pro 16\" M3",
        prix: 2499,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
        description: "Ordinateur portable professionnel avec puce M3, écran Liquid Retina XDR et autonomie 22h",
        rating: 4.9,
        category: "informatique",
        inStock: true,
        tags: ["laptop", "apple", "m3", "professionnel"],
        brand: "Apple"
    },
    {
        nom: "AirPods Pro 2",
        prix: 279,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
        description: "Écouteurs sans fil avec réduction de bruit adaptative et audio spatial personnalisé",
        rating: 4.7,
        category: "audio",
        inStock: true,
        tags: ["ecouteurs", "wireless", "anc", "apple"],
        brand: "Apple"
    },
    {
        nom: "Apple Watch Ultra 2",
        prix: 849,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
        description: "Montre connectée ultra-résistante avec GPS double fréquence et autonomie 36h",
        rating: 4.6,
        category: "wearable",
        inStock: true,
        tags: ["smartwatch", "sport", "gps", "etanche"],
        brand: "Apple"
    },
    {
        nom: "iPad Air M2",
        prix: 649,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop",
        description: "Tablette polyvalente avec écran Liquid Retina 10,9 pouces et puce M2 ultra-rapide",
        rating: 4.5,
        category: "tablette",
        inStock: true,
        tags: ["tablette", "creative", "m2", "portable"],
        brand: "Apple"
    },
    {
        nom: "Samsung Galaxy S24 Ultra",
        prix: 1199,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop",
        description: "Smartphone Android premium avec S Pen intégré et caméra 200MP avec zoom 100x",
        rating: 4.7,
        category: "electronique",
        inStock: true,
        tags: ["android", "samsung", "spen", "camera"],
        brand: "Samsung"
    },
    {
        nom: "Sony WH-1000XM5",
        prix: 399,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
        description: "Casque sans fil haut de gamme avec la meilleure réduction de bruit du marché",
        rating: 4.8,
        category: "audio",
        inStock: true,
        tags: ["casque", "anc", "premium", "sony"],
        brand: "Sony"
    },
    {
        nom: "DJI Mini 4 Pro",
        prix: 759,
        image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&h=500&fit=crop",
        description: "Drone compact 4K avec évitement d'obstacles omnidirectionnel et autonomie 34 min",
        rating: 4.6,
        category: "drone",
        inStock: true,
        tags: ["drone", "4k", "compact", "obstacle-avoidance"],
        brand: "DJI"
    },
    {
        nom: "Canon EOS R5",
        prix: 3899,
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&h=500&fit=crop",
        description: "Appareil photo mirrorless plein format 45MP avec vidéo 8K et stabilisation 5 axes",
        rating: 4.9,
        category: "photo",
        inStock: false,
        tags: ["camera", "mirrorless", "8k", "professionnel"],
        brand: "Canon"
    },
    {
        nom: "Nintendo Switch OLED",
        prix: 349,
        image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&h=500&fit=crop",
        description: "Console de jeu hybride avec écran OLED 7 pouces et audio amélioré",
        rating: 4.4,
        category: "gaming",
        inStock: true,
        tags: ["console", "portable", "oled", "nintendo"],
        brand: "Nintendo"
    },
    {
        nom: "Tesla Model Y",
        prix: 52990,
        image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500&h=500&fit=crop",
        description: "SUV électrique 7 places avec autopilot avancé et autonomie 533 km",
        rating: 4.7,
        category: "automobile",
        inStock: true,
        tags: ["electrique", "suv", "autopilot", "tesla"],
        brand: "Tesla"
    },
    {
        nom: "Dyson V15 Detect",
        prix: 749,
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop",
        description: "Aspirateur sans fil avec détection laser de poussière et écran LCD",
        rating: 4.5,
        category: "electromenager",
        inStock: true,
        tags: ["aspirateur", "sans-fil", "laser", "dyson"],
        brand: "Dyson"
    },
    {
        nom: "Rolex Submariner",
        prix: 8950,
        image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=500&h=500&fit=crop",
        description: "Montre de plongée iconique en acier Oystersteel, étanche 300m",
        rating: 4.9,
        category: "luxe",
        inStock: false,
        tags: ["montre", "luxe", "plongee", "suisse"],
        brand: "Rolex"
    },
    {
        nom: "Bose SoundLink Revolve+",
        prix: 299,
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop",
        description: "Enceinte Bluetooth portable 360° avec son immersif et autonomie 16h",
        rating: 4.3,
        category: "audio",
        inStock: true,
        tags: ["enceinte", "portable", "360", "etanche"],
        brand: "Bose"
    },
    {
        nom: "LG OLED C3 65\"",
        prix: 1799,
        image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop",
        description: "Smart TV OLED 4K avec processeur α9 Gen6 AI et Dolby Vision IQ",
        rating: 4.8,
        category: "tv",
        inStock: true,
        tags: ["tv", "oled", "4k", "smart"],
        brand: "LG"
    },
    {
        nom: "Nespresso Vertuo Plus",
        prix: 199,
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&h=500&fit=crop",
        description: "Machine à café capsules avec technologie Centrifusion et 5 tailles de tasse",
        rating: 4.2,
        category: "electromenager",
        inStock: true,
        tags: ["cafe", "capsules", "automatique", "design"],
        brand: "Nespresso"
    },
    {
        nom: "Xiaomi Mi Robot Vacuum",
        prix: 299,
        image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=500&h=500&fit=crop",
        description: "Aspirateur robot avec navigation laser, cartographie intelligente et vidange automatique",
        rating: 4.4,
        category: "electromenager",
        inStock: true,
        tags: ["robot", "aspirateur", "laser", "smart"],
        brand: "Xiaomi"
    },
    {
        nom: "Philips Hue Starter Kit",
        prix: 199,
        image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500&h=500&fit=crop",
        description: "Kit d'éclairage connecté avec 3 ampoules LED couleur et pont Hue",
        rating: 4.6,
        category: "maison",
        inStock: true,
        tags: ["smart-home", "led", "couleur", "connecte"],
        brand: "Philips"
    },
    {
        nom: "Microsoft Surface Pro 9",
        prix: 1299,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop",
        description: "Tablette 2-en-1 avec processeur Intel 12e gen et écran tactile 13 pouces",
        rating: 4.5,
        category: "informatique",
        inStock: true,
        tags: ["tablette", "2en1", "windows", "tactile"],
        brand: "Microsoft"
    },
    {
        nom: "GoPro Hero12 Black",
        prix: 449,
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&h=500&fit=crop",
        description: "Caméra d'action 5.3K ultra-compacte avec HyperSmooth 6.0 et étanchéité 10m",
        rating: 4.7,
        category: "photo",
        inStock: true,
        tags: ["action-cam", "5k", "etanche", "stabilisation"],
        brand: "GoPro"
    }
];

export const addFirestoreProducts = async () => {
    try {
        console.log('🚀 Début de l\'ajout des produits dans Firestore...');

        // Optionnel : Vider la collection existante
        const existingDocs = await getDocs(collection(db, 'produits'));
        console.log(`📦 ${existingDocs.size} produits existants trouvés`);

        if (existingDocs.size > 0) {
            console.log('🗑️ Suppression des anciens produits...');
            const deletePromises = existingDocs.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);
            console.log('✅ Anciens produits supprimés');
        }

        // Ajouter les nouveaux produits
        console.log('📝 Ajout des nouveaux produits...');
        const addPromises = demoProducts.map(async (product, index) => {
            const productWithTimestamp = {
                ...product,
                createdAt: new Date(),
                updatedAt: new Date(),
                id: `product_${index + 1}`,
                featured: index < 5, // Les 5 premiers sont mis en avant
                discount: index % 3 === 0 ? 20 : 0, // Promo sur 1 produit sur 3
                views: Math.floor(Math.random() * 1000) + 100,
                sales: Math.floor(Math.random() * 50) + 5
            };

            return addDoc(collection(db, 'produits'), productWithTimestamp);
        });

        await Promise.all(addPromises);

        console.log(`✅ ${demoProducts.length} produits ajoutés avec succès dans Firestore!`);
        console.log('🎯 Collection: produits');
        console.log('📊 Catégories ajoutées:');

        const categories = [...new Set(demoProducts.map(p => p.category))];
        categories.forEach(cat => {
            const count = demoProducts.filter(p => p.category === cat).length;
            console.log(`   • ${cat}: ${count} produit(s)`);
        });

        return { success: true, count: demoProducts.length };
    } catch (error) {
        console.error('❌ Erreur lors de l\'ajout des produits:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
    }
};

// Fonction pour tester la connexion et récupérer les produits
export const testFirestoreConnection = async () => {
    try {
        console.log('🔍 Test de connexion à Firestore...');
        const snapshot = await getDocs(collection(db, 'produits'));
        console.log(`✅ Connexion réussie! ${snapshot.size} produit(s) trouvé(s)`);

        snapshot.forEach(doc => {
            const data = doc.data();
            console.log(`📦 ${data.nom} - ${data.prix}€`);
        });

        return { success: true, count: snapshot.size };
    } catch (error) {
        console.error('❌ Erreur de connexion Firestore:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
    }
};

// Exporter les produits pour usage immédiat si Firebase n'est pas disponible
export { demoProducts };
