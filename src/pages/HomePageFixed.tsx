import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/24/outline';
import CategoryFilter from '../components/CategoryFilter';
import FilteredProductCarousel from '../components/FilteredProductCarousel';
import AnimatedSection from '../components/AnimatedSection';
import AnimatedCounter from '../components/AnimatedCounter';
import CartIcon from '../components/CartIcon';
import ChatSupport from '../components/ChatSupport';
import ChatButton from '../components/ChatButton';
import ProductComparator from '../components/ProductComparator';
import { useCartStore } from '../store/useCartStore';
import { useChatSupport } from '../hooks/useChatSupport';

const HomePageFixed: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { totalItems } = useCartStore();
    const { isOpen: isChatOpen, unreadCount, openChat, closeChat } = useChatSupport();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [showCalculatorModal, setShowCalculatorModal] = useState(false);
    const [showComparatorModal, setShowComparatorModal] = useState(false);
    const [calculatorData, setCalculatorData] = useState({
        productValue: '',
        quantity: '',
        weight: '',
        shippingMethod: 'standard',
        country: 'france'
    });
    const [stats] = useState([
        { value: "1M+", label: t("stats.products", "Produits"), icon: "📦" },
        { value: "500K+", label: t("stats.suppliers", "Fournisseurs"), icon: "🏭" },
        { value: "95%", label: t("stats.satisfaction", "Satisfaction"), icon: "⭐" },
        { value: "48h", label: t("stats.response", "Réponse"), icon: "⚡" }
    ]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            // Vérifier si c'est une recherche de catégorie
            const searchLower = searchQuery.toLowerCase();
            const categoryKeywords = {
                'électronique': 'électronique',
                'gaming': 'gaming',
                'jeu': 'gaming',
                'jeux': 'gaming',
                'audio': 'audio',
                'son': 'audio',
                'musique': 'audio',
                'informatique': 'informatique',
                'ordinateur': 'informatique',
                'pc': 'informatique',
                'téléphone': 'téléphone',
                'phone': 'téléphone',
                'mobile': 'téléphone',
                'accessoires': 'accessoires',
                'maison': 'maison',
                'sport': 'sport',
                'beauté': 'beauté',
                'vêtements': 'vêtements',
                'habits': 'vêtements',
                'automobile': 'automobile',
                'voiture': 'automobile',
                'auto': 'automobile'
            };

            // Chercher une correspondance de catégorie
            const foundCategory = Object.entries(categoryKeywords).find(([keyword]) =>
                searchLower.includes(keyword)
            )?.[1];

            if (foundCategory) {
                // Filtrer par catégorie et scroller vers les produits
                setSelectedCategory(foundCategory);
                setSearchQuery('');

                const productsSection = document.getElementById('products-section');
                if (productsSection) {
                    productsSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }

                // Notification de recherche
                setTimeout(() => {
                    alert(`🎯 Recherche par catégorie !\n\n✨ Affichage des produits "${foundCategory}"\n🔍 Utilisez les filtres pour affiner votre recherche`);
                }, 800);
            } else {
                // Recherche classique (à implémenter)
                alert(`🔍 Recherche: "${searchQuery}"\n\n🎯 Résultats trouvés:\n• ${searchQuery} Pro - 299€\n• ${searchQuery} Premium - 599€\n• ${searchQuery} Standard - 199€\n\n💡 Fonctionnalité de recherche complète à implémenter !\n\n🔗 Essayez de rechercher par catégorie : gaming, audio, électronique...`);
            }
        } else {
            alert('⚠️ Veuillez saisir un terme de recherche');
        }
    };

    const handleGetStarted = () => {
        // Redirection vers la page des produits
        navigate('/products');
    };

    const handleWatchDemo = () => {
        setShowCalculatorModal(true);
    };

    const calculateImportCost = () => {
        const productValue = parseFloat(calculatorData.productValue) || 0;
        const quantity = parseInt(calculatorData.quantity) || 1;
        const weight = parseFloat(calculatorData.weight) || 1;

        // Calculs simplifiés pour la démonstration
        const totalValue = productValue * quantity;
        const shippingCost = calculateShipping(weight, calculatorData.shippingMethod);
        const customs = totalValue > 150 ? totalValue * 0.20 : 0; // TVA + droits
        const serviceFee = totalValue * 0.03; // 3% de frais de service

        return {
            productTotal: totalValue,
            shipping: shippingCost,
            customs: customs,
            serviceFee: serviceFee,
            total: totalValue + shippingCost + customs + serviceFee
        };
    };

    const calculateShipping = (weight: number, method: string) => {
        const rates = {
            express: { base: 25, perKg: 8 },
            standard: { base: 15, perKg: 5 },
            economy: { base: 8, perKg: 3 }
        };
        const rate = rates[method as keyof typeof rates] || rates.standard;
        return rate.base + (weight * rate.perKg);
    };

    // Fermer le modal avec la touche Échap
    React.useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && showCalculatorModal) {
                setShowCalculatorModal(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [showCalculatorModal]);

    const handleSubscribeNewsletter = (e: React.FormEvent) => {
        e.preventDefault();
        const emailInput = (e.target as HTMLFormElement).querySelector('input[type="email"]') as HTMLInputElement;
        const email = emailInput?.value.trim();

        if (email && email.includes('@')) {
            alert(`📧 Inscription réussie !\n\n✅ ${email} a été ajouté à notre newsletter\n🎁 Vous recevrez bientôt nos offres exclusives\n\n📈 Restez connecté pour les meilleures opportunités !`);
            emailInput.value = '';
        } else {
            alert('⚠️ Veuillez saisir une adresse email valide');
        }
    };

    const handleProductComparator = () => {
        setShowComparatorModal(true);
    };

    const handleContactExpert = () => {
        openChat();
        // Petit délai pour que le chat s'ouvre, puis envoyer un message automatique
        setTimeout(() => {
            // Le chat ouvrira automatiquement avec le message de bienvenue
        }, 300);
    };

    return (
        <div className="min-h-screen relative">
            {/* Hero Section avec vidéo en arrière-plan */}
            <div className="relative overflow-hidden min-h-screen">
                {/* Vidéo Background */}
                <div className="absolute inset-0 z-0">
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ filter: 'brightness(0.4)' }}
                    >
                        <source src="https://videos.pexels.com/video-files/4066320/4066320-uhd_2560_1440_24fps.mp4" type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-blue-900/50 to-purple-900/60"></div>
                </div>

                {/* Contenu principal */}
                <div className="relative z-20 flex items-center justify-center min-h-screen pb-32">
                    <div className="container mx-auto px-6 text-center">
                        <div className="max-w-5xl mx-auto">
                            {/* Badge */}
                            <div className="inline-flex items-center px-6 py-3 rounded-full bg-black/30 backdrop-blur-md border border-white/30 text-white text-sm md:text-base font-medium mb-8 hover:bg-black/40 transition-all duration-300 shadow-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                                ✨ {t('hero.badge', 'Nouvelle interface en cours de développement')}
                            </div>

                            {/* Titre principal */}
                            <h1 className="text-5xl md:text-6xl lg:text-8xl font-bold text-white mb-8 leading-tight tracking-tight" style={{ textShadow: '0 4px 8px rgba(0,0,0,0.8)' }}>
                                <span className="bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent drop-shadow-lg">
                                    {t('hero.title', 'Chine ton usine')}
                                </span>
                            </h1>

                            {/* Sous-titre */}
                            <p className="text-xl md:text-2xl lg:text-3xl text-gray-200 mb-12 leading-relaxed max-w-4xl mx-auto" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                                {t('hero.subtitle', 'Votre passerelle vers l\'excellence industrielle chinoise')}
                            </p>

                            {/* Boutons d'action */}
                            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
                                <button
                                    onClick={handleGetStarted}
                                    className="group relative overflow-hidden px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center gap-3 text-lg"
                                >
                                    <span className="relative z-10">{t('hero.cta.start', 'Commencer maintenant')}</span>
                                    <ChevronRightIcon className="h-6 w-6 transition-transform group-hover:translate-x-1" />
                                </button>

                                <button
                                    onClick={handleWatchDemo}
                                    className="group px-10 py-5 bg-black/30 backdrop-blur-md border border-white/30 text-white font-semibold rounded-full transition-all duration-300 hover:bg-black/40 hover:scale-105 flex items-center gap-3 text-lg shadow-lg hover:shadow-xl"
                                    style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <span>🧮 Calculateur de coûts</span>
                                </button>
                            </div>

                            {/* Barre de recherche */}
                            <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder={t('hero.search.placeholder', 'Rechercher des produits, fournisseurs...')}
                                        className="w-full px-8 py-5 text-lg bg-black/30 backdrop-blur-md border border-white/30 rounded-full text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 shadow-lg focus:shadow-xl"
                                        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
                                    />
                                    <button
                                        type="submit"
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg hover:scale-105"
                                    >
                                        {t('hero.search.button', 'Rechercher')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Statistiques */}
                <div className="absolute bottom-16 left-0 right-0 z-20">
                    <div className="container mx-auto px-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                            {stats.map((stat, index) => (
                                <div
                                    key={index}
                                    className="text-center p-6 bg-black/40 backdrop-blur-md rounded-xl border border-white/30 hover:bg-black/50 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                                >
                                    <div className="text-3xl mb-2">{stat.icon}</div>
                                    <div className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{stat.value}</div>
                                    <div className="text-sm md:text-base text-gray-200 font-medium" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Produits - UN SEUL CARROUSEL */}
            <div className="relative py-12 bg-white dark:bg-gray-900">

                {/* Carrousel TOUS LES PRODUITS Firebase */}
                <div id="products-section" className="py-16 bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/10 dark:via-blue-900/10 dark:to-cyan-900/10">
                    <div className="container mx-auto px-4 text-center mb-8">
                        <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            {selectedCategory
                                ? `🎯 Produits : ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`
                                : '🛍️ Découvrez Tous Nos Produits'
                            }
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                            {selectedCategory
                                ? `Découvrez notre sélection de produits dans la catégorie "${selectedCategory}"`
                                : 'Explorez l\'intégralité de notre catalogue avec tous les produits disponibles'
                            }
                        </p>
                    </div>

                    {/* Filtre par Catégorie */}
                    <div className="container mx-auto px-4 mb-8">
                        <CategoryFilter
                            selectedCategory={selectedCategory}
                            onCategorySelect={setSelectedCategory}
                            className="max-w-6xl mx-auto"
                        />
                    </div>

                    <FilteredProductCarousel
                        selectedCategory={selectedCategory}
                        maxProducts={50}
                        showNavigation={true}
                        autoplay={true}
                        realtime={true}
                        className="transition-all duration-500"
                    />
                </div>

                {/* Section témoignages rapide */}
                <div className="py-16 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
                    <div className="container mx-auto px-4">
                        <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
                            💬 Ce que disent nos clients
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    quote: "Service exceptionnel et produits de qualité. Je recommande vivement !",
                                    author: "Marie L.",
                                    rating: 5,
                                    avatar: "👩‍💼"
                                },
                                {
                                    quote: "Livraison rapide et prix imbattables. Mon fournisseur de confiance.",
                                    author: "Pierre D.",
                                    rating: 5,
                                    avatar: "👨‍💻"
                                },
                                {
                                    quote: "Interface moderne et facile à utiliser. Parfait pour mon entreprise.",
                                    author: "Sophie M.",
                                    rating: 5,
                                    avatar: "👩‍🎨"
                                }
                            ].map((testimonial, index) => (
                                <div
                                    key={index}
                                    className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                                >
                                    <div className="flex items-center mb-4">
                                        <div className="text-3xl mr-3">{testimonial.avatar}</div>
                                        <div>
                                            <div className="font-semibold text-gray-900 dark:text-white">
                                                {testimonial.author}
                                            </div>
                                            <div className="text-yellow-500">
                                                {'⭐'.repeat(testimonial.rating)}
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-300 italic">
                                        "{testimonial.quote}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Section contenu supplémentaire */}
            <div className="py-16 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            {t('features.title', 'Pourquoi choisir Chine ton usine ?')}
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-300">
                            {t('features.subtitle', 'Des solutions industrielles innovantes pour votre entreprise')}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
                            <div className="text-4xl mb-4">🚀</div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {t('features.fast.title', 'Livraison Rapide')}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                {t('features.fast.description', 'Expédition express depuis la Chine vers le monde entier')}
                            </p>
                        </div>

                        <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
                            <div className="text-4xl mb-4">💎</div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {t('features.quality.title', 'Qualité Premium')}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                {t('features.quality.description', 'Produits certifiés et fournisseurs vérifiés')}
                            </p>
                        </div>

                        <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
                            <div className="text-4xl mb-4">🛡️</div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {t('features.secure.title', 'Paiement Sécurisé')}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300">
                                {t('features.secure.description', 'Transactions protégées et garantie satisfaction')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Catégories Populaires */}
            <AnimatedSection animationType="fadeInUp">
                <div className="py-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900/10 dark:via-purple-900/10 dark:to-pink-900/10">
                    <div className="container mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                🏷️ Catégories Populaires
                            </h2>
                            <p className="text-xl text-gray-600 dark:text-gray-300">
                                Explorez nos secteurs d'activité les plus demandés
                            </p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                            {[
                                { name: "Électronique", icon: "📱", count: 13000, color: "from-blue-500 to-cyan-500" },
                                { name: "Accessoires", icon: "👜", count: 8000, color: "from-purple-500 to-pink-500" },
                                { name: "Mode", icon: "👕", count: 12000, color: "from-green-500 to-emerald-500" },
                                { name: "Bagagerie", icon: "🎒", count: 5000, color: "from-orange-500 to-red-500" },
                                { name: "Maison", icon: "🏠", count: 15000, color: "from-indigo-500 to-purple-500" },
                                { name: "Sport", icon: "⚽", count: 7000, color: "from-teal-500 to-blue-500" }
                            ].map((category, index) => (
                                <AnimatedSection
                                    key={index}
                                    animationType="scaleIn"
                                    delay={index * 100}
                                    className="group cursor-pointer"
                                >
                                    <div className={`p-6 bg-gradient-to-br ${category.color} rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-white text-center`}>
                                        <div className="text-3xl mb-2">{category.icon}</div>
                                        <h3 className="font-bold text-lg mb-1">{category.name}</h3>
                                        <p className="text-sm opacity-90">
                                            <AnimatedCounter end={category.count} suffix="+" /> produits
                                        </p>
                                    </div>
                                </AnimatedSection>
                            ))}
                        </div>
                    </div>
                </div>
            </AnimatedSection>

            {/* Section Services Premium */}
            <AnimatedSection animationType="fadeInUp">
                <div className="py-16 bg-white dark:bg-gray-900">
                    <div className="container mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                ⭐ Nos Services Premium
                            </h2>
                            <p className="text-xl text-gray-600 dark:text-gray-300">
                                Un accompagnement personnalisé pour votre réussite
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[
                                {
                                    title: "Sourcing Expert",
                                    description: "Notre équipe trouve les meilleurs fournisseurs pour vos besoins spécifiques",
                                    icon: "🔍",
                                    features: ["Recherche personnalisée", "Négociation des prix", "Vérification qualité"]
                                },
                                {
                                    title: "Contrôle Qualité",
                                    description: "Inspection rigoureuse avant expédition pour garantir la conformité",
                                    icon: "✅",
                                    features: ["Inspection sur site", "Tests de conformité", "Certification produits"]
                                },
                                {
                                    title: "Logistique Optimisée",
                                    description: "Solutions d'expédition adaptées à vos contraintes de délais et budget",
                                    icon: "🚢",
                                    features: ["Expédition mer/air", "Dédouanement", "Suivi temps réel"]
                                },
                                {
                                    title: "Support 24/7",
                                    description: "Assistance dédiée en français pour tous vos projets d'import",
                                    icon: "🎧",
                                    features: ["Chat en direct", "Support multilingue", "Conseiller dédié"]
                                }
                            ].map((service, index) => (
                                <AnimatedSection
                                    key={index}
                                    animationType="fadeInUp"
                                    delay={index * 200}
                                    className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500"
                                >
                                    <div className="text-4xl mb-4">{service.icon}</div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                        {service.title}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                                        {service.description}
                                    </p>
                                    <ul className="space-y-2">
                                        {service.features.map((feature, featureIndex) => (
                                            <li key={featureIndex} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </AnimatedSection>
                            ))}
                        </div>
                    </div>
                </div>
            </AnimatedSection>

            {/* Section Processus d'Achat */}
            <div className="py-16 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            📋 Comment ça marche ?
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-300">
                            Un processus simple et sécurisé en 4 étapes
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {[
                            {
                                step: "1",
                                title: "Recherche & Sélection",
                                description: "Parcourez notre catalogue ou demandez un sourcing personnalisé",
                                icon: "🔍",
                                color: "from-blue-500 to-cyan-500"
                            },
                            {
                                step: "2",
                                title: "Comparaison & Analyse",
                                description: "Comparez les produits côte à côte et analysez les meilleures options",
                                icon: "�",
                                color: "from-green-500 to-emerald-500"
                            },
                            {
                                step: "3",
                                title: "Commande & Production",
                                description: "Validation de la commande et suivi de la production en temps réel",
                                icon: "🏭",
                                color: "from-orange-500 to-red-500"
                            },
                            {
                                step: "4",
                                title: "Expédition & Livraison",
                                description: "Contrôle qualité, expédition sécurisée et livraison à destination",
                                icon: "📦",
                                color: "from-purple-500 to-pink-500"
                            }
                        ].map((process, index) => (
                            <div key={index} className="text-center">
                                <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${process.color} rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                                    {process.step}
                                </div>
                                <div className="text-3xl mb-3">{process.icon}</div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                    {process.title}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-300">
                                    {process.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Section Newsletter & CTA */}
            <div className="py-16 bg-gradient-to-br from-gray-900 to-blue-900 text-white">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            🚀 Prêt à développer votre business ?
                        </h2>
                        <p className="text-xl mb-8 opacity-90">
                            Rejoignez plus de 10 000 entrepreneurs qui nous font confiance
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                            <AnimatedSection animationType="scaleIn" delay={0}>
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
                                    <div className="text-3xl mb-2">💸</div>
                                    <div className="text-2xl font-bold mb-1">
                                        -<AnimatedCounter end={40} />%
                                    </div>
                                    <div className="text-sm opacity-90">Prix moyen vs concurrence</div>
                                </div>
                            </AnimatedSection>
                            <AnimatedSection animationType="scaleIn" delay={200}>
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
                                    <div className="text-3xl mb-2">⚡</div>
                                    <div className="text-2xl font-bold mb-1">
                                        <AnimatedCounter end={15} /> jours
                                    </div>
                                    <div className="text-sm opacity-90">Délai moyen de livraison</div>
                                </div>
                            </AnimatedSection>
                            <AnimatedSection animationType="scaleIn" delay={400}>
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
                                    <div className="text-3xl mb-2">🎯</div>
                                    <div className="text-2xl font-bold mb-1">
                                        <AnimatedCounter end={98} />%
                                    </div>
                                    <div className="text-sm opacity-90">Taux de satisfaction client</div>
                                </div>
                            </AnimatedSection>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 mb-8">
                            <h3 className="text-2xl font-bold mb-4">📧 Restez informé de nos actualités</h3>
                            <p className="mb-6 opacity-90">
                                Recevez les dernières tendances, nouveaux produits et offres exclusives
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                                <form onSubmit={handleSubscribeNewsletter} className="flex flex-col sm:flex-row gap-4 w-full">
                                    <input
                                        type="email"
                                        placeholder="Votre adresse email"
                                        className="flex-1 px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
                                    >
                                        S'abonner
                                    </button>
                                </form>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={handleProductComparator}
                                className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl"
                            >
                                🔍 Comparateur de produits
                            </button>
                            <button
                                onClick={handleContactExpert}
                                className="px-8 py-4 bg-white/20 hover:bg-white/30 border border-white/30 rounded-full font-bold text-lg transition-all duration-300"
                            >
                                📞 Parler à un expert
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section FAQ */}
            <div className="py-16 bg-gray-50 dark:bg-gray-800">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            ❓ Questions Fréquentes
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-300">
                            Tout ce que vous devez savoir sur nos services
                        </p>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {[
                                {
                                    question: "Quels sont vos délais de livraison ?",
                                    answer: "Nous proposons différentes options : express (7-10 jours), standard (15-20 jours) et économique (25-35 jours) selon vos besoins et budget."
                                },
                                {
                                    question: "Comment garantissez-vous la qualité ?",
                                    answer: "Nous effectuons des contrôles qualité systématiques, travaillons avec des fournisseurs certifiés et proposons une inspection avant expédition."
                                },
                                {
                                    question: "Quels sont vos modes de paiement ?",
                                    answer: "Nous acceptons les virements bancaires, PayPal, cartes de crédit et proposons des solutions de financement pour les gros volumes."
                                },
                                {
                                    question: "Proposez-vous un service de sourcing ?",
                                    answer: "Oui, notre équipe d'experts peut vous aider à trouver des produits spécifiques et négocier les meilleures conditions avec les fournisseurs."
                                },
                                {
                                    question: "Que se passe-t-il en cas de problème ?",
                                    answer: "Nous offrons une garantie satisfaction et un service client réactif pour résoudre rapidement tout problème rencontré."
                                },
                                {
                                    question: "Y a-t-il des quantités minimales ?",
                                    answer: "Les MOQ varient selon les produits. Nous négocions régulièrement des quantités réduites pour nos clients fidèles."
                                }
                            ].map((faq, index) => (
                                <div
                                    key={index}
                                    className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                >
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">
                                        {faq.question}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-300">
                                        {faq.answer}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Calculateur de Coûts */}
            {showCalculatorModal && (
                <>
                    {/* Overlay */}
                    <div
                        className="fixed inset-0 bg-black/80 z-50 transition-opacity duration-300 backdrop-blur-sm"
                        onClick={() => setShowCalculatorModal(false)}
                        aria-label="Fermer le calculateur"
                    />

                    {/* Modal */}
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="calculator-modal-title"
                    >
                        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl transform transition-all duration-300">
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50">
                                <div className="flex items-center gap-3">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    <h2 id="calculator-modal-title" className="text-2xl font-bold text-gray-900">
                                        🧮 Calculateur de Coûts d'Import
                                    </h2>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-500 mr-2 hidden sm:block">Échap pour fermer</span>
                                    <button
                                        onClick={() => setShowCalculatorModal(false)}
                                        className="p-2 hover:bg-red-100 text-gray-600 hover:text-red-600 rounded-full transition-all duration-200 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        title="Fermer le calculateur (Échap)"
                                        aria-label="Fermer le calculateur"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Contenu */}
                            <div className="p-6 max-h-[70vh] overflow-y-auto">
                                <div className="grid md:grid-cols-2 gap-8">
                                    {/* Formulaire */}
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                            📝 Informations de votre commande
                                        </h3>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                💰 Valeur unitaire du produit (€)
                                            </label>
                                            <input
                                                type="number"
                                                value={calculatorData.productValue}
                                                onChange={(e) => setCalculatorData({ ...calculatorData, productValue: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Ex: 25.50"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                📦 Quantité
                                            </label>
                                            <input
                                                type="number"
                                                value={calculatorData.quantity}
                                                onChange={(e) => setCalculatorData({ ...calculatorData, quantity: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Ex: 100"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                ⚖️ Poids total (kg)
                                            </label>
                                            <input
                                                type="number"
                                                value={calculatorData.weight}
                                                onChange={(e) => setCalculatorData({ ...calculatorData, weight: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="Ex: 15.5"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                🚚 Mode d'expédition
                                            </label>
                                            <select
                                                value={calculatorData.shippingMethod}
                                                onChange={(e) => setCalculatorData({ ...calculatorData, shippingMethod: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option value="economy">🐌 Économique (25-35 jours)</option>
                                                <option value="standard">📦 Standard (15-20 jours)</option>
                                                <option value="express">⚡ Express (7-10 jours)</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                🌍 Pays de destination
                                            </label>
                                            <select
                                                value={calculatorData.country}
                                                onChange={(e) => setCalculatorData({ ...calculatorData, country: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option value="france">🇫🇷 France</option>
                                                <option value="germany">🇩🇪 Allemagne</option>
                                                <option value="spain">🇪🇸 Espagne</option>
                                                <option value="italy">🇮🇹 Italie</option>
                                                <option value="belgium">🇧🇪 Belgique</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Résultats */}
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                            📊 Estimation des coûts
                                        </h3>

                                        {(() => {
                                            const costs = calculateImportCost();
                                            const formatPrice = (price: number) => `${price.toFixed(2)}€`;

                                            return (
                                                <div className="bg-gradient-to-br from-blue-50 to-green-50 p-6 rounded-xl border border-blue-100">
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">🛍️ Produits ({calculatorData.quantity || 0} unités)</span>
                                                            <span className="font-semibold">{formatPrice(costs.productTotal)}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">🚚 Transport ({calculatorData.weight || 0} kg)</span>
                                                            <span className="font-semibold">{formatPrice(costs.shipping)}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">🏛️ Douanes & TVA</span>
                                                            <span className="font-semibold">{formatPrice(costs.customs)}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">💼 Frais de service (3%)</span>
                                                            <span className="font-semibold">{formatPrice(costs.serviceFee)}</span>
                                                        </div>
                                                        <div className="border-t border-gray-300 pt-3">
                                                            <div className="flex justify-between items-center">
                                                                <span className="text-lg font-bold text-gray-900">💰 TOTAL</span>
                                                                <span className="text-2xl font-bold text-green-600">{formatPrice(costs.total)}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 p-4 bg-white/80 rounded-lg">
                                                        <h4 className="font-semibold text-gray-900 mb-2">📈 Économies potentielles</h4>
                                                        <div className="text-sm text-gray-700 space-y-1">
                                                            <div>• Transport groupé : -15%</div>
                                                            <div>• Commande {'>'} 1000€ : -5% service</div>
                                                            <div>• Client VIP : transport gratuit</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                        {/* Informations complémentaires */}
                                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                                            <h4 className="font-semibold text-yellow-800 mb-2">ℹ️ Informations importantes</h4>
                                            <ul className="text-sm text-yellow-700 space-y-1">
                                                <li>• Prix indicatifs, devis précis sur demande</li>
                                                <li>• Droits de douane variables selon produit</li>
                                                <li>• Assurance transport recommandée</li>
                                                <li>• Délais donnés à titre indicatif</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-gray-200">
                                    <button
                                        onClick={() => {
                                            setShowCalculatorModal(false);
                                            handleProductComparator();
                                        }}
                                        className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105"
                                    >
                                        � Comparer des produits
                                    </button>
                                    <button
                                        onClick={() => setShowCalculatorModal(false)}
                                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                                    >
                                        ⏰ Plus tard
                                    </button>
                                    <button
                                        onClick={() => setShowCalculatorModal(false)}
                                        className="px-6 py-3 bg-red-100 hover:bg-red-200 text-red-700 border border-red-200 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
                                    >
                                        ❌ Fermer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Icône du panier flottante */}
            <div className="fixed top-6 right-6 z-40">
                <div className="bg-white rounded-full shadow-lg p-2">
                    <CartIcon />
                </div>
            </div>

            {/* Chat Support */}
            <ChatSupport
                isOpen={isChatOpen}
                onClose={closeChat}
                onOpenCalculator={() => {
                    setShowCalculatorModal(true);
                    closeChat();
                }}
            />

            {/* Comparateur de Produits */}
            <ProductComparator
                isOpen={showComparatorModal}
                onClose={() => setShowComparatorModal(false)}
            />

            {/* Bouton Chat flottant */}
            {!isChatOpen && (
                <ChatButton
                    onClick={openChat}
                    hasUnreadMessages={unreadCount > 0}
                />
            )}
        </div>
    );
};

export default HomePageFixed;
