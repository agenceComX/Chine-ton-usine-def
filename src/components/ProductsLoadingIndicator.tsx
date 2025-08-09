import React from 'react';
import { motion } from 'framer-motion';

interface ProductsLoadingIndicatorProps {
    isLoading: boolean;
    selectedCategory: string | null;
}

const ProductsLoadingIndicator: React.FC<ProductsLoadingIndicatorProps> = ({
    isLoading,
    selectedCategory
}) => {
    if (!isLoading) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center py-12"
        >
            {/* Spinner animé */}
            <div className="relative">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"
                />
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute inset-0 w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full"
                />
            </div>

            {/* Message de chargement */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-4 text-center"
            >
                <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">
                    🔍 Chargement des produits...
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {selectedCategory
                        ? `Recherche dans la catégorie "${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}"`
                        : 'Récupération de tous les produits'
                    }
                </p>
            </motion.div>

            {/* Points de chargement animés */}
            <div className="flex space-x-1 mt-4">
                {[0, 1, 2].map((i) => (
                    <motion.div
                        key={i}
                        animate={{
                            scale: [1, 1.5, 1],
                            opacity: [0.5, 1, 0.5],
                        }}
                        transition={{
                            duration: 1,
                            repeat: Infinity,
                            delay: i * 0.2,
                        }}
                        className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    />
                ))}
            </div>
        </motion.div>
    );
};

export default ProductsLoadingIndicator;
