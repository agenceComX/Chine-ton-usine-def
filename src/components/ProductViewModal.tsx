import React from 'react';
import { X, ShoppingCart, Heart, Star, Share2, Eye } from 'lucide-react';
import { FirebaseProduct } from '../hooks/useFirebaseProducts';
import { useCartStore } from '../store/useCartStore';

interface ProductViewModalProps {
    product: FirebaseProduct | null;
    isOpen: boolean;
    onClose: () => void;
}

const ProductViewModal: React.FC<ProductViewModalProps> = ({ product, isOpen, onClose }) => {
    const { addItem } = useCartStore();

    if (!isOpen || !product) return null;

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(price);
    };

    const handleAddToCart = () => {
        addItem({
            id: product.id,
            name: product.nom || 'Produit',
            price: product.prix || 0,
            image: product.image || '',
            category: product.categorie,
            description: product.description
        });
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: product.nom,
                text: `Découvrez ce produit: ${product.nom}`,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Lien copié dans le presse-papiers !');
        }
    };

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/80 z-50 transition-opacity duration-300 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                        <div className="flex items-center gap-3">
                            <Eye className="w-6 h-6 text-blue-600" />
                            <h2 className="text-2xl font-bold text-gray-900 truncate pr-4">
                                {product.nom || 'Produit'}
                            </h2>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleShare}
                                className="p-2 hover:bg-white/50 rounded-full transition-colors"
                                title="Partager"
                            >
                                <Share2 className="w-5 h-5 text-gray-600" />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white/50 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col md:flex-row max-h-[70vh] overflow-y-auto">
                        {/* Image */}
                        <div className="md:w-1/2 p-6">
                            <div className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 shadow-inner">
                                <img
                                    src={product.image || '/placeholder-product.jpg'}
                                    alt={product.nom || 'Produit'}
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=600&fit=crop&auto=format';
                                    }}
                                />
                            </div>
                        </div>

                        {/* Details */}
                        <div className="md:w-1/2 p-6 space-y-6">
                            {/* Category */}
                            {product.categorie && (
                                <div className="inline-block px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 text-sm font-medium rounded-full border border-blue-200">
                                    {product.categorie}
                                </div>
                            )}

                            {/* Price */}
                            <div className="space-y-2">
                                <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                    {formatPrice(product.prix || 0)}
                                </div>
                            </div>

                            {/* Rating */}
                            {product.rating && (
                                <div className="flex items-center gap-2">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`w-5 h-5 ${i < Math.floor(product.rating!)
                                                        ? 'text-yellow-400 fill-current'
                                                        : 'text-gray-300'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-gray-600 font-medium">
                                        {product.rating.toFixed(1)} ({product.reviewCount || 0} avis)
                                    </span>
                                </div>
                            )}

                            {/* Description */}
                            {product.description && (
                                <div className="bg-gray-50 p-4 rounded-xl">
                                    <h3 className="text-lg font-semibold mb-3 text-gray-900">Description</h3>
                                    <p className="text-gray-700 leading-relaxed">
                                        {product.description}
                                    </p>
                                </div>
                            )}

                            {/* Features */}
                            {product.tags && product.tags.length > 0 && (
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <h3 className="text-lg font-semibold mb-3 text-blue-900">Tags</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {product.tags.map((tag, index) => (
                                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full border border-blue-200">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Stock Status */}
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100">
                                <div className={`w-3 h-3 rounded-full ${product.disponible ? 'bg-green-500' : 'bg-red-500'
                                    } shadow-sm`} />
                                <span className={`font-medium ${product.disponible ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                    {product.disponible ? 'En stock' : 'Rupture de stock'}
                                </span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={!product.disponible}
                                    className={`flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-medium transition-all duration-300 shadow-lg ${product.disponible
                                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-105 hover:shadow-xl active:scale-95'
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    <ShoppingCart className="w-5 h-5" />
                                    {product.disponible ? 'Ajouter au panier' : 'Indisponible'}
                                </button>
                                <button className="p-4 border-2 border-gray-300 hover:border-red-500 hover:text-red-500 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg">
                                    <Heart className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductViewModal;
