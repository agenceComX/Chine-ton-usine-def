import React, { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectCoverflow } from 'swiper/modules';
import { Eye, ShoppingCart, Heart, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';

interface ProductCarouselProps {
    title?: string;
    maxProducts?: number;
    autoplay?: boolean;
    showPagination?: boolean;
    showNavigation?: boolean;
    className?: string;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({
    title = 'Produits en vedette',
    maxProducts = 8,
    autoplay = true,
    showPagination = true,
    showNavigation = true,
    className = ''
}) => {
    const { t } = useLanguage();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
    const [visibleCards, setVisibleCards] = useState(0);
    const swiperRef = useRef<any>(null);

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        // Animation progressive des cartes
        if (products.length > 0) {
            const interval = setInterval(() => {
                setVisibleCards(prev => {
                    if (prev < products.length) {
                        return prev + 1;
                    }
                    clearInterval(interval);
                    return prev;
                });
            }, 150);

            return () => clearInterval(interval);
        }
    }, [products.length]);

    const loadProducts = async () => {
        try {
            setLoading(true);

            // Récupérer les produits depuis le service
            const allProducts = productsService.getAllProducts();

            // Limiter le nombre de produits et ajouter un peu de randomization
            const shuffledProducts = [...allProducts]
                .sort(() => Math.random() - 0.5)
                .slice(0, maxProducts);

            setProducts(shuffledProducts);
            setError(null);
        } catch (err) {
            console.error('Erreur lors du chargement des produits:', err);
            setError('Erreur lors du chargement des produits');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = (productId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const newLikedProducts = new Set(likedProducts);
        if (newLikedProducts.has(productId)) {
            newLikedProducts.delete(productId);
        } else {
            newLikedProducts.add(productId);
        }
        setLikedProducts(newLikedProducts);
    };

    const handleAddToCart = (product: Product, e: React.MouseEvent) => {
        e.stopPropagation();
        // Logique d'ajout au panier
        console.log('Ajout au panier:', product);
        // Ici vous pouvez ajouter la logique de panier
    };

    const handleViewProduct = (product: Product) => {
        // Logique de visualisation du produit
        console.log('Voir le produit:', product);
        // Ici vous pouvez naviguer vers la page du produit
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(price);
    };

    if (loading) {
        return (
      <div className={`py-16 ${className}`}>
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8\">
          <div className=\"text-center mb-12\">
            <div className=\"h-8 bg-gray-200 rounded-lg w-64 mx-auto mb-4 animate-pulse\"></div>
            <div className=\"h-4 bg-gray-200 rounded w-96 mx-auto animate-pulse\"></div>
          </div >
    <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6\">
{
    [...Array(8)].map((_, index) => (
        <div key={index} className=\"bg-white rounded-xl shadow-lg overflow-hidden animate-pulse\">
    < div className =\"h-48 bg-gray-200\"></div>
    < div className =\"p-4\">
    < div className =\"h-4 bg-gray-200 rounded mb-2\"></div>
    < div className =\"h-6 bg-gray-200 rounded mb-2\"></div>
    < div className =\"h-4 bg-gray-200 rounded w-24\"></div>
                </div >
              </div >
            ))
}
          </div >
        </div >
      </div >
    );
  }

if (error) {
    return (
      <div className={`py-16 ${className}`}>
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center\">
          <div className=\"text-red-600 mb-4\">{error}</div>
          <button 
            onClick={loadProducts}
            className=\"bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors\"
        >
        Réessayer
          </button >
        </div >
      </div >
    );
}

if (products.length === 0) {
    return (
        <div className={`py-16 ${className}`}>
            <div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center\">
            <p className=\"text-gray-600\">Aucun produit disponible pour le moment.</p>
        </div >
      </div >
    );
}

return (
    <div className={`py-16 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 ${className}`}>
        <div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8\">
        {/* En-tête */}
        <div className=\"text-center mb-12\">
        <div className=\"inline-flex items-center bg-gradient-to-r from-blue-100 to-orange-100 dark:from-blue-900 dark:to-orange-900 px-4 py-2 rounded-full mb-4\">
        <ShoppingCart className=\"w-5 h-5 text-blue-600 dark:text-blue-400 mr-2\" />
        <span className=\"text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider\">
        Sélection Premium
    </span>
          </div >
    <h2 className=\"text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 font-display\">
{ title }
          </h2 >
    <p className=\"text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-reading\">
            Découvrez notre sélection de produits de qualité directement importés de Chine
          </p >
        </div >

    {/* Carrousel Swiper */ }
    < div className =\"relative\">
        < Swiper
ref = { swiperRef }
modules = { [Navigation, Pagination, Autoplay, EffectCoverflow]}
spaceBetween = { 24}
slidesPerView = { 1}
navigation = { showNavigation? {
    prevEl: '.swiper-button-prev-custom',
        nextEl: '.swiper-button-next-custom',
            } : false}
pagination = { showPagination? {
    clickable: true,
        dynamicBullets: true,
            bulletActiveClass: 'swiper-pagination-bullet-active-custom'
} : false}
autoplay = { autoplay? {
    delay: 4000,
        disableOnInteraction: false,
            pauseOnMouseEnter: true
} : false}
loop = { products.length > 3 }
grabCursor = { true}
centeredSlides = { false}
breakpoints = {{
    640: {
        slidesPerView: 2,
            spaceBetween: 20,
              },
    768: {
        slidesPerView: 2,
            spaceBetween: 24,
              },
    1024: {
        slidesPerView: 3,
            spaceBetween: 24,
              },
    1280: {
        slidesPerView: 4,
            spaceBetween: 32,
              }
}}
className =\"product-carousel-swiper\"
    >
{
    products.map((product, index) => (
        <SwiperSlide key={product.id}>
            <div
                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer group overflow-hidden ${index < visibleCards
                    ? 'translate-y-0 opacity-100 scale-100'
                    : 'translate-y-8 opacity-0 scale-95'
                    }`}
                style={{
                    transitionDelay: `${index * 150}ms`
                }}
                onClick={() => handleViewProduct(product)}
            >
                {/* Image du produit */}
                <div className=\"relative h-48 overflow-hidden rounded-t-2xl\">
                <img
                    src={product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop'}
                    alt={product.nom}
                    className=\"w-full h-full object-cover transition-transform duration-700 group-hover:scale-110\"
                loading=\"lazy\"
                    />

                {/* Overlay avec actions */}
                <div className=\"absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center\">
                <div className=\"opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex space-x-3\">
                <button
                    onClick={(e) => handleLike(product.id, e)}
                    className={`p-2 rounded-full transition-all duration-300 transform hover:scale-110 ${likedProducts.has(product.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-red-50'
                        }`}
                >
                    <Heart className={`w-5 h-5 ${likedProducts.has(product.id) ? 'fill-current' : ''}`} />
                </button>
                <button
                    onClick={(e) => handleAddToCart(product, e)}
                    className=\"p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-300 transform hover:scale-110\"
                        >
                <ShoppingCart className=\"w-5 h-5\" />
            </button>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    handleViewProduct(product);
                }}
                className=\"p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-all duration-300 transform hover:scale-110\"
                        >
            <Eye className=\"w-5 h-5\" />
        </button>
                      </div >
                    </div >

        {/* Badge catégorie */ }
                    {
            product.categorie && (
                <div className=\"absolute top-3 left-3 bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-semibold\">
                        { product.categorie }
                      </div>
                    )
}

{/* Badge nouveau ou promotion */ }
<div className=\"absolute top-3 right-3 bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold animate-pulse\">
Nouveau
                    </div >
                  </div >

    {/* Contenu de la carte */ }
    < div className =\"p-6\">
{/* Étoiles de notation */ }
<div className=\"flex items-center mb-2\">
{
    [...Array(5)].map((_, i) => (
        <Star
            key={i}
            className={`w-4 h-4 ${i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                }`}
        />
    ))
}
<span className=\"text-sm text-gray-500 ml-2\">(4.0)</span>
                    </div >

    {/* Nom du produit */ }
    < h3 className =\"text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2 font-display\">
{ product.nom }
                    </h3 >

    {/* Description */ }
{
    product.description && (
        <p className=\"text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2 font-reading\">
    { product.description }
                      </p >
                    )
}

{/* Prix */ }
<div className=\"flex items-center justify-between\">
    < div className =\"flex items-center space-x-2\">
        < span className =\"text-2xl font-bold text-blue-600 dark:text-blue-400 font-display\">
{ formatPrice(product.prix) }
                        </span >
    {/* Prix barré pour effet promotion */ }
    < span className =\"text-sm text-gray-400 line-through\">
{ formatPrice(product.prix * 1.3) }
                        </span >
                      </div >

    {/* Badge disponibilité */ }
    < div className = {`text-xs px-2 py-1 rounded-full font-semibold ${product.disponible !== false
        ? 'bg-green-100 text-green-800'
        : 'bg-red-100 text-red-800'
        }`}>
            { product.disponible !== false ? 'En stock' : 'Rupture' }
                      </div >
                    </div >

    {/* Bouton d'action */ }
    < button
onClick = {(e) => handleAddToCart(product, e)}
className =\"w-full mt-4 bg-gradient-to-r from-blue-600 to-orange-600 hover:from-blue-700 hover:to-orange-700 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-display\"
    >
    Ajouter au panier
                    </button >
                  </div >
                </div >
              </SwiperSlide >
            ))}
          </Swiper >

    {/* Navigation personnalisée */ }
{
    showNavigation && products.length > 3 && (
        <>
            <button className=\"swiper-button-prev-custom absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 z-10 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 group hover:scale-110\">
            <svg className=\"w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 transition-colors\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\">
            <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M15 19l-7-7 7-7\" />
        </svg >
              </button >
        <button className=\"swiper-button-next-custom absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 z-10 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 group hover:scale-110\">
            < svg className =\"w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 transition-colors\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\">
                < path strokeLinecap =\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M9 5l7 7-7 7\" />
                </svg >
              </button >
            </>
          )
}
        </div >

    {/* Bouton voir plus */ }
    < div className =\"text-center mt-12\">
        < button className =\"bg-gradient-to-r from-blue-600 to-orange-600 hover:from-blue-700 hover:to-orange-700 text-white px-8 py-4 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-display\">
            Voir tous les produits
          </button >
        </div >
      </div >

    {/* Styles CSS personnalisés pour Swiper */ }
    < style jsx > {`
        .product-carousel-swiper .swiper-pagination {
          bottom: -50px !important;
        }
        
        .product-carousel-swiper .swiper-pagination-bullet {
          background: rgb(156, 163, 175);
          opacity: 0.5;
          width: 12px;
          height: 12px;
          transition: all 0.3s ease;
        }
        
        .product-carousel-swiper .swiper-pagination-bullet-active-custom {
          background: linear-gradient(to right, rgb(37, 99, 235), rgb(234, 88, 12)) !important;
          opacity: 1;
          transform: scale(1.2);
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .product-carousel-swiper .swiper-slide {
          height: auto;
        }
      `}</style >
    </div >
  );
};

export default ProductCarousel;
