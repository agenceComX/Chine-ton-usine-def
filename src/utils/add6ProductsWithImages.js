// Script pour ajouter 6 produits avec des images haute qualité correspondant aux noms
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 6 produits avec images haute qualité correspondantes
const sixProducts = [
    {
        name: 'Smartphone Android 5G Pro',
        description: 'Smartphone dernière génération avec écran OLED 6.7", caméra 108MP et charge rapide 65W.',
        longDescription: `Ce smartphone Android 5G Pro représente le summum de la technologie mobile moderne. Doté d'un écran OLED incurvé de 6.7 pouces avec une résolution 4K, il offre une expérience visuelle époustouflante.

La caméra principale de 108MP avec stabilisation optique capture des photos d'une netteté exceptionnelle, même en basse lumière. Le processeur octa-core dernière génération assure des performances fluides pour tous vos besoins.

Avec sa batterie 5000mAh et la charge rapide 65W, vous profitez d'une autonomie exceptionnelle. La connectivité 5G vous permet de naviguer à la vitesse de l'éclair.`,
        price: 45.99,
        moq: 100,
        category: 'Électronique',
        images: [
            'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'smartphone_supplier_001',
            name: 'Mobile Tech International',
            location: 'Shenzhen, Chine',
            rating: 4.9,
            verified: true,
            responseTime: '< 1h',
            email: 'contact@mobiletech.cn'
        },
        stock: 10000,
        tags: ['5G', 'Android 13', '108MP', 'OLED', 'Charge rapide'],
        specifications: {
            'Écran': 'OLED 6.7" 4K',
            'Processeur': 'Snapdragon 8 Gen 2',
            'RAM': '12GB',
            'Stockage': '256GB',
            'Caméra': '108MP + 50MP + 12MP',
            'Batterie': '5000mAh',
            'OS': 'Android 13'
        },
        discount: {
            minQty: 500,
            percentage: 15
        }
    },
    {
        name: 'Ordinateur Portable Gaming RGB',
        description: 'PC portable gaming haute performance avec RTX 4070, écran 144Hz et clavier RGB.',
        longDescription: `Cet ordinateur portable gaming RGB est conçu pour les joueurs les plus exigeants. Équipé d'une carte graphique RTX 4070 et d'un processeur Intel i7 de 12e génération, il fait tourner tous les jeux récents en ultra.

L'écran IPS 15.6" avec un taux de rafraîchissement de 144Hz offre une fluidité exceptionnelle. Le clavier mécanique RGB personnalisable ajoute une touche gaming authentique.

Le système de refroidissement avancé maintient des températures optimales même lors des sessions de jeu intensives. Parfait pour les gamers, créateurs de contenu et professionnels.`,
        price: 289.99,
        moq: 100,
        category: 'Électronique',
        images: [
            'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'laptop_supplier_001',
            name: 'Gaming PC Solutions',
            location: 'Guangzhou, Chine',
            rating: 4.8,
            verified: true,
            responseTime: '< 2h',
            email: 'sales@gamingpcsolutions.cn'
        },
        stock: 2500,
        tags: ['Gaming', 'RTX 4070', 'RGB', '144Hz', 'Intel i7'],
        specifications: {
            'Processeur': 'Intel i7-12700H',
            'Carte graphique': 'RTX 4070 8GB',
            'RAM': '32GB DDR5',
            'Stockage': '1TB NVMe SSD',
            'Écran': '15.6" IPS 144Hz',
            'Clavier': 'Mécanique RGB',
            'OS': 'Windows 11 Pro'
        },
        discount: {
            minQty: 200,
            percentage: 20
        }
    },
    {
        name: 'Montre Connectée Sport Pro',
        description: 'Montre intelligente avec GPS, moniteur cardiaque et 50+ modes sport.',
        longDescription: `Cette montre connectée Sport Pro est l'accessoire indispensable pour tous les sportifs et amateurs de fitness. Avec plus de 50 modes sportifs, elle s'adapte à toutes vos activités.

Le GPS intégré trace précisément vos parcours, tandis que le moniteur cardiaque 24h/24 surveille votre santé. L'écran AMOLED Always-On reste lisible en toutes circonstances.

Étanche jusqu'à 50 mètres, elle vous accompagne même dans la piscine. L'autonomie de 14 jours vous libère des contraintes de recharge fréquente.`,
        price: 12.99,
        moq: 100,
        category: 'Électronique',
        images: [
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'watch_supplier_001',
            name: 'Smart Wearables Co',
            location: 'Shenzhen, Chine',
            rating: 4.7,
            verified: true,
            responseTime: '< 30min',
            email: 'info@smartwearables.cn'
        },
        stock: 15000,
        tags: ['GPS', 'Sport', 'Cardiaque', 'Étanche', 'AMOLED'],
        specifications: {
            'Écran': 'AMOLED 1.4" Always-On',
            'GPS': 'Multi-satellite',
            'Étanchéité': '5ATM (50m)',
            'Autonomie': '14 jours',
            'Capteurs': 'Cardiaque, SpO2, Stress',
            'Modes sport': '50+',
            'Compatibilité': 'iOS/Android'
        },
        discount: {
            minQty: 1000,
            percentage: 25
        }
    },
    {
        name: 'Chaussures de Sport Running Premium',
        description: 'Baskets de course haute performance avec semelle à retour d\'énergie et mesh respirant.',
        longDescription: `Ces chaussures de sport Running Premium révolutionnent l'expérience de la course à pied. La semelle intermédiaire avec technologie de retour d'énergie propulse chaque foulée vers l'avant.

Le mesh engineered ultra-respirant maintient vos pieds au sec et confortables même lors des courses longues. La semelle extérieure en caoutchouc haute résistance offre une adhérence exceptionnelle sur tous terrains.

Le design moderne et les coloris tendance s'adaptent aussi bien aux séances d'entraînement qu'à un usage décontracté. Disponibles dans toutes les tailles pour hommes et femmes.`,
        price: 8.50,
        moq: 100,
        category: 'Mode',
        images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'shoes_supplier_001',
            name: 'Athletic Footwear Manufacturing',
            location: 'Putian, Chine',
            rating: 4.6,
            verified: true,
            responseTime: '< 4h',
            email: 'orders@athleticfootwear.cn'
        },
        stock: 50000,
        tags: ['Running', 'Respirant', 'Retour énergie', 'Unisexe', 'Confort'],
        specifications: {
            'Matériau': 'Mesh respirant',
            'Semelle': 'Retour d\'énergie',
            'Poids': '280g (taille 42)',
            'Tailles': '36-48',
            'Couleurs': '8 coloris',
            'Usage': 'Course/Casual',
            'Durabilité': '800km+'
        },
        discount: {
            minQty: 500,
            percentage: 30
        }
    },
    {
        name: 'Sac à Dos Business Anti-Vol',
        description: 'Sac à dos professionnel avec compartiment laptop 17", port USB et protection RFID.',
        longDescription: `Ce sac à dos Business Anti-Vol allie style professionnel et sécurité maximale. Conçu pour les voyageurs d'affaires et étudiants, il protège vos objets de valeur grâce à ses fermetures cachées.

Le compartiment laptop rembourré accueille les ordinateurs jusqu'à 17 pouces. Le port USB intégré permet de recharger vos appareils en déplacement. La protection RFID sécurise vos cartes bancaires.

Fabriqué en polyester haute densité résistant à l'eau, il conserve son aspect neuf même après des années d'utilisation intensive. Les bretelles ergonomiques répartissent parfaitement le poids.`,
        price: 4.75,
        moq: 100,
        category: 'Bagagerie',
        images: [
            'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'backpack_supplier_001',
            name: 'Premium Bags International',
            location: 'Dongguan, Chine',
            rating: 4.8,
            verified: true,
            responseTime: '< 2h',
            email: 'wholesale@premiumbags.cn'
        },
        stock: 25000,
        tags: ['Business', 'Anti-vol', 'USB', 'RFID', 'Laptop 17"'],
        specifications: {
            'Capacité': '35L',
            'Laptop': 'Jusqu\'à 17"',
            'Matériau': 'Polyester Oxford',
            'Résistance': 'Imperméable',
            'Dimensions': '45x32x20cm',
            'Poids': '1.2kg',
            'Garantie': '2 ans'
        },
        discount: {
            minQty: 300,
            percentage: 20
        }
    },
    {
        name: 'Caméra d\'Action 4K Étanche',
        description: 'Caméra sport ultra-compacte 4K 60fps avec stabilisation et boîtier étanche 30m.',
        longDescription: `Cette caméra d'action 4K étanche capture vos aventures les plus extrêmes avec une qualité professionnelle. Filmez en 4K à 60fps ou ralentis spectaculaires en 1080p à 240fps.

La stabilisation électronique avancée garantit des images fluides même dans les conditions les plus mouvementées. Le boîtier étanche inclus permet de filmer jusqu'à 30 mètres de profondeur.

L'écran tactile arrière facilite les réglages, tandis que la connectivité WiFi permet le contrôle à distance via smartphone. Parfaite pour les sports extrêmes, voyages et créateurs de contenu.`,
        price: 18.99,
        moq: 100,
        category: 'Électronique',
        images: [
            'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=800&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&h=800&fit=crop&auto=format'
        ],
        supplier: {
            id: 'camera_supplier_001',
            name: 'Action Cam Technologies',
            location: 'Shenzhen, Chine',
            rating: 4.9,
            verified: true,
            responseTime: '< 1h',
            email: 'support@actioncamtech.cn'
        },
        stock: 8000,
        tags: ['4K 60fps', 'Étanche 30m', 'Stabilisation', 'WiFi', 'Sport'],
        specifications: {
            'Résolution': '4K 60fps',
            'Capteur': '20MP CMOS',
            'Étanchéité': '30m avec boîtier',
            'Stabilisation': 'EIS avancée',
            'Écran': '2" tactile',
            'Autonomie': '90 minutes',
            'Connectivité': 'WiFi, Bluetooth'
        },
        discount: {
            minQty: 200,
            percentage: 18
        }
    }
];

async function add6ProductsWithImages() {
    try {
        console.log('🚀 Ajout de 6 produits avec images haute qualité...');
        console.log('='.repeat(60));

        for (let i = 0; i < sixProducts.length; i++) {
            const product = sixProducts[i];

            console.log(`\n📦 Ajout du produit ${i + 1}/6: "${product.name}"`);
            console.log(`   💰 Prix: ${product.price}€`);
            console.log(`   📊 MOQ: ${product.moq} unités`);
            console.log(`   🏷️ Catégorie: ${product.category}`);
            console.log(`   🖼️ Images: ${product.images.length} images HD`);

            const docRef = await addDoc(collection(db, 'products'), product);

            console.log(`   ✅ Ajouté avec l'ID: ${docRef.id}`);
            console.log(`   🔗 Images URLs:`);
            product.images.forEach((img, idx) => {
                console.log(`      ${idx + 1}. ${img}`);
            });
        }

        console.log('\n🎉 MIGRATION TERMINÉE AVEC SUCCÈS !');
        console.log('='.repeat(60));
        console.log('📊 RÉCAPITULATIF:');
        console.log(`   • Total produits ajoutés: ${sixProducts.length}`);
        console.log(`   • Catégories: Électronique (4), Mode (1), Bagagerie (1)`);
        console.log(`   • Images totales: ${sixProducts.reduce((acc, p) => acc + p.images.length, 0)} images HD`);
        console.log(`   • Fournisseurs: ${sixProducts.length} fournisseurs vérifiés`);

        console.log('\n🎨 PRODUITS AJOUTÉS:');
        sixProducts.forEach((product, idx) => {
            console.log(`   ${idx + 1}. ${product.name} - ${product.price}€`);
        });

        console.log('\n🌟 Vos produits sont maintenant disponibles sur /products !');

    } catch (error) {
        console.error('❌ Erreur lors de l\'ajout des produits:', error);
        console.error('📋 Détails:', error.message);
    }
}

// Exécuter l'ajout
add6ProductsWithImages();
