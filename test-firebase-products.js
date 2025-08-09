/**
 * Script de démonstration pour tester l'ajout de produits Firebase
 * Ce script peut être exécuté depuis la console du navigateur
 */

// Fonction pour tester l'ajout d'un produit Firebase depuis l'interface fournisseur
async function testAddFirebaseProduct() {
    try {
        console.log('🧪 Test d\'ajout d\'un produit Firebase...');

        // Importer les services nécessaires
        const { productService } = await import('./src/services/productService.ts');
        const { supplierAuthService } = await import('./src/services/supplierAuthService.ts');

        // Obtenir les informations du fournisseur
        const supplier = supplierAuthService.getCurrentSupplier();
        console.log('👤 Fournisseur actuel:', supplier);

        // Créer un produit de test
        const testProduct = {
            name: 'Produit Test Firebase',
            category: 'Électronique',
            description: { fr: 'Description du produit de test Firebase' },
            price: { cny: 150, unitCny: 150 },
            moq: 10,
            images: [
                'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&auto=format',
                'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format'
            ],
            specifications: {
                brand: 'Test Brand',
                origin: 'Guangzhou, Chine',
                material: 'Plastique premium',
                modelNumber: 'TEST-001'
            },
            tags: ['test', 'firebase', 'électronique']
        };

        // Ajouter le produit à Firebase
        const productId = await productService.addProduct(
            testProduct,
            supplier.id,
            supplier.name
        );

        console.log('✅ Produit ajouté avec succès! ID:', productId);
        console.log('📋 Le produit est en attente d\'approbation admin');

        return productId;

    } catch (error) {
        console.error('❌ Erreur lors du test:', error);
        throw error;
    }
}

// Fonction pour tester l'approbation d'un produit (admin)
async function testApproveProduct(productId) {
    try {
        console.log('🔐 Test d\'approbation admin...');

        const { productService } = await import('./src/services/productService.ts');

        // Approuver le produit
        await productService.approveProduct(productId);

        console.log('✅ Produit approuvé! Il devrait maintenant apparaître dans /products');

    } catch (error) {
        console.error('❌ Erreur lors de l\'approbation:', error);
        throw error;
    }
}

// Fonction pour vérifier les produits approuvés
async function testCheckApprovedProducts() {
    try {
        console.log('📋 Vérification des produits approuvés...');

        const { productService } = await import('./src/services/productService.ts');

        const approvedProducts = await productService.getAllApprovedProducts();

        console.log(`✅ ${approvedProducts.length} produits approuvés trouvés:`);
        approvedProducts.forEach(product => {
            console.log(`  - ${product.name} (ID: ${product.id}) par ${product.supplierName}`);
        });

        return approvedProducts;

    } catch (error) {
        console.error('❌ Erreur lors de la vérification:', error);
        throw error;
    }
}

// Exporter les fonctions pour utilisation dans la console
window.testFirebaseProducts = {
    addProduct: testAddFirebaseProduct,
    approveProduct: testApproveProduct,
    checkApproved: testCheckApprovedProducts
};

console.log(`
🧪 === TESTS FIREBASE PRODUCTS === 🧪

Fonctions disponibles dans la console :

1. testFirebaseProducts.addProduct()
   - Ajoute un produit de test Firebase
   - Retourne l'ID du produit créé

2. testFirebaseProducts.approveProduct(productId)
   - Approuve un produit (simulation admin)
   - Nécessite l'ID du produit

3. testFirebaseProducts.checkApproved()
   - Affiche tous les produits approuvés
   - Retourne la liste des produits

Exemple d'utilisation :
1. const productId = await testFirebaseProducts.addProduct();
2. await testFirebaseProducts.approveProduct(productId);
3. await testFirebaseProducts.checkApproved();

Le produit devrait maintenant apparaître dans /products !
`);

export { };
