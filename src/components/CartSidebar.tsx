import React from 'react';
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore, CartItem } from '../store/useCartStore';

const CartSidebar: React.FC = () => {
    const {
        items,
        isOpen,
        totalItems,
        totalPrice,
        removeItem,
        updateQuantity,
        clearCart,
        closeCart
    } = useCartStore();

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(price);
    };

    const handleCheckout = () => {
        // Simuler un processus de commande
        alert(`Commande de ${totalItems} article(s) pour ${formatPrice(totalPrice)}\n\nFonctionnalité de paiement à implémenter !`);
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
                onClick={closeCart}
            />

            {/* Sidebar */}
            <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out">
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="w-6 h-6 text-blue-600" />
                            <h2 className="text-xl font-bold text-gray-900">
                                Panier ({totalItems})
                            </h2>
                        </div>
                        <button
                            onClick={closeCart}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto">
                        {items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <ShoppingBag className="w-16 h-16 mb-4 opacity-30" />
                                <p className="text-lg font-medium">Votre panier est vide</p>
                                <p className="text-sm">Ajoutez des produits pour commencer</p>
                            </div>
                        ) : (
                            <div className="p-4 space-y-4">
                                {items.map((item: CartItem) => (
                                    <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                                        {/* Image */}
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-16 h-16 object-cover rounded-md"
                                        />

                                        {/* Details */}
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-900 text-sm line-clamp-2">
                                                {item.name}
                                            </h4>
                                            <p className="text-blue-600 font-semibold mt-1">
                                                {formatPrice(item.price)}
                                            </p>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-2 mt-2">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="px-3 py-1 bg-white rounded border text-sm font-medium">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-1 hover:bg-red-100 text-red-500 rounded transition-colors ml-2"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {items.length > 0 && (
                        <div className="border-t border-gray-200 p-6 space-y-4">
                            {/* Total */}
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Total:</span>
                                <span className="text-blue-600">{formatPrice(totalPrice)}</span>
                            </div>

                            {/* Actions */}
                            <div className="space-y-2">
                                <button
                                    onClick={handleCheckout}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                >
                                    Passer la commande
                                </button>
                                <button
                                    onClick={clearCart}
                                    className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                                >
                                    Vider le panier
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default CartSidebar;
