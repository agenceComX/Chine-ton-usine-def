import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, TrendingUp, TrendingDown, Star, ShoppingCart, Eye } from 'lucide-react';

interface Product {
    id: string;
    nom: string;
    prix: number;
    image?: string;
    categorie: string;
    fournisseur?: string;
    evaluation?: number;
    delaiLivraison?: string;
    quantiteMin?: number;
    specifications?: { [key: string]: string };
    stock?: number;
}

interface ProductComparatorProps {
    isOpen: boolean;
    onClose: () => void;
    initialProducts?: Product[];
}

const ProductComparator: React.FC<ProductComparatorProps> = ({
    isOpen,
    onClose,
    initialProducts = []
}) => {
    const [compareProducts, setCompareProducts] = useState<Product[]>(initialProducts);
    const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showProductSearch, setShowProductSearch] = useState(false);

    // Simulation de produits disponibles
    useEffect(() => {
        setAvailableProducts([
            {
                id: '1',
                nom: 'iPhone 14 Pro',
                prix: 899,
                categorie: 'Électronique',
                fournisseur: 'TechSupply Co.',
                evaluation: 4.8,
                delaiLivraison: '5-7 jours',
                quantiteMin: 10,
                stock: 150,
                specifications: {
                    'Écran': '6.1 pouces',
                    'RAM': '6GB',
                    'Stockage': '128GB',
                    'Caméra': '48MP'
                }
            },
            {
                id: '2',
                nom: 'Samsung Galaxy S23',
                prix: 799,
                categorie: 'Électronique',
                fournisseur: 'Samsung Direct',
                evaluation: 4.6,
                delaiLivraison: '3-5 jours',
                quantiteMin: 15,
                stock: 200,
                specifications: {
                    'Écran': '6.1 pouces',
                    'RAM': '8GB',
                    'Stockage': '256GB',
                    'Caméra': '50MP'
                }
            },
            {
                id: '3',
                nom: 'Google Pixel 7',
                prix: 599,
                categorie: 'Électronique',
                fournisseur: 'Google Store',
                evaluation: 4.5,
                delaiLivraison: '7-10 jours',
                quantiteMin: 5,
                stock: 80,
                specifications: {
                    'Écran': '6.3 pouces',
                    'RAM': '8GB',
                    'Stockage': '128GB',
                    'Caméra': '50MP'
                }
            }
        ]);
    }, []);

    const addProductToCompare = (product: Product) => {
        if (compareProducts.length < 4 && !compareProducts.find(p => p.id === product.id)) {
            setCompareProducts([...compareProducts, product]);
        }
    };

    const removeProductFromCompare = (productId: string) => {
        setCompareProducts(compareProducts.filter(p => p.id !== productId));
    };

    const filteredProducts = availableProducts.filter(product =>
        product.nom.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !compareProducts.find(p => p.id === product.id)
    );

    const getBestPrice = () => {
        if (compareProducts.length === 0) return null;
        return Math.min(...compareProducts.map(p => p.prix));
    };

    const getBestRating = () => {
        if (compareProducts.length === 0) return null;
        return Math.max(...compareProducts.map(p => p.evaluation || 0));
    };

    const getFastestDelivery = () => {
        if (compareProducts.length === 0) return null;
        const deliveryDays = compareProducts.map(p => {
            const match = p.delaiLivraison?.match(/(\d+)/);
            return match ? parseInt(match[1]) : 999;
        });
        return Math.min(...deliveryDays);
    };

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">🔍 Comparateur de Produits</h2>
                            <p className="text-blue-100 mt-1">Comparez jusqu'à 4 produits côte à côte</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-full transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                    {/* Statistiques rapides */}
                    {compareProducts.length > 1 && (
                        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                <div className="text-green-600 font-semibold">💰 Meilleur Prix</div>
                                <div className="text-2xl font-bold text-green-800">{getBestPrice()}€</div>
                            </div>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                                <div className="text-yellow-600 font-semibold">⭐ Meilleure Note</div>
                                <div className="text-2xl font-bold text-yellow-800">{getBestRating()}/5</div>
                            </div>
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                                <div className="text-blue-600 font-semibold">🚚 Livraison Rapide</div>
                                <div className="text-2xl font-bold text-blue-800">{getFastestDelivery()} jours</div>
                            </div>
                        </div>
                    )}

                    {/* Zone de produits à comparer */}
                    {compareProducts.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-6xl mb-4">📱</div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                Aucun produit sélectionné
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Ajoutez des produits pour commencer la comparaison
                            </p>
                            <button
                                onClick={() => setShowProductSearch(true)}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto"
                            >
                                <Plus className="w-5 h-5" />
                                Ajouter un produit
                            </button>
                        </div>
                    ) : (
                        <div>
                            {/* Bouton d'ajout si moins de 4 produits */}
                            {compareProducts.length < 4 && (
                                <div className="mb-6 text-center">
                                    <button
                                        onClick={() => setShowProductSearch(true)}
                                        className="px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center gap-2 mx-auto"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Ajouter un produit ({compareProducts.length}/4)
                                    </button>
                                </div>
                            )}

                            {/* Tableau de comparaison */}
                            <div className="overflow-x-auto">
                                <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <td className="p-4 font-semibold text-gray-700 border-r border-gray-200">
                                                Caractéristiques
                                            </td>
                                            {compareProducts.map((product) => (
                                                <td key={product.id} className="p-4 text-center border-r border-gray-200 last:border-r-0">
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => removeProductFromCompare(product.id)}
                                                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors"
                                                        >
                                                            ×
                                                        </button>
                                                        <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
                                                            📱
                                                        </div>
                                                        <div className="font-semibold text-sm">{product.nom}</div>
                                                    </div>
                                                </td>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Prix */}
                                        <tr className="border-t border-gray-200">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">💰 Prix</td>
                                            {compareProducts.map((product) => {
                                                const isBestPrice = product.prix === getBestPrice();
                                                return (
                                                    <td key={product.id} className={`p-4 text-center border-r border-gray-200 last:border-r-0 ${isBestPrice ? 'bg-green-50 text-green-800 font-bold' : ''}`}>
                                                        {product.prix}€
                                                        {isBestPrice && <span className="ml-1">🏆</span>}
                                                    </td>
                                                );
                                            })}
                                        </tr>

                                        {/* Évaluation */}
                                        <tr className="border-t border-gray-200">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">⭐ Évaluation</td>
                                            {compareProducts.map((product) => {
                                                const isBestRating = product.evaluation === getBestRating();
                                                return (
                                                    <td key={product.id} className={`p-4 text-center border-r border-gray-200 last:border-r-0 ${isBestRating ? 'bg-yellow-50 text-yellow-800 font-bold' : ''}`}>
                                                        {product.evaluation}/5
                                                        {isBestRating && <span className="ml-1">🏆</span>}
                                                    </td>
                                                );
                                            })}
                                        </tr>

                                        {/* Fournisseur */}
                                        <tr className="border-t border-gray-200">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">🏢 Fournisseur</td>
                                            {compareProducts.map((product) => (
                                                <td key={product.id} className="p-4 text-center text-sm border-r border-gray-200 last:border-r-0">
                                                    {product.fournisseur}
                                                </td>
                                            ))}
                                        </tr>

                                        {/* Délai de livraison */}
                                        <tr className="border-t border-gray-200">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">🚚 Livraison</td>
                                            {compareProducts.map((product) => (
                                                <td key={product.id} className="p-4 text-center text-sm border-r border-gray-200 last:border-r-0">
                                                    {product.delaiLivraison}
                                                </td>
                                            ))}
                                        </tr>

                                        {/* Stock */}
                                        <tr className="border-t border-gray-200">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">📦 Stock</td>
                                            {compareProducts.map((product) => (
                                                <td key={product.id} className="p-4 text-center text-sm border-r border-gray-200 last:border-r-0">
                                                    <span className={`px-2 py-1 rounded-full text-xs ${product.stock && product.stock > 100 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                        {product.stock} unités
                                                    </span>
                                                </td>
                                            ))}
                                        </tr>

                                        {/* Actions */}
                                        <tr className="border-t border-gray-200 bg-gray-50">
                                            <td className="p-4 font-medium text-gray-700 border-r border-gray-200">🛒 Actions</td>
                                            {compareProducts.map((product) => (
                                                <td key={product.id} className="p-4 text-center border-r border-gray-200 last:border-r-0">
                                                    <div className="space-y-2">
                                                        <button className="w-full px-3 py-2 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors flex items-center justify-center gap-1">
                                                            <ShoppingCart className="w-3 h-3" />
                                                            Ajouter au panier
                                                        </button>
                                                        <button className="w-full px-3 py-2 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50 transition-colors flex items-center justify-center gap-1">
                                                            <Eye className="w-3 h-3" />
                                                            Voir détails
                                                        </button>
                                                    </div>
                                                </td>
                                            ))}
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Modal de recherche de produits */}
                    <AnimatePresence>
                        {showProductSearch && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4"
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
                                >
                                    <div className="p-6 border-b border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-semibold">Ajouter un produit</h3>
                                            <button
                                                onClick={() => setShowProductSearch(false)}
                                                className="p-1 hover:bg-gray-100 rounded"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Rechercher un produit..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="p-6 overflow-y-auto max-h-96">
                                        <div className="space-y-3">
                                            {filteredProducts.map((product) => (
                                                <div
                                                    key={product.id}
                                                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                                            📱
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">{product.nom}</div>
                                                            <div className="text-sm text-gray-500">{product.prix}€ • {product.fournisseur}</div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            addProductToCompare(product);
                                                            setShowProductSearch(false);
                                                            setSearchTerm('');
                                                        }}
                                                        className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                                                    >
                                                        Ajouter
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default ProductComparator;
