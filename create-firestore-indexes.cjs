#!/usr/bin/env node

const { exec } = require('child_process');

console.log('🔧 CRÉATION DES INDEX FIRESTORE MANQUANTS');
console.log('='.repeat(50));
console.log('');

// Index requis selon les erreurs de la console
const indexes = [
    {
        collection: 'products',
        fields: ['supplierId', 'createdAt', '__name__'],
        url: 'https://console.firebase.google.com/v1/r/project/chine-ton-usine-2c999/firestore/indexes?create_composite=ClZwcm9qZWN0cy9jaGluZS10b24tdXNpbmUtMmM5OTkvZGF0YWJhc2VzLyhkZWZhdWx0KS9jb2xsZWN0aW9uR3JvdXBzL3Byb2R1Y3RzL2luZGV4ZXMvXxABGg4KCnN1cHBsaWVySWQQARoNCgljcmVhdGVkQXQQAhoMCghfX25hbWVfXxAC'
    },
    {
        collection: 'products',
        fields: ['isActive', 'isApproved', 'createdAt', '__name__'],
        url: 'https://console.firebase.google.com/v1/r/project/chine-ton-usine-2c999/firestore/indexes?create_composite=ClZwcm9qZWN0cy9jaGluZS10b24tdXNpbmUtMmM5OTkvZGF0YWJhc2VzLyhkZWZhdWx0KS9jb2xsZWN0aW9uR3JvdXBzL3Byb2R1Y3RzL2luZGV4ZXMvXxABGgwKCGlzQWN0aXZlEAEaDgoKaXNBcHByb3ZlZBABGg0KCWNyZWF0ZWRBdBACGgwKCF9fbmFtZV9fEAI'
    }
];

function createIndexes() {
    console.log('📊 INDEX FIRESTORE REQUIS:');
    console.log('='.repeat(35));

    indexes.forEach((index, i) => {
        console.log(`\n${i + 1}. Collection: ${index.collection}`);
        console.log(`   Champs: ${index.fields.join(', ')}`);
        console.log(`   URL: ${index.url}`);
    });

    console.log('\n');
    console.log('🚀 INSTRUCTIONS POUR CRÉER LES INDEX:');
    console.log('='.repeat(45));
    console.log('');
    console.log('1. Cliquez sur les liens URL ci-dessus');
    console.log('2. Connectez-vous à Firebase Console si nécessaire');
    console.log('3. Cliquez sur "Créer l\'index" pour chaque URL');
    console.log('4. Attendez que les index soient créés (quelques minutes)');
    console.log('5. Relancez votre application React');
    console.log('');

    console.log('⚡ ALTERNATIVE AUTOMATIQUE:');
    console.log('='.repeat(30));
    console.log('Si vous avez Firebase CLI installé:');
    console.log('');
    console.log('1. firebase login');
    console.log('2. firebase use chine-ton-usine-2c999');
    console.log('3. Ajoutez ces index dans firestore.indexes.json:');
    console.log('');

    const firestoreIndexes = {
        indexes: [
            {
                collectionGroup: "products",
                queryScope: "COLLECTION",
                fields: [
                    {
                        fieldPath: "supplierId",
                        order: "ASCENDING"
                    },
                    {
                        fieldPath: "createdAt",
                        order: "DESCENDING"
                    },
                    {
                        fieldPath: "__name__",
                        order: "DESCENDING"
                    }
                ]
            },
            {
                collectionGroup: "products",
                queryScope: "COLLECTION",
                fields: [
                    {
                        fieldPath: "isActive",
                        order: "ASCENDING"
                    },
                    {
                        fieldPath: "isApproved",
                        order: "ASCENDING"
                    },
                    {
                        fieldPath: "createdAt",
                        order: "DESCENDING"
                    },
                    {
                        fieldPath: "__name__",
                        order: "DESCENDING"
                    }
                ]
            }
        ]
    };

    console.log(JSON.stringify(firestoreIndexes, null, 2));
    console.log('');
    console.log('4. firebase deploy --only firestore:indexes');
    console.log('');

    console.log('✅ APRÈS CRÉATION DES INDEX:');
    console.log('='.repeat(35));
    console.log('✅ Les requêtes Firestore fonctionneront');
    console.log('✅ Les erreurs "index required" disparaîtront');
    console.log('✅ Le dashboard fournisseur se chargera correctement');
    console.log('✅ Les produits s\'afficheront sans erreur');
    console.log('');

    console.log('⏰ DÉLAI D\'ACTIVATION:');
    console.log('='.repeat(25));
    console.log('Les index peuvent prendre 5-10 minutes à être créés.');
    console.log('Soyez patient avant de tester à nouveau.');
}

createIndexes();
