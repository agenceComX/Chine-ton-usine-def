import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart } from 'lucide-react';
import { useProduct } from '../hooks/useProducts';
import { useLanguage } from '../context/LanguageContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCurrencyConversion } from '../hooks/useCurrencyConversion';

const ProductDetailPageB2BSimple: React.FC = () => {
    const { t } = useLanguage();
    const { id } = useParams<{ id: string }>();
    const { product, loading, error } = useProduct(id);
    const [quantity, setQuantity] = useState(1);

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

    // Conversion automatique des prix
    const basePriceCNY = product ? (
        typeof product.price === 'object' ? (product.price.cny || product.price.unitCny || 100) : product.price * 7.2
    ) : 100;

    const { formattedPrice } = useCurrencyConversion(basePriceCNY);
    const { formattedPrice: totalFormattedPrice } = useCurrencyConversion(basePriceCNY * quantity);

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
                {/* Bouton retour */}
                <div className="mb-6">
                    <Link
                        to="/products"
                        className="inline-flex items-center text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="mr-2" size={20} />
                        Retour aux produits
                    </Link>
                </div>

                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                        {/* Image du produit */}
                        <div className="space-y-4">
                            <div className="aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                                {product.images && product.images.length > 0 ? (
                                    <img
                                        src={typeof product.images[0] === 'string' ? product.images[0] : '/api/placeholder/400/400'}
                                        alt={productName}
                                        className="w-full h-full object-cover rounded-lg"
                                    />
                                ) : (
                                    <div className="text-gray-400 text-center">
                                        <p>Image non disponible</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Informations du produit */}
                        <div className="space-y-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                    {productName}
                                </h1>

                                <div className="mb-6">
                                    <div className="text-3xl font-bold text-blue-600 mb-2">
                                        {formattedPrice || `${basePriceCNY} CNY`}
                                        <span className="text-lg text-gray-500 ml-2">/unité</span>
                                    </div>
                                </div>

                                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                                    {productDescription}
                                </p>
                            </div>

                            {/* Prix unitaire */}
                            <div className="space-y-4">
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Prix unitaire:</span>
                                        <div className="text-2xl font-bold text-blue-600">
                                            {formattedPrice || `${basePriceCNY} CNY`}
                                        </div>
                                    </div>
                                </div>

                                {/* Boutons d'action */}
                                <div className="flex space-x-4">
                                    <button className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center">
                                        <ShoppingCart className="mr-2" size={20} />
                                        Ajouter au devis
                                    </button>
                                    <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center">
                                        <Heart size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Informations supplémentaires */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Quantité minimum</h3>
                        <p className="text-gray-600">{product.moq || 1} unités</p>
                    </div>
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Stock disponible</h3>
                        <p className="text-gray-600">{product.stock || 'N/A'} unités</p>
                    </div>
                    <div className="bg-white rounded-lg p-6 shadow">
                        <h3 className="font-semibold text-gray-900 mb-2">Fournisseur</h3>
                        <p className="text-gray-600">{product.supplier?.name || 'Non spécifié'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPageB2BSimple;
