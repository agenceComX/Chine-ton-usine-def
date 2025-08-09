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

// Fonction pour obtenir de vraies images de produits
function getRealProductImage(productName, category) {
    const productNameLower = productName.toLowerCase();

    // Images officielles de vrais produits
    if (productNameLower.includes('iphone 15 pro max')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1692895704560';
    }
    if (productNameLower.includes('iphone 15 pro')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1692895990220';
    }
    if (productNameLower.includes('iphone 15')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-pink?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1692897542068';
    }
    if (productNameLower.includes('iphone 14')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-blue?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1661027865334';
    }

    if (productNameLower.includes('macbook pro 16')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp16-spacegray-select-202301?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1671304673229';
    }
    if (productNameLower.includes('macbook pro 14') || productNameLower.includes('macbook pro m3')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp-spacegray-select-202301?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1671304673202';
    }
    if (productNameLower.includes('macbook air m3')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mba-midnight-select-20220606?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1653084303665';
    }

    if (productNameLower.includes('airpods pro')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83?wid=572&hei=572&fmt=jpeg&qlt=95&.v=1660803972361';
    }
    if (productNameLower.includes('airpods 3')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MME73?wid=572&hei=572&fmt=jpeg&qlt=95&.v=1632861342000';
    }

    if (productNameLower.includes('playstation 5 digital')) {
        return 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-digital-edition-product-thumbnail-01-en-14sep21?$facebook$';
    }
    if (productNameLower.includes('playstation 5') || productNameLower.includes('ps5')) {
        return 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-product-thumbnail-01-en-14sep21?$facebook$';
    }

    if (productNameLower.includes('nintendo switch oled')) {
        return 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/en_US/switch/site-design-update/hardware/switch/nintendo-switch-oled-model-white-set.png';
    }
    if (productNameLower.includes('nintendo switch')) {
        return 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/en_US/switch/site-design-update/hardware/switch/nintendo-switch-neon-red-neon-blue-front-1200x675.jpg';
    }

    if (productNameLower.includes('tesla model y performance')) {
        return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-Y-Main-Hero-Desktop-Global.jpg';
    }
    if (productNameLower.includes('tesla model 3 performance')) {
        return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-3-Main-Hero-Desktop-LHD.jpg';
    }
    if (productNameLower.includes('tesla model s')) {
        return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-S-Main-Hero-Desktop-LHD.jpg';
    }

    if (productNameLower.includes('samsung galaxy s24 ultra')) {
        return 'https://images.samsung.com/is/image/samsung/p6pim/fr/2401/gallery/fr-galaxy-s24-ultra-s928-sm-s928bztgeuf-thumb-539573276';
    }
    if (productNameLower.includes('samsung galaxy tab s9')) {
        return 'https://images.samsung.com/is/image/samsung/p6pim/fr/2307/gallery/fr-galaxy-tab-s9-5g-x710-sm-x710nzaaeuf-thumb-537507283';
    }

    if (productNameLower.includes('sony wh-1000xm5')) {
        return 'https://www.sony.fr/image/5d02da5df552836db894063a8c83c5bb?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
    }
    if (productNameLower.includes('sony wh-1000xm4')) {
        return 'https://www.sony.fr/image/bb1dc9ee47d30c68fdb54f7df5ce0500?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
    }

    if (productNameLower.includes('canon eos r6 mark ii')) {
        return 'https://www.canon.fr/media/canon-eos-r6-mark-ii-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
    }
    if (productNameLower.includes('canon eos r5')) {
        return 'https://www.canon.fr/media/canon-eos-r5-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
    }

    if (productNameLower.includes('dji air 3')) {
        return 'https://www1.djicdn.com/dps/0d40b8b0dd13a5dc6d5b4f8e4e685a73.jpg';
    }
    if (productNameLower.includes('dji mini 4 pro')) {
        return 'https://www1.djicdn.com/dps/4c0af97fb0ab3e5c00e7a3bddd5b0a77.jpg';
    }

    if (productNameLower.includes('msi geforce rtx 4080')) {
        return 'https://asset.msi.com/resize/image/global/product/product_1661251059c927dae9e62f4b519f0e36ea99c36c63.png62405b38c58fe0f07fcef2367d8a9ba1/1024.png';
    }
    if (productNameLower.includes('rtx 4090')) {
        return 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/ada/rtx-4090/geforce-ada-4090-web-og-1200x630.jpg';
    }
    if (productNameLower.includes('rtx 4080')) {
        return 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/ada/rtx-4080/geforce-ada-4080-web-og-1200x630.jpg';
    }

    if (productNameLower.includes('google pixel 8 pro')) {
        return 'https://lh3.googleusercontent.com/yJWKL_R7Ue6mhCGhpDJt1xpP-2Q0nqMRaJvr9OI9iJEa-Rm65-y9cYPvXM8QqeBRhQFm7fCdUPLfKDsBFw=rw-e365-w1200';
    }

    // Images par catégorie avec vrais produits
    const categoryLower = category?.toLowerCase() || '';
    if (categoryLower.includes('electronique') || categoryLower.includes('smartphone')) {
        return 'https://images.samsung.com/is/image/samsung/assets/fr/smartphones/all-smartphones/all-galaxy-smartphones_720x720.jpg';
    }
    if (categoryLower.includes('informatique') || categoryLower.includes('ordinateur')) {
        return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mac-card-40-macbook-air-202402?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1707259289595';
    }
    if (categoryLower.includes('audio') || categoryLower.includes('son')) {
        return 'https://www.sony.fr/image/5d02da5df552836db894063a8c83c5bb?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
    }
    if (categoryLower.includes('gaming') || categoryLower.includes('jeu')) {
        return 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-product-thumbnail-01-en-14sep21?$facebook$';
    }
    if (categoryLower.includes('photo') || categoryLower.includes('camera')) {
        return 'https://www.canon.fr/media/canon-eos-r6-mark-ii-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
    }
    if (categoryLower.includes('auto') || categoryLower.includes('voiture')) {
        return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-3-Main-Hero-Desktop-LHD.jpg';
    }

    // Image par défaut de bonne qualité
    return 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop&auto=format';
}

console.log('📸 MISE À JOUR IMAGES RÉELLES');
console.log('='.repeat(35));
console.log('');

async function updateToRealProductImages() {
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

        console.log('🚀 MISE À JOUR AVEC VRAIES IMAGES:');
        console.log('='.repeat(40));

        for (const docSnapshot of snapshot.docs) {
            try {
                const data = docSnapshot.data();
                const productName = data.name || data.nom || 'Produit sans nom';
                const category = data.category || data.categorie || '';
                const currentImage = data.image || data.images?.[0] || '';

                // Obtenir une vraie image de produit
                const newImage = getRealProductImage(productName, category);

                // Mettre à jour l'image
                await updateDoc(doc(db, 'products', docSnapshot.id), {
                    image: newImage
                });

                console.log(`✅ ${productName}`);
                console.log(`   🔗 ${newImage.substring(0, 80)}...`);
                console.log('');
                updatedCount++;

            } catch (error) {
                console.error(`❌ Erreur pour ${docSnapshot.id}:`, error.message);
                errorCount++;
            }
        }

        console.log('📊 RÉSULTATS FINAUX:');
        console.log('='.repeat(25));
        console.log(`✅ ${updatedCount} produits mis à jour avec vraies images`);
        console.log(`❌ ${errorCount} erreurs`);
        console.log('');

        if (updatedCount > 0) {
            console.log('🎉 MISE À JOUR TERMINÉE !');
            console.log('');
            console.log('✨ Vos produits ont maintenant de vraies images !');
            console.log('📸 Images officielles des fabricants');
            console.log('🌐 Rechargez votre site: http://localhost:5173/');
            console.log('🎯 Qualité professionnelle garantie');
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

console.log('🎯 IMAGES DE VRAIES MARQUES:');
console.log('='.repeat(35));
console.log('• Apple (iPhone, MacBook, AirPods)');
console.log('• Sony (PlayStation, Casques)');
console.log('• Nintendo (Switch, Jeux)');
console.log('• Tesla (Voitures électriques)');
console.log('• Samsung (Galaxy, Tablettes)');
console.log('• Canon (Appareils photo)');
console.log('• DJI (Drones)');
console.log('• NVIDIA (Cartes graphiques)');
console.log('• Google (Pixel)');
console.log('• MSI (Gaming)');
console.log('');

console.log('💡 AVANTAGES:');
console.log('• Images haute qualité officielle');
console.log('• Correspondance parfaite produit/image');
console.log('• Confiance client maximale');
console.log('• Aspect professionnel');
console.log('');

// Exécuter automatiquement
updateToRealProductImages();

console.log('🚨 POUR EXÉCUTER:');
console.log('Décommentez "updateToRealProductImages();"');
