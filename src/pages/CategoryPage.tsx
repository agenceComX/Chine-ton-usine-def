import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Grid, List } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useBulkCurrencyConversion } from '../hooks/useCurrencyConversion';

// Données de catégories avec des produits d'exemple
const categoryData: Record<string, { name: string; icon: string; products: any[] }> = {

  electronics: {
    name: 'Électronique',
    icon: '📱',
    products: [
      { id: 1, name: 'Smartphone Pro X', price: 2300, image: '/api/placeholder/300/300' }, // 299€ ≈ 2300 CNY
      { id: 2, name: 'Écouteurs Bluetooth', price: 377, image: '/api/placeholder/300/300' }, // 49€ ≈ 377 CNY
      { id: 3, name: 'Tablette HD 10"', price: 1530, image: '/api/placeholder/300/300' }, // 199€ ≈ 1530 CNY
      { id: 4, name: 'Montre Connectée', price: 685, image: '/api/placeholder/300/300' }, // 89€ ≈ 685 CNY
    ]
  },
  fashion: {
    name: 'Mode',
    icon: '👔',
    products: [
      { id: 5, name: 'T-shirt Premium', price: 146, image: '/api/placeholder/300/300' }, // 19€ ≈ 146 CNY
      { id: 6, name: 'Jean Slim Fit', price: 300, image: '/api/placeholder/300/300' }, // 39€ ≈ 300 CNY  
      { id: 7, name: 'Veste Casual', price: 454, image: '/api/placeholder/300/300' }, // 59€ ≈ 454 CNY
      { id: 8, name: 'Sneakers Sport', price: 608, image: '/api/placeholder/300/300' }, // 79€ ≈ 608 CNY
    ]
  },
  home: {
    name: 'Maison',
    icon: '🏠',
    products: [
      { id: 9, name: 'Lampe LED Design', price: 223, image: '/api/placeholder/300/300' }, // 29€ ≈ 223 CNY
      { id: 10, name: 'Coussin Décoratif', price: 115, image: '/api/placeholder/300/300' }, // 15€ ≈ 115 CNY
      { id: 11, name: 'Tapis Moderne', price: 685, image: '/api/placeholder/300/300' }, // 89€ ≈ 685 CNY
      { id: 12, name: 'Vase Céramique', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
    ]
  },
  beauty: {
    name: 'Beauté',
    icon: '💄',
    products: [
      { id: 13, name: 'Sérum Anti-Âge', price: 346, image: '/api/placeholder/300/300' }, // 45€ ≈ 346 CNY
      { id: 14, name: 'Rouge à Lèvres Mat', price: 92, image: '/api/placeholder/300/300' }, // 12€ ≈ 92 CNY
      { id: 15, name: 'Crème Hydratante', price: 215, image: '/api/placeholder/300/300' }, // 28€ ≈ 215 CNY
      { id: 16, name: 'Palette Maquillage', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
    ]
  },
  sports: {
    name: 'Sport',
    icon: '⚽',
    products: [
      { id: 17, name: 'Ballon de Football', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
      { id: 18, name: 'Raquette de Tennis', price: 685, image: '/api/placeholder/300/300' }, // 89€ ≈ 685 CNY
      { id: 19, name: 'Tapis de Yoga', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
      { id: 20, name: 'Haltères 5kg', price: 346, image: '/api/placeholder/300/300' }, // 45€ ≈ 346 CNY
    ]
  },
  automotive: {
    name: 'Auto',
    icon: '🚗',
    products: [
      { id: 21, name: 'Chargeur USB Auto', price: 115, image: '/api/placeholder/300/300' }, // 15€ ≈ 115 CNY
      { id: 22, name: 'Support Téléphone', price: 92, image: '/api/placeholder/300/300' }, // 12€ ≈ 92 CNY
      { id: 23, name: 'Aspirateur Auto', price: 346, image: '/api/placeholder/300/300' }, // 45€ ≈ 346 CNY
      { id: 24, name: 'Tapis de Sol', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
    ]
  },
  tools: {
    name: 'Outils',
    icon: '🔧',
    products: [
      { id: 25, name: 'Perceuse Sans Fil', price: 685, image: '/api/placeholder/300/300' }, // 89€ ≈ 685 CNY
      { id: 26, name: 'Kit Tournevis', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
      { id: 27, name: 'Marteau Multifonction', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
      { id: 28, name: 'Boîte à Outils', price: 423, image: '/api/placeholder/300/300' }, // 55€ ≈ 423 CNY
    ]
  },
  toys: {
    name: 'Jouets',
    icon: '🧸',
    products: [
      { id: 29, name: 'Puzzle 1000 pièces', price: 138, image: '/api/placeholder/300/300' }, // 18€ ≈ 138 CNY
      { id: 30, name: 'Peluche Ours', price: 169, image: '/api/placeholder/300/300' }, // 22€ ≈ 169 CNY
      { id: 31, name: 'Jeu de Construction', price: 346, image: '/api/placeholder/300/300' }, // 45€ ≈ 346 CNY
      { id: 32, name: 'Robot Télécommandé', price: 500, image: '/api/placeholder/300/300' }, // 65€ ≈ 500 CNY
    ]
  },
  books: {
    name: 'Livres',
    icon: '📚',
    products: [
      { id: 33, name: 'Roman Bestseller', price: 92, image: '/api/placeholder/300/300' }, // 12€ ≈ 92 CNY
      { id: 34, name: 'Guide Cuisine', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
      { id: 35, name: 'Livre Développement', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
      { id: 36, name: 'BD Aventure', price: 115, image: '/api/placeholder/300/300' }, // 15€ ≈ 115 CNY
    ]
  },
  music: {
    name: 'Musique',
    icon: '🎵',
    products: [
      { id: 37, name: 'Guitare Acoustique', price: 992, image: '/api/placeholder/300/300' }, // 129€ ≈ 992 CNY
      { id: 38, name: 'Casque Audio Pro', price: 685, image: '/api/placeholder/300/300' }, // 89€ ≈ 685 CNY
      { id: 39, name: 'Microphone USB', price: 423, image: '/api/placeholder/300/300' }, // 55€ ≈ 423 CNY
      { id: 40, name: 'Enceinte Portable', price: 346, image: '/api/placeholder/300/300' }, // 45€ ≈ 346 CNY
    ]
  },
  garden: {
    name: 'Jardin',
    icon: '🌱',
    products: [
      { id: 41, name: 'Kit Graines Bio', price: 115, image: '/api/placeholder/300/300' }, // 15€ ≈ 115 CNY
      { id: 42, name: 'Arrosoir Design', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
      { id: 43, name: 'Sécateur Pro', price: 269, image: '/api/placeholder/300/300' }, // 35€ ≈ 269 CNY
      { id: 44, name: 'Pot Terre Cuite', price: 138, image: '/api/placeholder/300/300' }, // 18€ ≈ 138 CNY
    ]
  },
  food: {
    name: 'Alimentation',
    icon: '🍎',
    products: [
      { id: 45, name: 'Miel Bio 500g', price: 92, image: '/api/placeholder/300/300' }, // 12€ ≈ 92 CNY
      { id: 46, name: 'Thé Vert Premium', price: 138, image: '/api/placeholder/300/300' }, // 18€ ≈ 138 CNY
      { id: 47, name: 'Épices du Monde', price: 192, image: '/api/placeholder/300/300' }, // 25€ ≈ 192 CNY
      { id: 48, name: 'Chocolat Artisanal', price: 115, image: '/api/placeholder/300/300' }, // 15€ ≈ 115 CNY
    ]
  },
};

const CategoryPage: React.FC = () => {
  const { t } = useLanguage();
  const { categoryId } = useParams<{ categoryId: string }>();
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');

  const category = categoryId ? categoryData[categoryId] : null;

  // Convertir tous les prix de la catégorie actuelle
  const priceAmounts = category ?
    category.products.reduce((acc, product) => {
      acc[`product_${product.id}`] = product.price;
      return acc;
    }, {} as { [key: string]: number })
    : {};

  const { formattedPrices } = useBulkCurrencyConversion(priceAmounts);

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{t('catgorie.non.trouve')}</h1>
          <p className="text-gray-600 mb-8">La catégorie que vous recherchez n'existe pas.</p>
          <Link
            to="/"
            className="bg-gradient-to-r from-blue-500 to-orange-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-orange-600 transition-all duration-200"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="flex items-center text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                {t('retour')}</Link>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-400 rounded-full flex items-center justify-center text-white text-xl">
                  {category.icon}
                </div>
                <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid'
                  ? 'bg-orange-100 text-orange-600'
                  : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list'
                  ? 'bg-orange-100 text-orange-600'
                  : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <p className="text-gray-600">
            {category.products.length} produits trouvés dans {category.name}
          </p>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {category.products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden group"
              >
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm font-semibold text-orange-600">{formattedPrices[`product_${product.id}`] || `${product.price} CNY`}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-blue-600">{formattedPrices[`product_${product.id}`] || `${product.price} CNY`}</span>
                    <button className="bg-gradient-to-r from-blue-500 to-orange-500 text-white px-4 py-2 rounded-lg text-sm hover:from-blue-600 hover:to-orange-600 transition-all duration-200">
                      {t('voir')}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {category.products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 flex items-center space-x-6"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-lg mb-1">{product.name}</h3>
                  <p className="text-gray-600 text-sm">{t('produit.de.qualit.premium')}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-2xl font-bold text-blue-600">{formattedPrices[`product_${product.id}`] || `${product.price} CNY`}</span>
                  <button className="bg-gradient-to-r from-blue-500 to-orange-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-orange-600 transition-all duration-200">
                    {t('voir.le.produit')}    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
