const admin = require('firebase-admin');

// Si vous avez un fichier de service account, décommentez ces lignes :
// const serviceAccount = require('./firebase-service-account.json');
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

// Pour une approche plus simple, utilisons l'init par défaut
try {
  admin.initializeApp();
} catch (error) {
  console.log('Firebase déjà initialisé ou erreur d\'init');
}

const db = admin.firestore();

async function supprimerProduitsChers() {
  try {
    console.log('🎯 Suppression des produits > 10€...');

    // Récupérer tous les produits
    const snapshot = await db.collection('produits').get();
    console.log(`📦 Total produits: ${snapshot.size}`);

    const batch = db.batch();
    let compteurSuppressions = 0;
    let produitsRestants = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const prix = data.prix || 0;

      if (prix > 10) {
        batch.delete(doc.ref);
        compteurSuppressions++;
        console.log(`🗑️ À supprimer: ${data.nom} - ${prix}€`);
      } else {
        produitsRestants.push({
          nom: data.nom,
          prix: prix,
          categorie: data.categorie
        });
        console.log(`✅ À garder: ${data.nom} - ${prix}€`);
      }
    });

    if (compteurSuppressions > 0) {
      await batch.commit();
      console.log(`\n✅ ${compteurSuppressions} produits supprimés !`);
    } else {
      console.log('\n✅ Aucun produit à supprimer (tous ≤ 10€)');
    }

    console.log(`📦 Produits restants: ${produitsRestants.length}`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

supprimerProduitsChers();
