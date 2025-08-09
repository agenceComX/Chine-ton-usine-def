import React from 'react';
import ProductCarouselFirebase from './ProductCarouselFirebase';
import ProductsLoadingIndicator from './ProductsLoadingIndicator';
import useFirebaseProducts from '../hooks/useFirebaseProducts';
import { motion, AnimatePresence } from 'framer-motion';

interface FilteredProductCarouselProps {
    selectedCategory: string | null;
    maxProducts?: number;
    showNavigation?: boolean;
    autoplay?: boolean;
    realtime?: boolean;
    className?: string;
}

const FilteredProductCarousel: React.FC<FilteredProductCarouselProps> = ({
    selectedCategory,
    maxProducts = 50,
    showNavigation = true,
    autoplay = true,
    realtime = true,
    className = ''
}) => {
    const { products, loading, error } = useFirebaseProducts({
        maxProducts,
        category: selectedCategory || undefined,
        realtime,
        orderByField: 'dateAjout',
        orderDirection: 'desc'
    });

    return (
        <div className={className}>
            <AnimatePresence mode="wait">
                {loading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <ProductsLoadingIndicator
                            isLoading={loading}
                            selectedCategory={selectedCategory}
                        />
                    </motion.div>
                ) : error ? (
                    <motion.div
                        key="error"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="text-center py-12"
                    >
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                            <h3 className="text-lg font-medium text-red-800 mb-2">
                                ❌ Erreur de chargement
                            </h3>
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    </motion.div>
                ) : products.length === 0 ? (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="text-center py-12"
                    >
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-md mx-auto">
                            <h3 className="text-lg font-medium text-yellow-800 mb-2">
                                📦 Aucun produit trouvé
                            </h3>
                            <p className="text-sm text-yellow-600">
                                {selectedCategory
                                    ? `Aucun produit dans la catégorie "${selectedCategory}"`
                                    : 'Aucun produit disponible pour le moment'
                                }
                            </p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key={`products-${selectedCategory || 'all'}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                    >
                        <ProductCarouselFirebase
                            title=""
                            category={selectedCategory || ""}
                            maxProducts={maxProducts}
                            showNavigation={showNavigation}
                            autoplay={autoplay}
                            realtime={realtime}
                            className="mb-0"
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Statistiques des résultats */}
            {!loading && !error && products.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center mt-6"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm text-gray-600 border border-gray-200">
                        <span className="text-green-600">📊</span>
                        <span>
                            {products.length} produit{products.length > 1 ? 's' : ''}
                            {selectedCategory && ` dans "${selectedCategory}"`}
                        </span>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default FilteredProductCarousel;
