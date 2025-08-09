import React, { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { quoteService } from '../services/quoteService';

interface QuoteIndicatorProps {
    className?: string;
}

const QuoteIndicator: React.FC<QuoteIndicatorProps> = ({ className = '' }) => {
    const { user } = useAuth();
    const [itemCount, setItemCount] = useState(0);

    useEffect(() => {
        const updateItemCount = async () => {
            if (user) {
                try {
                    const count = await quoteService.getQuoteItemCount(user.uid || '');
                    setItemCount(count);
                } catch (error) {
                    console.error('Erreur lors de la récupération du nombre d\'items du devis:', error);
                }
            } else {
                setItemCount(0);
            }
        };

        updateItemCount();

        // Mettre à jour le compteur toutes les 5 secondes si l'utilisateur est connecté
        const interval = user ? setInterval(updateItemCount, 5000) : null;

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [user]);

    return (
        <div className={`relative ${className}`}>
            <ShoppingCart size={24} className="text-gray-700 dark:text-gray-300" />
            {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                    {itemCount > 99 ? '99+' : itemCount}
                </span>
            )}
        </div>
    );
};

export default QuoteIndicator;
