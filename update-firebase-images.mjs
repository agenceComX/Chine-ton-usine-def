#!/usr/bin/env node

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';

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

// Fonction pour obtenir l'image appropriée
function getCorrectImageForProduct(productName, category) {
    const productNameLower = productName.toLowerCase();

    // Images spécifiques par nom de produit
    if (productNameLower.includes('iphone')) {
        return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('macbook')) {
        return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('airpods')) {
        return 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('playstation') || productNameLower.includes('ps5')) {
        return 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('nintendo') || productNameLower.includes('switch')) {
        return 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('tesla')) {
        return 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('camera') || productNameLower.includes('canon') || productNameLower.includes('appareil photo')) {
        return 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('drone') || productNameLower.includes('dji')) {
        return 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('casque') || productNameLower.includes('headphone') || productNameLower.includes('sony')) {
        return 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('tablette') || productNameLower.includes('ipad') || productNameLower.includes('tablet')) {
        return 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&auto=format';
    }
    if (productNameLower.includes('carte graphique') || productNameLower.includes('gpu') || productNameLower.includes('rtx')) {
        return 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=400&h=300&fit=crop&auto=format';
    }

    // Images par catégorie
    const categoryLower = category?.toLowerCase() || '';
    if (categoryLower.includes('electronique') || categoryLower.includes('smartphone')) {
        return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&auto=format';
    }
    if (categoryLower.includes('informatique') || categoryLower.includes('ordinateur')) {
        return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&auto=format';
    }
    if (categoryLower.includes('audio') || categoryLower.includes('son')) {
        return 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&auto=format';
    }
    if (categoryLower.includes('gaming') || categoryLower.includes('jeu')) {
        return 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&auto=format';
    }
    if (categoryLower.includes('photo') || categoryLower.includes('camera')) {
        return 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&auto=format';
    }
    if (categoryLower.includes('auto') || categoryLower.includes('voiture')) {
        return 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop&auto=format';
    }

    // Image par défaut pour les produits d'import
    return 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format';
}

console.log('🖼️ CORRECTION IMAGES FIREBASE');
console.log('='.repeat(35));
console.log('');

async function updateProductImages() {
    try {
        console.log('🔍 Récupération des produits...');

        const productsRef = collection(db, 'products');
        const snapshot = await getDocs(productsRef);

        console.log(`📦 ${snapshot.size} produits trouvés`);
        console.log('');

        if (snapshot.empty) {
            console.log('✅ Aucun produit à traiter.');
            return;
        }

        let updatedCount = 0;
        let errorCount = 0;

        for (const docSnapshot of snapshot.docs) {
            try {
                const data = docSnapshot.data();
                const productName = data.name || data.nom || 'Produit sans nom';
                const category = data.category || data.categorie || '';
                const currentImage = data.image || data.images?.[0] || '';

                // Obtenir la nouvelle image appropriée
                const newImage = getCorrectImageForProduct(productName, category);

                // Mettre à jour seulement si l'image est différente
                if (currentImage !== newImage) {
                    await updateDoc(doc(db, 'products', docSnapshot.id), {
                        image: newImage
                    });

                    console.log(`✅ ${productName} → Image mise à jour`);
                    updatedCount++;
                } else {
                    console.log(`⏭️ ${productName} → Image déjà correcte`);
                }

            } catch (error) {
                console.error(`❌ Erreur pour ${docSnapshot.id}:`, error.message);
                errorCount++;
            }
        }

        console.log('');
        console.log('📊 RÉSULTATS:');
        console.log('='.repeat(15));
        console.log(`✅ ${updatedCount} produits mis à jour`);
        console.log(`⏭️ ${snapshot.size - updatedCount - errorCount} déjà corrects`);
        console.log(`❌ ${errorCount} erreurs`);
        console.log('');

        if (updatedCount > 0) {
            console.log('🎉 MISE À JOUR TERMINÉE !');
            console.log('');
            console.log('✨ Les images correspondent maintenant aux produits');
            console.log('🌐 Rechargez votre site pour voir les changements');
            console.log('📱 URL: http://localhost:5173/');
        } else {
            console.log('✅ Toutes les images étaient déjà correctes !');
        }

    } catch (error) {
        console.error('❌ Erreur lors de la mise à jour:', error.message);
        console.log('');
        console.log('🔧 Vérifiez:');
        console.log('• La configuration Firebase');
        console.log('• Les permissions Firestore');
        console.log('• La connexion internet');
    }
}

console.log('⚠️ AVANT D\'EXÉCUTER:');
console.log('='.repeat(25));
console.log('');
console.log('Ce script va mettre à jour les images de TOUS vos produits');
console.log('pour qu\'elles correspondent aux noms des produits.');
console.log('');
console.log('💡 COMMENT ÇA MARCHE:');
console.log('• Analyse du nom du produit (iPhone → image iPhone)');
console.log('• Fallback sur la catégorie si nom non reconnu');
console.log('• Conservation des images déjà correctes');
console.log('');

// Décommenter la ligne suivante pour exécuter la mise à jour
// updateProductImages();

console.log('🚨 POUR EXÉCUTER LA MISE À JOUR:');
console.log('Décommentez la ligne "updateProductImages();" dans le script');
console.log('');
console.log('🎯 OU corrigez manuellement dans Firebase Console:');
console.log('1. Allez sur https://console.firebase.google.com');
console.log('2. Ouvrez Firestore Database');
console.log('3. Éditez le champ "image" de chaque produit');
console.log('4. Utilisez des URLs d\'images appropriées');
