const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, deleteDoc, doc, query } = require('firebase/firestore');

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

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function supprimerProduitsChers() {
  try {
    console.log('🎯 Suppression des produits > 10€ de Firebase...');
    console.log('💰 Limite: 10€ maximum');
    console.log('');

    // Récupérer tous les produits
    const produitsRef = collection(db, 'produits');
    const snapshot = await getDocs(query(produitsRef));

    console.log(`📦 Total produits avant suppression: ${snapshot.size}`);

    // Analyser et catégoriser les produits
    const produitsAGarder = [];
    const produitsASupprimer = [];

    snapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();
      const produit = {
        id: docSnapshot.id,
        nom: data.nom,
        prix: data.prix || 0,
        categorie: data.categorie || 'sans-catégorie'
      };

      if (produit.prix <= 10) {
        produitsAGarder.push(produit);
      } else {
        produitsASupprimer.push(produit);
      }
    });

    console.log('\n📊 Analyse des prix:');
    console.log(`  ✅ Produits à GARDER (≤ 10€): ${produitsAGarder.length}`);
    console.log(`  🗑️ Produits à SUPPRIMER (> 10€): ${produitsASupprimer.length}`);

    // Afficher les produits à garder
    if (produitsAGarder.length > 0) {
      console.log('\n💚 Produits qui restent (≤ 10€):');
      produitsAGarder.forEach(produit => {
        console.log(`  • ${produit.nom} - ${produit.prix}€ (${produit.categorie})`);
      });
    }

    // Afficher les produits à supprimer
    if (produitsASupprimer.length > 0) {
      console.log('\n🗑️ Produits à supprimer (> 10€):');
      produitsASupprimer.forEach(produit => {
        console.log(`  • ${produit.nom} - ${produit.prix}€ (${produit.categorie})`);
      });

      console.log('\n🔥 Suppression en cours...');

      // Supprimer les produits chers
      for (const produit of produitsASupprimer) {
        await deleteDoc(doc(db, 'produits', produit.id));
        console.log(`  ❌ "${produit.nom}" supprimé (${produit.prix}€)`);
      }
    }

    // Vérification finale
    const finalSnapshot = await getDocs(query(produitsRef));
    console.log(`\n✅ Suppression terminée !`);
    console.log(`📦 Produits restants: ${finalSnapshot.size}`);

    // Statistiques finales
    if (finalSnapshot.size > 0) {
      console.log('\n📈 Catalogue final:');
      const categoriesFinales = {};
      let valeurTotale = 0;

      finalSnapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        const cat = data.categorie || 'sans-catégorie';
        categoriesFinales[cat] = (categoriesFinales[cat] || 0) + 1;
        valeurTotale += data.prix || 0;
      });

      Object.entries(categoriesFinales).forEach(([cat, count]) => {
        console.log(`  📂 ${cat}: ${count} produit(s)`);
      });

      console.log(`\n💰 Valeur totale restante: ${new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(valeurTotale)}`);

      if (finalSnapshot.size > 0) {
        console.log(`💰 Prix moyen: ${new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: 'EUR'
        }).format(valeurTotale / finalSnapshot.size)}`);
      }
    } else {
      console.log('⚠️ Aucun produit ne reste dans le catalogue !');
      console.log('💡 Tous les produits étaient > 10€');
    }

    console.log('\n🎯 Le carrousel affichera maintenant seulement les produits ≤ 10€');

  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error);
  }
}

// Exécuter la suppression
supprimerProduitsChers();
