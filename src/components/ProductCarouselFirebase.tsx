import React, { useState, useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectCoverflow, Parallax } from 'swiper/modules';
import { Eye, ShoppingCart, Heart, Star, ArrowRight, Sparkles, TrendingUp, Zap } from 'lucide-react';
import useFirebaseProducts, { FirebaseProduct } from '../hooks/useFirebaseProducts';
import { useCartStore } from '../store/useCartStore';
import ProductViewModal from './ProductViewModal';
import CartSidebar from './CartSidebar';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';
import 'swiper/css/parallax';
import '../styles/carousel-animations.css';

interface ProductCarouselFirebaseProps {
    title?: string;
    maxProducts?: number;
    category?: string;
    autoplay?: boolean;
    showPagination?: boolean;
    showNavigation?: boolean;
    className?: string;
    realtime?: boolean;
}

const ProductCarouselFirebase: React.FC<ProductCarouselFirebaseProps> = ({
    title = 'Produits en vedette',
    maxProducts = 12,
    category,
    autoplay = true,
    showPagination = true,
    showNavigation = true,
    className = '',
    realtime = false
}) => {
    const { products, loading, error, refresh } = useFirebaseProducts({
        maxProducts,
        category,
        realtime,
        orderByField: 'dateAjout',
        orderDirection: 'desc'
    });

    const { addItem } = useCartStore();
    const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
    const [visibleCards, setVisibleCards] = useState(0);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [activeCard, setActiveCard] = useState<string | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<FirebaseProduct | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const swiperRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Validation des produits pour éviter les objets React invalides
    const validatedProducts = products.filter(product => {
        return product &&
            typeof product === 'object' &&
            typeof product.id === 'string' &&
            product.id.length > 0 &&
            typeof product.nom === 'string' &&
            typeof product.prix === 'number';
    });

    // Animation progressive des cartes avec effet de vague
    useEffect(() => {
        if (validatedProducts.length > 0) {
            setVisibleCards(0);
            const interval = setInterval(() => {
                setVisibleCards(prev => {
                    if (prev < validatedProducts.length) {
                        return prev + 1;
                    }
                    clearInterval(interval);
                    return prev;
                });
            }, 150);

            return () => clearInterval(interval);
        }
    }, [validatedProducts.length]);

    useEffect(() => {
        // Effet de parallax sur le mouvement de la souris
        const handleMouseMove = (e: MouseEvent) => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                setMousePosition({ x, y });
            }
        };

        const container = containerRef.current;
        if (container) {
            container.addEventListener('mousemove', handleMouseMove);
            return () => container.removeEventListener('mousemove', handleMouseMove);
        }
    }, []);

    const handleLike = (productId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const newLikedProducts = new Set(likedProducts);
        if (newLikedProducts.has(productId)) {
            newLikedProducts.delete(productId);
        } else {
            newLikedProducts.add(productId);
        }
        setLikedProducts(newLikedProducts);

        // Animation de feedback avec particules
        const button = e.currentTarget as HTMLElement;
        button.style.transform = 'scale(1.3)';
        button.style.filter = 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.5))';

        // Créer des particules d'amour
        createHeartParticles(button);

        setTimeout(() => {
            button.style.transform = 'scale(1)';
            button.style.filter = 'none';
        }, 300);
    };

    const createHeartParticles = (element: HTMLElement) => {
        for (let i = 0; i < 5; i++) {
            const particle = document.createElement('div');
            particle.innerHTML = '❤️';
            particle.style.position = 'absolute';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '1000';
            particle.style.left = element.offsetLeft + 'px';
            particle.style.top = element.offsetTop + 'px';
            particle.style.animation = `heartFloat ${1 + Math.random()}s ease-out forwards`;
            element.parentElement?.appendChild(particle);

            setTimeout(() => particle.remove(), 2000);
        }
    };

    const handleAddToCart = (product: FirebaseProduct, e: React.MouseEvent) => {
        e.stopPropagation();

        // Ajouter au panier via Zustand
        addItem({
            id: product.id,
            name: product.nom || 'Produit',
            price: product.prix || 0,
            image: product.image || '',
            category: product.categorie,
            description: product.description
        });

        // Animation de feedback spectaculaire
        const button = e.currentTarget as HTMLElement;
        button.style.transform = 'scale(1.1)';
        button.style.boxShadow = '0 0 20px rgba(59, 130, 246, 0.5)';

        // Effet de ondulation
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(59, 130, 246, 0.3)';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s linear';
        ripple.style.left = '50%';
        ripple.style.top = '50%';
        ripple.style.width = '100px';
        ripple.style.height = '100px';
        ripple.style.marginLeft = '-50px';
        ripple.style.marginTop = '-50px';
        button.style.position = 'relative';
        button.appendChild(ripple);

        setTimeout(() => {
            button.style.transform = 'scale(1)';
            button.style.boxShadow = 'none';
            ripple.remove();
        }, 600);
    };

    const handleViewProduct = (product: FirebaseProduct) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const getProductImageFallback = (productName: string, category: string) => {
        // Mapping avec de vraies images de produits
        const productNameLower = productName.toLowerCase();

        // Images spécifiques par nom de produit - URLs réelles
        if (productNameLower.includes('iphone 15 pro')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1692895704560';
        }
        if (productNameLower.includes('iphone 15')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-pink?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1692897542068';
        }
        if (productNameLower.includes('iphone 14')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-finish-select-202209-6-1inch-blue?wid=5120&hei=2880&fmt=webp&qlt=90&.v=1661027865334';
        }
        if (productNameLower.includes('iphone')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-card-40-iphone15prohero-202309?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1693086369818';
        }

        if (productNameLower.includes('macbook pro')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp-spacegray-select-202301?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1671304673202';
        }
        if (productNameLower.includes('macbook air')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mba-midnight-select-20220606?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1653084303665';
        }
        if (productNameLower.includes('macbook')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mac-card-40-macbook-air-202402?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1707259289595';
        }

        if (productNameLower.includes('airpods pro')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83?wid=572&hei=572&fmt=jpeg&qlt=95&.v=1660803972361';
        }
        if (productNameLower.includes('airpods')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/airpods-card-40-airpods-202310?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1697149254275';
        }

        if (productNameLower.includes('playstation 5') || productNameLower.includes('ps5')) {
            return 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-product-thumbnail-01-en-14sep21?$facebook$';
        }
        if (productNameLower.includes('playstation') || productNameLower.includes('ps4')) {
            return 'https://gmedia.playstation.com/is/image/SIEPDC/ps4-system-legal-image-block-01-en-23jul20?$native_t$';
        }

        if (productNameLower.includes('nintendo switch oled')) {
            return 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/software/switch/70010000000964/811316ca6a29d2606da97e00c49554735b4ae27b75e12b8c4c7b17c0b8ea60dd';
        }
        if (productNameLower.includes('nintendo switch')) {
            return 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/en_US/switch/site-design-update/hardware/switch/nintendo-switch-oled-model-white-set.png';
        }

        if (productNameLower.includes('tesla model s')) {
            return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-S-Main-Hero-Desktop-LHD.jpg';
        }
        if (productNameLower.includes('tesla model 3')) {
            return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-3-Main-Hero-Desktop-LHD.jpg';
        }
        if (productNameLower.includes('tesla model y')) {
            return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-Y-Main-Hero-Desktop-Global.jpg';
        }
        if (productNameLower.includes('tesla')) {
            return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-3-Main-Hero-Desktop-LHD.jpg';
        }

        if (productNameLower.includes('samsung galaxy s24')) {
            return 'https://images.samsung.com/is/image/samsung/p6pim/fr/2401/gallery/fr-galaxy-s24-s928-sm-s928bztgeuf-thumb-539573045';
        }
        if (productNameLower.includes('samsung galaxy s23')) {
            return 'https://images.samsung.com/is/image/samsung/p6pim/fr/2302/gallery/fr-galaxy-s23-s911-sm-s911bzageuf-thumb-534845671';
        }
        if (productNameLower.includes('samsung galaxy')) {
            return 'https://images.samsung.com/is/image/samsung/assets/fr/smartphones/all-smartphones/all-galaxy-smartphones_720x720.jpg';
        }

        if (productNameLower.includes('sony wh-1000xm5')) {
            return 'https://www.sony.fr/image/5d02da5df552836db894063a8c83c5bb?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
        }
        if (productNameLower.includes('sony wh-1000xm4')) {
            return 'https://www.sony.fr/image/bb1dc9ee47d30c68fdb54f7df5ce0500?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
        }
        if (productNameLower.includes('casque sony') || productNameLower.includes('sony headphone')) {
            return 'https://www.sony.fr/image/5d02da5df552836db894063a8c83c5bb?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
        }

        if (productNameLower.includes('canon eos r6')) {
            return 'https://www.canon.fr/media/canon-eos-r6-mark-ii-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
        }
        if (productNameLower.includes('canon eos')) {
            return 'https://www.canon.fr/media/canon-eos-r5-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
        }
        if (productNameLower.includes('appareil photo') || productNameLower.includes('camera')) {
            return 'https://www.canon.fr/media/canon-eos-r6-mark-ii-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
        }

        if (productNameLower.includes('dji air 3')) {
            return 'https://www1.djicdn.com/dps/0d40b8b0dd13a5dc6d5b4f8e4e685a73.jpg';
        }
        if (productNameLower.includes('dji mini')) {
            return 'https://www1.djicdn.com/dps/4c0af97fb0ab3e5c00e7a3bddd5b0a77.jpg';
        }
        if (productNameLower.includes('drone') || productNameLower.includes('dji')) {
            return 'https://www1.djicdn.com/dps/0d40b8b0dd13a5dc6d5b4f8e4e685a73.jpg';
        }

        if (productNameLower.includes('rtx 4090')) {
            return 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/ada/rtx-4090/geforce-ada-4090-web-og-1200x630.jpg';
        }
        if (productNameLower.includes('rtx 4080')) {
            return 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/ada/rtx-4080/geforce-ada-4080-web-og-1200x630.jpg';
        }
        if (productNameLower.includes('rtx') || productNameLower.includes('carte graphique')) {
            return 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/ada/rtx-4090/geforce-ada-4090-web-og-1200x630.jpg';
        }

        if (productNameLower.includes('xiaomi 14')) {
            return 'https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-14/pc/40c68a6e7c3c0c5d164b4e9b79e0a0e4.png';
        }
        if (productNameLower.includes('xiaomi 13')) {
            return 'https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-13/pc/d8aa6c7e7c3c0c5d164b4e9b79e0a0e4.png';
        }
        if (productNameLower.includes('xiaomi')) {
            return 'https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-14/pc/40c68a6e7c3c0c5d164b4e9b79e0a0e4.png';
        }

        if (productNameLower.includes('huawei p60')) {
            return 'https://consumer-img.huawei.com/content/dam/huawei-cbg-site/common/mkt/list-image/phones/p60-pro/p60-pro-list-img-emerald-green.png';
        }
        if (productNameLower.includes('huawei')) {
            return 'https://consumer-img.huawei.com/content/dam/huawei-cbg-site/common/mkt/list-image/phones/p60-pro/p60-pro-list-img-emerald-green.png';
        }

        // Images par catégorie avec vrais produits
        const categoryLower = category?.toLowerCase() || '';
        if (categoryLower.includes('electronique') || categoryLower.includes('smartphone')) {
            return 'https://images.samsung.com/is/image/samsung/assets/fr/smartphones/all-smartphones/all-galaxy-smartphones_720x720.jpg';
        }
        if (categoryLower.includes('informatique') || categoryLower.includes('ordinateur')) {
            return 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mac-card-40-macbook-air-202402?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1707259289595';
        }
        if (categoryLower.includes('audio') || categoryLower.includes('son')) {
            return 'https://www.sony.fr/image/5d02da5df552836db894063a8c83c5bb?fmt=pjpeg&wid=330&bgcolor=FFFFFF&bgc=FFFFFF';
        }
        if (categoryLower.includes('gaming') || categoryLower.includes('jeu')) {
            return 'https://gmedia.playstation.com/is/image/SIEPDC/ps5-product-thumbnail-01-en-14sep21?$facebook$';
        }
        if (categoryLower.includes('photo') || categoryLower.includes('camera')) {
            return 'https://www.canon.fr/media/canon-eos-r6-mark-ii-front-rf24-105mm-f4-l-is-usm_tcm142-1706044.jpg';
        }
        if (categoryLower.includes('auto') || categoryLower.includes('voiture')) {
            return 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-3-Main-Hero-Desktop-LHD.jpg';
        }

        // Image par défaut - produit d'import générique
        return 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format';
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>, product: FirebaseProduct) => {
        const img = e.target as HTMLImageElement;
        const fallbackImage = getProductImageFallback(product.nom, product.categorie || '');

        // Éviter les boucles infinies si l'image de fallback échoue aussi
        if (img.src !== fallbackImage) {
            img.src = fallbackImage;
        } else {
            // Image de fallback ultime
            img.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format';
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(price);
    };

    const getDiscountPercentage = (price: number) => {
        const originalPrice = price * 1.3;
        return Math.round(((originalPrice - price) / originalPrice) * 100);
    };

    if (loading) {
        return (
            <div className={`py-16 ${className}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* En-tête skeleton */}
                    <div className="text-center mb-12">
                        <div className="h-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full w-32 mx-auto mb-4 animate-pulse"></div>
                        <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-64 mx-auto mb-4 animate-pulse"></div>
                        <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-96 mx-auto animate-pulse"></div>
                    </div>

                    {/* Skeleton cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, index) => (
                            <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden animate-pulse">
                                <div className="h-48 bg-gradient-to-r from-gray-200 to-gray-300"></div>
                                <div className="p-6">
                                    <div className="flex items-center mb-2">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="w-4 h-4 bg-gray-200 rounded-full mr-1"></div>
                                        ))}
                                    </div>
                                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-6 bg-gray-200 rounded mb-3"></div>
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                                        <div className="h-5 bg-gray-200 rounded w-16"></div>
                                    </div>
                                    <div className="h-10 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`py-16 ${className}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                        <div className="text-red-600 text-lg font-semibold mb-2">Erreur de chargement</div>
                        <p className="text-red-500 mb-4">{error}</p>
                        <button
                            onClick={refresh}
                            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Réessayer
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (validatedProducts.length === 0) {
        return (
            <div className={`py-16 ${className}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-dashed border-blue-200 rounded-xl p-12 max-w-2xl mx-auto">
                        <div className="mb-6">
                            <ShoppingCart className="w-20 h-20 text-blue-400 mx-auto mb-4" />
                            <div className="text-2xl font-bold text-gray-700 mb-2">
                                🔍 Recherche de produits Firebase
                            </div>
                        </div>
                        {error ? (
                            <>
                                <p className="text-red-600 text-lg font-semibold mb-3">
                                    ❌ Connexion Firebase échouée
                                </p>
                                <p className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-lg">
                                    {error}
                                </p>
                                <button
                                    onClick={refresh}
                                    className="bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold shadow-lg"
                                >
                                    🔄 Réessayer la connexion
                                </button>
                            </>
                        ) : (
                            <>
                                <p className="text-gray-600 text-lg mb-3">
                                    🎯 Seuls les produits de Firebase sont affichés
                                </p>
                                <p className="text-gray-500 text-sm mb-6 bg-gray-50 p-4 rounded-lg">
                                    ✅ Connexion Firebase établie<br />
                                    📦 Aucun produit trouvé dans la collection 'products'<br />
                                    🔧 Ajoutez des produits dans Firebase Console
                                </p>
                                <div className="flex justify-center gap-4">
                                    <button
                                        onClick={refresh}
                                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                                    >
                                        🔄 Actualiser
                                    </button>
                                    <a
                                        href="https://console.firebase.google.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors font-semibold"
                                    >
                                        🔧 Firebase Console
                                    </a>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className={`py-20 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 relative overflow-hidden ${className}`}
        >
            {/* Particules d'arrière-plan animées */}
            <div className="absolute inset-0 overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute animate-float opacity-20"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${3 + Math.random() * 4}s`
                        }}
                    >
                        <Sparkles className="w-4 h-4 text-purple-400" />
                    </div>
                ))}
            </div>

            {/* Effet de parallax sur l'arrière-plan */}
            <div
                className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 transform transition-transform duration-1000"
                style={{
                    transform: `translate(${mousePosition.x * 10}px, ${mousePosition.y * 10}px) scale(1.1)`
                }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* En-tête avec animation spectaculaire */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100 dark:from-blue-900 dark:via-purple-900 dark:to-pink-900 px-6 py-3 rounded-full mb-6 animate-bounce-subtle shadow-lg backdrop-blur-sm">
                        <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2 animate-pulse" />
                        <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 uppercase tracking-wider">
                            {category ? `Catégorie ${category}` : 'Collection Premium'}
                        </span>
                        <Zap className="w-5 h-5 text-pink-600 dark:text-pink-400 ml-2 animate-pulse" />
                    </div>

                    <h2 className="text-4xl md:text-6xl font-extrabold mb-6 font-display animate-fade-in-up">
                        <span className="rainbow-shine">
                            {title}
                        </span>
                    </h2>

                    <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto font-reading animate-fade-in-up leading-relaxed" style={{ animationDelay: '200ms' }}>
                        ✨ Découvrez notre sélection de <span className="font-bold text-purple-600">{validatedProducts.length} produits d'exception</span> directement importés avec amour
                    </p>

                    {/* Stats animées */}
                    <div className="flex justify-center items-center space-x-8 mt-8">
                        <div className="text-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                            <div className="text-2xl font-bold text-blue-600">{validatedProducts.length}+</div>
                            <div className="text-sm text-gray-500">Produits</div>
                        </div>
                        <div className="text-center animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                            <div className="text-2xl font-bold text-purple-600">4.8★</div>
                            <div className="text-sm text-gray-500">Note moyenne</div>
                        </div>
                        <div className="text-center animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                            <div className="text-2xl font-bold text-pink-600">24h</div>
                            <div className="text-sm text-gray-500">Livraison</div>
                        </div>
                    </div>
                </div>

                {/* Compteur de slides stylisé */}
                <div className="flex justify-center items-center mb-12">
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-full px-6 py-3 shadow-xl border border-white/20">
                        <div className="flex items-center space-x-4">
                            <div className="flex space-x-1">
                                {[...Array(Math.ceil(validatedProducts.length / 4))].map((_, i) => (
                                    <div
                                        key={`slide-indicator-${i}`}
                                        className={`w-3 h-3 rounded-full transition-all duration-300 ${i === currentSlide
                                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 scale-125 shadow-lg'
                                            : 'bg-gray-300 hover:bg-gray-400'
                                            }`}
                                    />
                                ))}
                            </div>
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                {currentSlide + 1} / {Math.ceil(validatedProducts.length / 4)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Carrousel Swiper avec effets 3D */}
                <div className="relative">
                    <Swiper
                        ref={swiperRef}
                        modules={[Navigation, Pagination, Autoplay, EffectCoverflow, Parallax]}
                        spaceBetween={32}
                        slidesPerView={1}
                        parallax={true}
                        navigation={showNavigation ? {
                            prevEl: '.swiper-button-prev-custom',
                            nextEl: '.swiper-button-next-custom',
                        } : false}
                        pagination={showPagination ? {
                            clickable: true,
                            dynamicBullets: true,
                            bulletActiveClass: 'swiper-pagination-bullet-active-custom'
                        } : false}
                        autoplay={autoplay ? {
                            delay: 4000,
                            disableOnInteraction: false,
                            pauseOnMouseEnter: true
                        } : false}
                        loop={validatedProducts.length > 4}
                        grabCursor={true}
                        centeredSlides={false}
                        onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
                        breakpoints={{
                            640: {
                                slidesPerView: 2,
                                spaceBetween: 24,
                            },
                            768: {
                                slidesPerView: 2,
                                spaceBetween: 28,
                            },
                            1024: {
                                slidesPerView: 3,
                                spaceBetween: 32,
                            },
                            1280: {
                                slidesPerView: 4,
                                spaceBetween: 36,
                            }
                        }}
                        className="product-carousel-swiper-premium"
                    >
                        {validatedProducts.map((product, index) => (
                            <SwiperSlide key={`product-${product.id}-${index}`}>
                                <div
                                    className={`group relative premium-hover magic-particles ${index < visibleCards
                                        ? 'translate-y-0 opacity-100 scale-100 spiral-in'
                                        : 'translate-y-12 opacity-0 scale-95'
                                        } ${activeCard === product.id ? 'ring-4 ring-purple-400 ring-opacity-50 magic-glow' : ''}`}
                                    style={{
                                        transitionDelay: `${index * 150}ms`,
                                        background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 100%)',
                                        backdropFilter: 'blur(20px)',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                                    }}
                                    onClick={() => handleViewProduct(product)}
                                    onMouseEnter={() => setActiveCard(product.id)}
                                    onMouseLeave={() => setActiveCard(null)}
                                >
                                    {/* Effet de brillance en mouvement */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-in-out" />

                                    {/* Image du produit avec effet parallax */}
                                    <div className="relative h-56 overflow-hidden rounded-t-3xl bg-gradient-to-br from-blue-50 to-purple-50">
                                        <img
                                            src={product.image || getProductImageFallback(product.nom, product.categorie || '')}
                                            alt={product.nom}
                                            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:rotate-2"
                                            loading="lazy"
                                            onError={(e) => handleImageError(e, product)}
                                        />

                                        {/* Overlay gradient animé */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />

                                        {/* Actions overlay avec animations fluides */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                                            <div className="flex space-x-4">
                                                <button
                                                    onClick={(e) => handleLike(product.id, e)}
                                                    className={`p-3 rounded-full transition-all duration-300 transform hover:scale-125 hover:rotate-12 shadow-lg backdrop-blur-sm ${likedProducts.has(product.id)
                                                        ? 'bg-red-500 text-white scale-110'
                                                        : 'bg-white/90 text-gray-700 hover:bg-red-50'
                                                        }`}
                                                >
                                                    <Heart className={`w-5 h-5 ${likedProducts.has(product.id) ? 'fill-current animate-pulse' : ''}`} />
                                                </button>
                                                <button
                                                    onClick={(e) => handleAddToCart(product, e)}
                                                    className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-125 hover:-rotate-12 shadow-lg backdrop-blur-sm"
                                                >
                                                    <ShoppingCart className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleViewProduct(product);
                                                    }}
                                                    className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-125 shadow-lg backdrop-blur-sm"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Badge catégorie avec effet néon */}
                                        {product.categorie && (
                                            <div className="absolute top-4 left-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs px-3 py-2 rounded-full font-bold shadow-lg backdrop-blur-sm border border-white/20 animate-pulse-subtle">
                                                {product.categorie}
                                            </div>
                                        )}

                                        {/* Badge réduction avec animation */}
                                        <div className="absolute top-4 right-4 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-3 py-2 rounded-full font-bold shadow-lg animate-bounce-subtle">
                                            -{getDiscountPercentage(product.prix)}%
                                        </div>

                                        {/* Indicateur de popularité */}
                                        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-lg">
                                            <div className="flex items-center space-x-1">
                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                                <span className="text-xs font-medium text-gray-700">En stock</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Contenu de la carte avec design premium */}
                                    <div className="p-6 relative">
                                        {/* Étoiles de notation avec animation */}
                                        <div className="flex items-center mb-3">
                                            <div className="flex">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-4 h-4 transition-all duration-300 ${i < Math.floor(product.rating || 4)
                                                            ? 'text-yellow-400 fill-current scale-110'
                                                            : 'text-gray-300'
                                                            }`}
                                                        style={{ animationDelay: `${i * 100}ms` }}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-sm text-gray-500 ml-2 font-medium">
                                                ({product.rating?.toFixed(1) || '4.0'}) • {product.reviewCount || 0} avis
                                            </span>
                                        </div>

                                        {/* Nom du produit avec gradient permanent */}
                                        <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 transition-all duration-500 line-clamp-2 font-display">
                                            {product.nom}
                                        </h3>

                                        {/* Description avec fade */}
                                        {product.description && (
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 font-reading leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                                                {product.description}
                                            </p>
                                        )}

                                        {/* Tags avec animations décalées */}
                                        {product.tags && product.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {product.tags.slice(0, 3).map((tag, tagIndex) => (
                                                    <span
                                                        key={tagIndex}
                                                        className="text-xs bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full transform hover:scale-105 transition-all duration-300 shadow-sm"
                                                        style={{ animationDelay: `${tagIndex * 100}ms` }}
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {/* Prix avec effet premium */}
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center space-x-3">
                                                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 font-display">
                                                    {formatPrice(product.prix)}
                                                </span>
                                                <span className="text-sm text-gray-400 line-through decoration-red-400">
                                                    {formatPrice(product.prix * 1.3)}
                                                </span>
                                            </div>

                                            {/* Badge disponibilité animé */}
                                            <div className={`text-xs px-3 py-2 rounded-full font-bold shadow-lg transition-all duration-300 ${product.disponible
                                                ? 'bg-gradient-to-r from-green-400 to-emerald-400 text-white animate-pulse-subtle'
                                                : 'bg-gradient-to-r from-red-400 to-pink-400 text-white'
                                                }`}>
                                                {product.disponible ? '✓ En stock' : '✗ Rupture'}
                                            </div>
                                        </div>

                                        {/* Bouton d'action premium */}
                                        <button
                                            onClick={(e) => handleAddToCart(product, e)}
                                            disabled={!product.disponible}
                                            className={`w-full py-4 px-4 rounded-2xl font-bold transition-all duration-500 transform hover:scale-105 shadow-lg hover:shadow-2xl font-display relative overflow-hidden ${product.disponible
                                                ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                }`}
                                        >
                                            {/* Effet de brillance sur le bouton */}
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] hover:translate-x-[200%] transition-transform duration-1000" />

                                            <span className="flex items-center justify-center relative z-10">
                                                <ShoppingCart className="w-5 h-5 mr-2" />
                                                {product.disponible ? 'Ajouter au panier' : 'Non disponible'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    {/* Navigation personnalisée premium */}
                    {showNavigation && validatedProducts.length > 4 && (
                        <>
                            <button className="swiper-button-prev-custom absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-2xl rounded-full p-4 hover:bg-white dark:hover:bg-gray-700 transition-all duration-300 group hover:scale-110 border border-white/20">
                                <svg className="w-7 h-7 text-gray-600 dark:text-gray-300 group-hover:text-purple-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                                </svg>
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                            </button>
                            <button className="swiper-button-next-custom absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-2xl rounded-full p-4 hover:bg-white dark:hover:bg-gray-700 transition-all duration-300 group hover:scale-110 border border-white/20">
                                <svg className="w-7 h-7 text-gray-600 dark:text-gray-300 group-hover:text-purple-600 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                                </svg>
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                            </button>
                        </>
                    )}
                </div>

                {/* Bouton voir plus premium */}
                <div className="text-center mt-16">
                    <button className="group relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white px-12 py-6 text-xl font-bold rounded-2xl transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-3xl font-display overflow-hidden">
                        {/* Effet de brillance */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />

                        {/* Particules flottantes */}
                        <div className="absolute inset-0">
                            {[...Array(3)].map((_, i) => (
                                <Sparkles
                                    key={i}
                                    className="absolute w-4 h-4 text-white/40 animate-bounce"
                                    style={{
                                        left: `${20 + i * 30}%`,
                                        top: `${20 + i * 20}%`,
                                        animationDelay: `${i * 0.5}s`
                                    }}
                                />
                            ))}
                        </div>

                        <span className="flex items-center relative z-10">
                            <Sparkles className="w-6 h-6 mr-3 animate-spin-slow" />
                            Découvrir tous nos trésors
                            <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
                        </span>
                    </button>
                </div>
            </div>

            {/* Styles CSS personnalisés premium */}
            <style dangerouslySetInnerHTML={{
                __html: `
        /* Carrousel premium */
        .product-carousel-swiper-premium .swiper-pagination {
          bottom: -60px !important;
        }
        
        .product-carousel-swiper-premium .swiper-pagination-bullet {
          background: rgba(156, 163, 175, 0.5);
          opacity: 0.7;
          width: 16px;
          height: 16px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          border: 2px solid rgba(255, 255, 255, 0.3);
        }
        
        .product-carousel-swiper-premium .swiper-pagination-bullet-active-custom {
          background: linear-gradient(45deg, rgb(37, 99, 235), rgb(147, 51, 234), rgb(236, 72, 153)) !important;
          opacity: 1;
          transform: scale(1.4);
          box-shadow: 0 0 20px rgba(147, 51, 234, 0.4);
        }
        
        /* Animations personnalisées */
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }
        
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes heartFloat {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(-30px) rotate(15deg); opacity: 0; }
        }
        
        @keyframes ripple {
          0% { transform: scale(0); opacity: 1; }
          100% { transform: scale(4); opacity: 0; }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        /* Classes utilitaires */
        .animate-fade-in-up {
          animation: fade-in-up 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        
        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }
        
        .animate-pulse-subtle {
          animation: pulse-subtle 3s ease-in-out infinite;
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        /* Effets de survol */
        .group:hover .group-hover\\:scale-110 {
          transform: scale(1.1);
        }
        
        .group:hover .group-hover\\:rotate-2 {
          transform: rotate(2deg);
        }
        
        .group:hover .group-hover\\:translate-y-0 {
          transform: translateY(0);
        }
        
        /* Scrollbar personnalisé */
        .product-carousel-swiper-premium::-webkit-scrollbar {
          display: none;
        }
        
        /* Effet de glassmorphisme */
        .backdrop-blur-sm {
          backdrop-filter: blur(8px);
        }
        
        .backdrop-blur-md {
          backdrop-filter: blur(12px);
        }
        
        /* Transitions fluides */
        * {
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        /* Effets de particules */
        @keyframes particle-float {
          0%, 100% { 
            transform: translateY(0px) translateX(0px) rotate(0deg); 
            opacity: 0.3; 
          }
          33% { 
            transform: translateY(-20px) translateX(10px) rotate(5deg); 
            opacity: 0.7; 
          }
          66% { 
            transform: translateY(-10px) translateX(-5px) rotate(-3deg); 
            opacity: 0.5; 
          }
        }
      `}} />

            {/* Modal de visualisation du produit */}
            <ProductViewModal
                product={selectedProduct}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedProduct(null);
                }}
            />

            {/* Sidebar du panier */}
            <CartSidebar />
        </div>
    );
};

export default ProductCarouselFirebase;
