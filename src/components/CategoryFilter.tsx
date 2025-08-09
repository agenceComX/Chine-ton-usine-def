import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useFirebaseProducts from '../hooks/useFirebaseProducts';

interface CategoryFilterProps {
    onCategorySelect: (category: string | null) => void;
    selectedCategory: string | null;
    className?: string;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
    onCategorySelect,
    selectedCategory,
    className = ''
}) => {
    const { products } = useFirebaseProducts({ maxProducts: 1000 }); // Récupérer tous les produits pour extraire les catégories
    const [categories, setCategories] = useState<Array<{ name: string; count: number; icon: string }>>([]);

    // Extraire les catégories uniques et compter les produits
    useEffect(() => {
        if (products.length > 0) {
            const categoryMap = new Map<string, number>();

            products.forEach(product => {
                const category = product.categorie || 'Autres';
                categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
            });

            // Icônes par catégorie
            const categoryIcons: { [key: string]: string } = {
                'électronique': '💻',
                'gaming': '🎮',
                'audio': '🎧',
                'informatique': '🖥️',
                'téléphone': '📱',
                'accessories': '⌚',
                'accessoires': '⌚',
                'maison': '🏠',
                'sport': '⚽',
                'beauté': '💄',
                'vêtements': '👕',
                'automobile': '🚗',
                'jardin': '🌱',
                'bricolage': '🔧',
                'jouets': '🧸',
                'livres': '📚',
                'featured': '⭐',
                'autres': '📦'
            };

            const categoriesArray = Array.from(categoryMap.entries()).map(([name, count]) => ({
                name,
                count,
                icon: categoryIcons[name.toLowerCase()] || categoryIcons['autres']
            }));

            // Trier par nombre de produits (décroissant)
            categoriesArray.sort((a, b) => b.count - a.count);

            setCategories(categoriesArray);
        }
    }, [products]);

    const handleCategoryClick = (categoryName: string | null) => {
        onCategorySelect(categoryName);
    };

    return (
        <div className={`w-full ${className}`}>
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
                    🗂️ Filtrer par Catégorie
                </h3>

                <div className="flex flex-wrap gap-3 justify-center">
                    {/* Bouton "Toutes les catégories" */}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleCategoryClick(null)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedCategory === null
                                ? 'bg-blue-600 text-white shadow-lg border-2 border-blue-600'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300 hover:border-gray-400'
                            }`}
                    >
                        <span className="flex items-center gap-2">
                            🌟
                            <span>Toutes ({products.length})</span>
                        </span>
                    </motion.button>

                    {/* Boutons de catégories */}
                    {categories.map((category) => (
                        <motion.button
                            key={category.name}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleCategoryClick(category.name)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${selectedCategory === category.name
                                    ? 'bg-blue-600 text-white shadow-lg border-2 border-blue-600'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300 hover:border-gray-400'
                                }`}
                        >
                            <span className="flex items-center gap-2">
                                {category.icon}
                                <span className="capitalize">
                                    {category.name} ({category.count})
                                </span>
                            </span>
                        </motion.button>
                    ))}
                </div>

                {/* Indicateur de sélection */}
                {selectedCategory && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-800 text-sm border border-blue-200">
                            🎯 Affichage : <span className="font-semibold capitalize">{selectedCategory}</span>
                            <button
                                onClick={() => handleCategoryClick(null)}
                                className="ml-2 p-1 hover:bg-blue-200 rounded-full text-blue-600"
                                title="Effacer le filtre"
                            >
                                ❌
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Statistiques */}
                <div className="mt-4 text-center text-gray-600 text-xs">
                    📊 {categories.length} catégories disponibles
                </div>
            </div>
        </div>
    );
};

export default CategoryFilter;
