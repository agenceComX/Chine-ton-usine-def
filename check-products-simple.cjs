const admin = require('firebase-admin');

try {
  admin.initializeApp();
} catch (error) {
  console.log('Firebase déjà initialisé');
}

const db = admin.firestore();

async function verifierProduits() {
  try {
    const snapshot = await db.collection('produits').get();
    console.log(`📦 Total produits: ${snapshot.size}`);

    let cheers = [];
    let abordables = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const prix = data.prix || 0;

      if (prix > 10) {
        cheers.push({ nom: data.nom, prix });
      } else {
        abordables.push({ nom: data.nom, prix });
      }
    });

    console.log(`💰 Produits > 10€: ${cheers.length}`);
    cheers.forEach(p => console.log(`  - ${p.nom}: ${p.prix}€`));

    console.log(`✅ Produits ≤ 10€: ${abordables.length}`);
    abordables.forEach(p => console.log(`  - ${p.nom}: ${p.prix}€`));

  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

verifierProduits();
