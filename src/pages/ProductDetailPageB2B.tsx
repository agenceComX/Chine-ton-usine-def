import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart, Plus, Minus } from 'lucide-react';
import { useProduct } from '../hooks/useProducts';
import { useLanguage } from '../context/LanguageContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatProductPrice, getStandardizedPrice } from '../utils/priceUtils';
import { quoteService } from '../services/quoteService';
import { useAuth } from '../context/AuthContext';
import AuthDebugInfo from '../components/AuthDebugInfo';

const ProductDetailPageB2B: React.FC = () => {
    const { t } = useLanguage();
    const { id } = useParams<{ id: string }>();
    const { product, loading, error } = useProduct(id);
    const { user } = useAuth();
    const [quantity, setQuantity] = useState(100);
    const [isAddingToQuote, setIsAddingToQuote] = useState(false);
    const [quoteMessage, setQuoteMessage] = useState<string | null>(null);
    const [isQuantityAnimating, setIsQuantityAnimating] = useState(false);

    // Helper function pour gérer la traduction des noms de produits
    const getProductName = (name: any) => {
        if (typeof name === 'string') {
            return name;
        }
        if (typeof name === 'object' && name) {
            return name.fr || name.en || name.ar || Object.values(name)[0] || 'Produit';
        }
        return 'Produit';
    };

    // Calcul standardisé des prix
    const unitPrice = getStandardizedPrice(product?.price);
    const formattedPrice = formatProductPrice(product?.price);
    const totalPrice = `${(unitPrice * quantity).toFixed(2)}€`;

    // Gestion de la quantité avec animations
    const handleQuantityChange = (newQuantity: number) => {
        if (newQuantity >= 100 && newQuantity <= 999) {
            setIsQuantityAnimating(true);
            setQuantity(newQuantity);
            setTimeout(() => setIsQuantityAnimating(false), 200);
        }
    };

    const incrementQuantity = () => handleQuantityChange(quantity + 1);
    const decrementQuantity = () => handleQuantityChange(quantity - 1);

    // Fonction pour ajouter au devis
    const handleAddToQuote = async () => {
        console.log('🛒 [DEBUT] Tentative d\'ajout au devis...');
        console.log('👤 [USER] Utilisateur:', user);
        console.log('📦 [PRODUCT] Produit:', product);

        if (!user) {
            console.log('❌ [ERROR] Aucun utilisateur connecté');
            setQuoteMessage('Veuillez vous connecter pour ajouter au devis');
            return;
        }

        if (!product) {
            console.log('❌ [ERROR] Aucun produit trouvé');
            setQuoteMessage('Erreur : produit non trouvé');
            return;
        }

        setIsAddingToQuote(true);
        setQuoteMessage(null);

        try {
            const userId = user.uid || user.id;
            console.log('🔑 [USERID] UserID utilisé:', userId);

            const request = {
                productId: product.id,
                productName: getProductName(product.name),
                quantity: quantity,
                unitPrice: unitPrice,
                supplierName: typeof product.supplier === 'object' ? product.supplier.name : (product.supplier || 'Fournisseur inconnu'),
                supplierId: typeof product.supplier === 'object' ? product.supplier.id : (product.supplier || 'unknown'),
                image: product.image || '',
                category: product.category
            };

            console.log('📋 [REQUEST] Données de la requête:', request);
            console.log('🔗 [API] Appel de quoteService.addToQuote...');

            const response = await quoteService.addToQuote(userId, request);

            console.log('✅ [RESPONSE] Réponse du service:', response);

            if (response.success) {
                console.log('🎉 [SUCCESS] Produit ajouté avec succès');
                setQuoteMessage('Produit ajouté au devis avec succès !');
                setQuantity(100);

                // Notifier le dashboard de la mise à jour
                console.log('📢 [NOTIFY] Notification du dashboard...');
                window.dispatchEvent(new CustomEvent('quoteUpdated', {
                    detail: {
                        action: 'add',
                        productId: request.productId,
                        productName: request.productName,
                        userId: userId
                    }
                }));

                // Optionnel: Mettre à jour le localStorage pour persistance
                localStorage.setItem('lastQuoteUpdate', Date.now().toString());

            } else {
                console.log('❌ [FAILED] Échec de l\'ajout:', response.message);
                setQuoteMessage(response.message || 'Erreur lors de l\'ajout au devis');
            }
        } catch (error) {
            console.error('💥 [EXCEPTION] Erreur lors de l\'ajout au devis:', error);
            console.error('🔍 [DETAILS] Détails:', {
                message: error instanceof Error ? error.message : String(error),
                stack: error instanceof Error ? error.stack : undefined
            });
            setQuoteMessage('Erreur lors de l\'ajout au devis');
        } finally {
            setIsAddingToQuote(false);
            console.log('🏁 [FIN] handleAddToQuote terminé');
        }
    };

    // Fonction de test directe
    const handleTestAddToQuote = async () => {
        if (!user) {
            setQuoteMessage('TEST: Utilisateur non connecté');
            return;
        }

        try {
            const userId = user.uid || user.id;
            const testRequest = {
                productId: 'test-product-page-' + Date.now(),
                productName: 'Produit de test depuis page produit',
                quantity: 1,
                unitPrice: 99.99,
                supplierName: 'Fournisseur Test Page',
                supplierId: 'supplier-test-page',
                image: '',
                category: 'Test'
            };

            const response = await quoteService.addToQuote(userId, testRequest);

            if (response.success) {
                setQuoteMessage('TEST: Produit de test ajouté avec succès !');
            } else {
                setQuoteMessage('TEST: ' + (response.message || 'Erreur'));
            }
        } catch (error) {
            console.error('TEST: Erreur:', error);
            setQuoteMessage('TEST: Erreur lors du test');
        }
    };

    // Effacer le message après 5 secondes
    useEffect(() => {
        if (quoteMessage) {
            const timer = setTimeout(() => {
                setQuoteMessage(null);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [quoteMessage]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Erreur</h2>
                    <p className="text-gray-600 mb-4">{error || 'Produit non trouvé'}</p>
                    <Link to="/products" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                        Retour aux produits
                    </Link>
                </div>
            </div>
        );
    }

    const productName = getProductName(product.name);
    const productDescription = getProductName(product.description);

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <Link
                        to="/products"
                        className="inline-flex items-center text-blue-600 hover:text-blue-500"
                    >
                        <ArrowLeft className="mr-2" size={20} />
                        Retour aux produits
                    </Link>
                </div>

                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                        <div className="space-y-4">
                            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                                <img
                                    src={product.image || '/placeholder-product.jpg'}
                                    alt={productName}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">{productName}</h1>
                                <p className="text-gray-600">{productDescription}</p>
                            </div>

                            <div className="border-l-4 border-blue-500 pl-4">
                                <div className="text-3xl font-bold text-blue-600">
                                    {formattedPrice}
                                </div>
                                <div className="text-sm text-gray-500">Prix unitaire</div>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Prix unitaire:</span>
                                    <div className="text-2xl font-bold text-blue-600">
                                        {formattedPrice}
                                    </div>
                                </div>
                            </div>

                            {quoteMessage && (
                                <div className={`mb-4 p-3 rounded-lg ${quoteMessage.includes('succès') ?
                                    'bg-green-100 text-green-800' :
                                    'bg-red-100 text-red-800'
                                    }`}>
                                    {quoteMessage}
                                </div>
                            )}

                            {/* Sélecteur de quantité créatif */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Quantité
                                    </h3>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        Total: <span className="font-bold text-blue-600 dark:text-blue-400">{totalPrice}</span>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    {/* Bouton Moins */}
                                    <button
                                        onClick={decrementQuantity}
                                        disabled={quantity <= 100}
                                        className="group relative w-12 h-12 rounded-full bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                                    >
                                        <Minus className="w-5 h-5 text-blue-600 dark:text-blue-400 absolute inset-0 m-auto transition-transform group-hover:scale-110" />
                                    </button>

                                    {/* Affichage de la quantité avec animation */}
                                    <div className="flex-1 mx-4">
                                        <div className="relative bg-white dark:bg-gray-800 rounded-xl border-2 border-blue-200 dark:border-blue-700 p-4 shadow-inner">
                                            <div className="text-center">
                                                <div className={`text-3xl font-bold text-blue-600 dark:text-blue-400 transition-all duration-200 ${isQuantityAnimating ? 'scale-110 text-blue-700 dark:text-blue-300' : 'scale-100'
                                                    }`}>
                                                    {quantity}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    {quantity === 100 ? 'unité minimum' : 'unités'}
                                                </div>
                                            </div>

                                            {/* Indicateur de progression visuel */}
                                            <div className="mt-3 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ease-out"
                                                    style={{ width: `${Math.min(((quantity - 100) / 899) * 100, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bouton Plus */}
                                    <button
                                        onClick={incrementQuantity}
                                        disabled={quantity >= 999}
                                        className="group relative w-12 h-12 rounded-full bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                                    >
                                        <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400 absolute inset-0 m-auto transition-transform group-hover:scale-110" />
                                    </button>
                                </div>

                                {/* Boutons de quantité rapide */}
                                <div className="flex space-x-2 mt-4">
                                    {[100, 250, 500, 1000].map((quickQuantity) => (
                                        <button
                                            key={quickQuantity}
                                            onClick={() => handleQuantityChange(quickQuantity)}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 ${quantity === quickQuantity
                                                ? 'bg-blue-600 text-white shadow-lg'
                                                : 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30'
                                                }`}
                                        >
                                            {quickQuantity}
                                        </button>
                                    ))}
                                </div>

                                {/* Slider pour grandes quantités */}
                                <div className="mt-4">
                                    <input
                                        type="range"
                                        min="100"
                                        max="999"
                                        value={quantity}
                                        onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
                                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider-thumb"
                                        style={{
                                            background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${((quantity - 100) / 899) * 100}%, #E5E7EB ${((quantity - 100) / 899) * 100}%, #E5E7EB 100%)`
                                        }}
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        <span>100</span>
                                        <span>999+</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex space-x-4">
                                <button
                                    onClick={handleAddToQuote}
                                    disabled={isAddingToQuote}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50"
                                >
                                    <ShoppingCart className="mr-2" size={20} />
                                    {isAddingToQuote ? 'Ajout en cours...' : 'Ajouter au devis'}
                                </button>

                                {process.env.NODE_ENV === 'development' && (
                                    <button
                                        onClick={handleTestAddToQuote}
                                        className="px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors text-sm"
                                    >
                                        🧪 Test
                                    </button>
                                )}

                                <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                                    <Heart size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Quantité minimum</h3>
                        <p className="text-gray-600">100 unités</p>
                    </div>
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Stock disponible</h3>
                        <p className="text-gray-600">{(product as any)?.stock || 'N/A'} unités</p>
                    </div>
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Fournisseur</h3>
                        <p className="text-gray-600">{product?.supplier?.name || 'Non spécifié'}</p>
                    </div>
                </div>
            </div>
            <AuthDebugInfo />

            {/* CSS pour le slider personnalisé */}
            <style dangerouslySetInnerHTML={{
                __html: `
                    .quantity-slider::-webkit-slider-thumb {
                        appearance: none;
                        width: 24px;
                        height: 24px;
                        background: linear-gradient(135deg, #3B82F6, #1D4ED8);
                        border-radius: 50%;
                        cursor: pointer;
                        border: 3px solid white;
                        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
                        transition: all 0.2s ease;
                    }
                    
                    .quantity-slider::-webkit-slider-thumb:hover {
                        transform: scale(1.1);
                        box-shadow: 0 6px 16px rgba(59, 130, 246, 0.6);
                    }
                    
                    .quantity-slider::-moz-range-thumb {
                        width: 24px;
                        height: 24px;
                        background: linear-gradient(135deg, #3B82F6, #1D4ED8);
                        border-radius: 50%;
                        cursor: pointer;
                        border: 3px solid white;
                        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
                        transition: all 0.2s ease;
                    }
                    
                    .quantity-slider::-moz-range-thumb:hover {
                        transform: scale(1.1);
                        box-shadow: 0 6px 16px rgba(59, 130, 246, 0.6);
                    }
                `
            }} />
        </div>
    );
};

export default ProductDetailPageB2B;
