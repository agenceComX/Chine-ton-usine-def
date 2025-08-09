// Composant de test Firebase pour diagnostiquer les erreurs de base de données
import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebaseClient';
import { productService } from '../services/productService';

const FirebaseTestComponent: React.FC = () => {
    const [status, setStatus] = useState<string>('🔄 Test en cours...');
    const [products, setProducts] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const addLog = (message: string) => {
        setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
        console.log(message);
    };

    useEffect(() => {
        testFirebaseConnection();
    }, []);

    const testFirebaseConnection = async () => {
        try {
            addLog('🔄 Démarrage du test Firebase...');
            setStatus('🔄 Test en cours...');
            setError(null);

            // Test 1: Connexion de base
            addLog('📡 Test de connexion à Firestore...');

            // Test 2: Lecture de la collection products
            addLog('📚 Test de lecture collection "products"...');
            const productsRef = collection(db, 'products');
            const snapshot = await getDocs(productsRef);

            addLog(`📦 Produits trouvés: ${snapshot.size}`);

            if (snapshot.size > 0) {
                const productsList: any[] = [];
                snapshot.docs.forEach((doc) => {
                    const data = doc.data();
                    productsList.push({
                        id: doc.id,
                        name: data.name || 'Sans nom',
                        isApproved: data.isApproved,
                        supplierName: data.supplierName || 'Inconnu',
                        createdAt: data.createdAt
                    });
                });
                setProducts(productsList);
                addLog('✅ Produits chargés avec succès');
            } else {
                addLog('📝 Collection vide - aucun produit trouvé');
            }

            // Test 3: Service productService
            addLog('🛠️ Test du service productService...');
            try {
                const approvedProducts = await productService.getAllApprovedProducts();
                addLog(`✅ Service OK - ${approvedProducts.length} produits approuvés`);
            } catch (serviceError: any) {
                addLog(`⚠️ Service productService: ${serviceError.message}`);
            }

            setStatus('✅ Tests terminés avec succès');
            addLog('🎉 Tous les tests Firebase réussis!');

        } catch (err: any) {
            const errorMessage = err.message || 'Erreur inconnue';
            setError(errorMessage);
            setStatus('❌ Erreur de connexion');

            addLog(`❌ Erreur: ${errorMessage}`);
            addLog(`🔍 Code d'erreur: ${err.code || 'inconnu'}`);

            // Diagnostics spécifiques
            if (err.code === 'permission-denied') {
                addLog('💡 Problème de permissions Firestore détecté');
                addLog('👉 Vérifiez les règles dans la console Firebase');
            } else if (err.code === 'unavailable') {
                addLog('💡 Problème de réseau ou Firebase indisponible');
            } else if (err.code === 'invalid-argument') {
                addLog('💡 Problème de configuration Firebase');
            }
        }
    };

    const retryTest = () => {
        setLogs([]);
        setProducts([]);
        setError(null);
        testFirebaseConnection();
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-gray-900">
                🔧 Diagnostic Firebase
            </h2>

            {/* Status */}
            <div className="mb-6 p-4 rounded-lg bg-gray-50">
                <h3 className="font-semibold text-lg mb-2">État de la connexion</h3>
                <p className="text-xl">{status}</p>
                {error && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
                        <p className="text-red-700 font-medium">❌ Erreur détectée:</p>
                        <p className="text-red-600">{error}</p>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="mb-6 flex gap-4">
                <button
                    onClick={retryTest}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    🔄 Relancer le test
                </button>
                <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                    🔁 Recharger la page
                </button>
            </div>

            {/* Produits trouvés */}
            {products.length > 0 && (
                <div className="mb-6">
                    <h3 className="font-semibold text-lg mb-3">📦 Produits dans Firebase ({products.length})</h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {products.map((product) => (
                            <div key={product.id} className="p-3 border rounded-lg bg-gray-50">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-medium">{product.name}</p>
                                        <p className="text-sm text-gray-600">Fournisseur: {product.supplierName}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs ${product.isApproved
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {product.isApproved ? '✅ Approuvé' : '⏳ En attente'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Logs */}
            <div className="mb-6">
                <h3 className="font-semibold text-lg mb-3">📋 Journal des tests</h3>
                <div className="max-h-40 overflow-y-auto bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm">
                    {logs.map((log, index) => (
                        <div key={index}>{log}</div>
                    ))}
                </div>
            </div>

            {/* Informations de configuration */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2 text-blue-900">ℹ️ Informations de configuration</h3>
                <div className="text-blue-800 text-sm space-y-1">
                    <p>📍 Project ID: chine-ton-usine-2c999</p>
                    <p>🗄️ Collection: products</p>
                    <p>🔧 Environment: {process.env.NODE_ENV || 'development'}</p>
                </div>
            </div>

            {/* Solutions suggérées */}
            {error && (
                <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h3 className="font-semibold text-lg mb-2 text-yellow-900">💡 Solutions suggérées</h3>
                    <div className="text-yellow-800 text-sm space-y-2">
                        <p>1. Vérifiez les règles Firestore dans la console Firebase</p>
                        <p>2. Assurez-vous que votre connexion internet fonctionne</p>
                        <p>3. Vérifiez que le projet Firebase est correctement configuré</p>
                        <p>4. Pour le développement, vous pouvez utiliser des règles ouvertes:</p>
                        <pre className="bg-yellow-100 p-2 rounded mt-2 text-xs">
                            {`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FirebaseTestComponent;
