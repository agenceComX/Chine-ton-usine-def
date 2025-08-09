const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

// Initialisation Firebase Admin avec le service account
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'chine-ton-usine-2c999'
});

const db = admin.firestore();

async function supprimerProduitsChers() {
  try {
    console.log('🎯 Suppression des produits > 10€...\n');

    // Récupérer tous les produits
    const snapshot = await db.collection('produits').get();
    console.log(`📦 Total produits dans Firebase: ${snapshot.size}\n`);

    const batch = db.batch();
    let compteurSuppressions = 0;
    let produitsRestants = [];
    let produitsSupprimes = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const prix = parseFloat(data.prix) || 0;

      if (prix > 10) {
        batch.delete(doc.ref);
        compteurSuppressions++;
        produitsSupprimes.push({
          nom: data.nom,
          prix: prix,
          categorie: data.categorie
        });
        console.log(`🗑️ À supprimer: ${data.nom} - ${prix}€ (${data.categorie})`);
      } else {
        produitsRestants.push({
          nom: data.nom,
          prix: prix,
          categorie: data.categorie
        });
        console.log(`✅ À garder: ${data.nom} - ${prix}€ (${data.categorie})`);
      }
    });

    console.log('\n' + '='.repeat(50));

    if (compteurSuppressions > 0) {
      console.log(`\n💰 ${compteurSuppressions} produits à supprimer:`);
      produitsSupprimes.forEach(p => {
        console.log(`   - ${p.nom}: ${p.prix}€`);
      });

      console.log('\n🔄 Suppression en cours...');
      await batch.commit();
      console.log(`\n✅ ${compteurSuppressions} produits supprimés avec succès !`);
    } else {
      console.log('\n✅ Aucun produit à supprimer (tous ≤ 10€)');
    }

    console.log(`\n📦 Produits restants: ${produitsRestants.length}`);
    console.log('📋 Liste des produits conservés:');
    produitsRestants.forEach(p => {
      console.log(`   - ${p.nom}: ${p.prix}€ (${p.categorie})`);
    });

    console.log('\n🎉 Opération terminée !');

  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

// Exécution
supprimerProduitsChers();
