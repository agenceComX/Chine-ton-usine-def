import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

const CartIcon: React.FC = () => {
    const { totalItems, toggleCart } = useCartStore();

    return (
        <button
            onClick={toggleCart}
            className="relative p-3 hover:bg-gray-100 rounded-full transition-all duration-300 group"
            aria-label={`Panier (${totalItems} articles)`}
        >
            <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-blue-600 transition-colors" />

            {/* Badge du nombre d'articles */}
            {totalItems > 0 && (
                <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 animate-pulse">
                    {totalItems > 99 ? '99+' : totalItems}
                </div>
            )}

            {/* Animation de pulsation */}
            {totalItems > 0 && (
                <div className="absolute -top-1 -right-1 bg-blue-600 rounded-full min-w-[20px] h-5 animate-ping opacity-20" />
            )}
        </button>
    );
};

export default CartIcon;
