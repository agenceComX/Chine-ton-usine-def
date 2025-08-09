// Script pour vérifier les produits en attente d'approbation
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, query, where, getDocs, orderBy } = require('firebase/firestore');

// Configuration Firebase (vous devrez mettre vos vraies clés)
const firebaseConfig = {
    // Remplacez par votre configuration Firebase
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkPendingProducts() {
    try {
        console.log('🔍 Vérification des produits en attente d\'approbation...\n');

        // Requête pour les produits non approuvés
        const q = query(
            collection(db, 'products'),
            where('isApproved', '==', false),
            where('isActive', '==', true),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const pendingProducts = [];

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            pendingProducts.push({
                id: doc.id,
                name: data.name,
                supplierName: data.supplierName,
                supplierId: data.supplierId,
                createdAt: data.createdAt?.toDate?.() || 'Date inconnue',
                category: data.category,
                price: data.price,
                moq: data.moq
            });
        });

        if (pendingProducts.length === 0) {
            console.log('✅ Aucun produit en attente d\'approbation');
            return;
        }

        console.log(`📋 ${pendingProducts.length} produit(s) en attente d'approbation:\n`);

        pendingProducts.forEach((product, index) => {
            console.log(`${index + 1}. 📦 ${product.name}`);
            console.log(`   👤 Fournisseur: ${product.supplierName} (${product.supplierId})`);
            console.log(`   📅 Ajouté le: ${product.createdAt}`);
            console.log(`   🏷️  Catégorie: ${product.category}`);
            console.log(`   💰 Prix: $${product.price}`);
            console.log(`   📦 MOQ: ${product.moq} pcs`);
            console.log(`   🆔 ID: ${product.id}`);
            console.log('   ─────────────────────────────────────\n');
        });

        console.log('\n📝 Actions disponibles pour l\'admin:');
        console.log('• Approuver: productService.approveProduct(productId)');
        console.log('• Rejeter: productService.rejectProduct(productId)');
        console.log('• Supprimer: productService.deleteProduct(productId)');

    } catch (error) {
        console.error('❌ Erreur lors de la vérification:', error.message);

        if (error.code === 'permission-denied') {
            console.log('\n💡 Solutions possibles:');
            console.log('1. Vérifiez les règles de sécurité Firestore');
            console.log('2. Assurez-vous d\'être authentifié en tant qu\'admin');
            console.log('3. Vérifiez la configuration Firebase');
        }
    }
}

// Fonction pour approuver un produit rapidement
async function quickApprove(productId) {
    try {
        const { doc, updateDoc, serverTimestamp } = require('firebase/firestore');

        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, {
            isApproved: true,
            updatedAt: serverTimestamp()
        });

        console.log(`✅ Produit ${productId} approuvé avec succès!`);
    } catch (error) {
        console.error(`❌ Erreur lors de l'approbation de ${productId}:`, error.message);
    }
}

// Fonction pour rejeter un produit rapidement
async function quickReject(productId) {
    try {
        const { doc, updateDoc, serverTimestamp } = require('firebase/firestore');

        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, {
            isApproved: false,
            isActive: false,
            updatedAt: serverTimestamp()
        });

        console.log(`❌ Produit ${productId} rejeté avec succès!`);
    } catch (error) {
        console.error(`❌ Erreur lors du rejet de ${productId}:`, error.message);
    }
}

// Exporter les fonctions pour utilisation
module.exports = {
    checkPendingProducts,
    quickApprove,
    quickReject
};

// Exécuter si appelé directement
if (require.main === module) {
    checkPendingProducts();
}
