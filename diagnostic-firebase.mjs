import { collection, getDocs, doc, getDoc, query, limit } from 'firebase/firestore';
import { db } from './src/lib/firebaseClient.js';

console.log('🔍 Diagnostic Firebase - Chine Ton Usine');
console.log('=====================================\n');

async function diagnosticFirebase() {
    try {
        // 1. Test de connexion basique
        console.log('1️⃣ Test de connexion à Firestore...');
        const testRef = doc(db, 'test', 'connection');
        await getDoc(testRef);
        console.log('✅ Connexion Firestore établie\n');

        // 2. Vérification de la collection produits
        console.log('2️⃣ Vérification de la collection "produits"...');
        const produitsSnapshot = await getDocs(query(collection(db, 'produits'), limit(5)));
        console.log(`📦 ${produitsSnapshot.size} produits trouvés`);

        if (produitsSnapshot.size > 0) {
            console.log('📋 Aperçu des produits:');
            produitsSnapshot.forEach((doc, index) => {
                const data = doc.data();
                console.log(`   ${index + 1}. ${data.nom} - ${data.prix}€ (${data.categorie || 'Sans catégorie'})`);
            });
        } else {
            console.log('⚠️ Aucun produit trouvé dans la collection');
        }
        console.log('');

        // 3. Vérification des catégories
        console.log('3️⃣ Analyse des catégories de produits...');
        const tousProduitsSnapshot = await getDocs(collection(db, 'produits'));
        const categories = new Map();

        tousProduitsSnapshot.forEach(doc => {
            const data = doc.data();
            const categorie = data.categorie || 'Sans catégorie';
            categories.set(categorie, (categories.get(categorie) || 0) + 1);
        });

        if (categories.size > 0) {
            console.log('📊 Répartition par catégories:');
            categories.forEach((count, categorie) => {
                console.log(`   • ${categorie}: ${count} produit(s)`);
            });
        }
        console.log('');

        // 4. Vérification des champs requis
        console.log('4️⃣ Vérification de la structure des données...');
        const champsRequis = ['nom', 'prix', 'image', 'categorie', 'description'];
        let produitsValides = 0;
        let erreursStructure = [];

        tousProduitsSnapshot.forEach(doc => {
            const data = doc.data();
            const champsManquants = champsRequis.filter(champ => !data[champ]);

            if (champsManquants.length === 0) {
                produitsValides++;
            } else {
                erreursStructure.push({
                    id: doc.id,
                    nom: data.nom || 'Nom manquant',
                    champsManquants
                });
            }
        });

        console.log(`✅ ${produitsValides}/${tousProduitsSnapshot.size} produits ont une structure valide`);

        if (erreursStructure.length > 0) {
            console.log('⚠️ Produits avec des champs manquants:');
            erreursStructure.slice(0, 3).forEach(erreur => {
                console.log(`   • ${erreur.nom} (${erreur.id}): ${erreur.champsManquants.join(', ')}`);
            });
            if (erreursStructure.length > 3) {
                console.log(`   ... et ${erreursStructure.length - 3} autres`);
            }
        }
        console.log('');

        // 5. Test de performance
        console.log('5️⃣ Test de performance...');
        const startTime = Date.now();
        await getDocs(query(collection(db, 'produits'), limit(10)));
        const endTime = Date.now();
        const tempsReponse = endTime - startTime;

        console.log(`⏱️ Temps de réponse: ${tempsReponse}ms`);
        if (tempsReponse < 1000) {
            console.log('✅ Performance excellente');
        } else if (tempsReponse < 3000) {
            console.log('⚠️ Performance correcte');
        } else {
            console.log('❌ Performance dégradée');
        }
        console.log('');

        // 6. Résumé
        console.log('📋 RÉSUMÉ DU DIAGNOSTIC');
        console.log('=======================');
        console.log(`✅ Connexion: OK`);
        console.log(`📦 Produits: ${tousProduitsSnapshot.size} total`);
        console.log(`📊 Catégories: ${categories.size} différentes`);
        console.log(`✅ Structure valide: ${Math.round((produitsValides / tousProduitsSnapshot.size) * 100)}%`);
        console.log(`⏱️ Performance: ${tempsReponse}ms`);

        if (tousProduitsSnapshot.size === 0) {
            console.log('\n🚨 PROBLÈME DÉTECTÉ: Aucun produit dans la base de données');
            console.log('💡 Solution: Exécutez le script fix-firebase-products.ts');
        } else if (erreursStructure.length > 0) {
            console.log('\n⚠️ ATTENTION: Certains produits ont des données incomplètes');
            console.log('💡 Solution: Nettoyez et réimportez les données');
        } else {
            console.log('\n🎉 Tout semble fonctionner correctement !');
        }

    } catch (error) {
        console.error('❌ Erreur lors du diagnostic:', error);
        console.log('\n🚨 PROBLÈME DE CONNEXION DÉTECTÉ');
        console.log('💡 Solutions possibles:');
        console.log('   1. Vérifiez votre connexion Internet');
        console.log('   2. Vérifiez la configuration Firebase dans firebaseClient.ts');
        console.log('   3. Vérifiez les règles de sécurité Firestore');
        console.log('   4. Vérifiez que le projet Firebase est actif');
    }
}

// Exécuter le diagnostic
diagnosticFirebase();
