import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, MessageCircle, ShoppingCart, Filter, X, Star, MapPin, Shield, CheckSquare, Square, Package, Search } from 'lucide-react';
import { useProducts, useProductFilters, ProductListItem } from '../hooks/useProducts';
import { useFavorites } from '../context/FavoritesContext';
import { useQuote } from '../context/QuoteContext';
import { useToast } from '../components/ToastNotification';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLanguage } from '../context/LanguageContext';
import { useProductTranslation } from '../hooks/useProductTranslation';
import ContactSupplierModal from '../components/ContactSupplierModal';
import ProductImage from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { quoteService } from '../services/quoteService';
import { formatProductPrice, getStandardizedPrice } from '../utils/priceUtils';

const categories = ['Toutes', 'Électronique', 'Mode', 'Bagagerie', 'Maison', 'Accessoires'];

const ProductsPageB2B: React.FC = () => {
    const { t } = useLanguage();
    const { translateProductNameSmart } = useProductTranslation();
    const { user } = useAuth();

    // Récupération des produits depuis Firebase
    const { products, loading, error } = useProducts();
    const { filteredProducts, filters, updateFilters, clearFilters } = useProductFilters(products);

    // Contextes pour favoris et devis
    const { toggleFavorite, isFavorite } = useFavorites();
    const { getItemQuantity, items, getTotalPrice, getTotalItems } = useQuote();
    const { showToast } = useToast();

    // États locaux
    const [selectedProduct, setSelectedProduct] = useState<ProductListItem | null>(null);
    const [showQuickView, setShowQuickView] = useState(false);
    const [quantities] = useState<Record<string, number>>({});
    const [showFilters, setShowFilters] = useState(false);

    // États pour la sélection multiple
    const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
    const [bulkMode, setBulkMode] = useState(false);

    // États pour l'ajout au devis
    const [addingToQuote, setAddingToQuote] = useState<Set<string>>(new Set());    // États pour le modal de contact fournisseur
    const [showContactModal, setShowContactModal] = useState(false);
    const [contactProduct, setContactProduct] = useState<ProductListItem | null>(null);

    const getQuantity = (productId: string) => {
        const product = products.find(p => p.id === productId);
        const productMoq = typeof product?.moq === 'number' ? product.moq : 1;
        return quantities[productId] || productMoq;
    };

    const openQuickView = (product: ProductListItem) => {
        setSelectedProduct(product);
        setShowQuickView(true);
        document.body.style.overflow = 'hidden';
    };

    const closeQuickView = () => {
        setShowQuickView(false);
        setSelectedProduct(null);
        document.body.style.overflow = 'unset';
    };

    // Fonction pour ajouter au devis (même logique que ProductDetailPageB2B)
    const handleAddToQuote = async (product: ProductListItem) => {
        const productId = product.id!;

        if (!user) {
            showToast('Veuillez vous connecter pour ajouter au devis', 'error');
            return;
        }

        if (!product) {
            showToast('Erreur : produit non trouvé', 'error');
            return;
        }

        // Marquer le produit comme en cours d'ajout
        setAddingToQuote(prev => new Set(prev).add(productId));

        try {
            const userId = user.uid || user.id;
            const quantity = getQuantity(productId);
            const productName = typeof product.name === 'string' ? product.name : 'Produit';
            const translatedName = translateProductNameSmart(productName);

            // Utiliser le prix standardisé pour les calculs
            const unitPrice = getStandardizedPrice(product.price);

            const request = {
                productId: productId,
                productName: translatedName,
                quantity: quantity,
                unitPrice: unitPrice,
                supplierName: typeof product.supplier === 'object' ? product.supplier.name : (product.supplier || 'Fournisseur inconnu'),
                supplierId: typeof product.supplier === 'object' ? product.supplier.id : (product.supplier || 'unknown'),
                image: product.image || '',
                category: product.category
            };

            const response = await quoteService.addToQuote(userId, request);

            if (response.success) {
                showToast(`${translatedName} ajouté au devis (${quantity} unités)`, 'success', 'cart');

                // Notifier le dashboard de la mise à jour
                window.dispatchEvent(new CustomEvent('quoteUpdated', {
                    detail: {
                        action: 'add',
                        productId: request.productId,
                        productName: request.productName,
                        userId: userId
                    }
                }));

                localStorage.setItem('lastQuoteUpdate', Date.now().toString());

            } else {
                showToast(response.message || 'Erreur lors de l\'ajout au devis', 'error');
            }
        } catch (error) {
            showToast('Erreur lors de l\'ajout au devis', 'error');
        } finally {
            // Retirer le produit de la liste des produits en cours d'ajout
            setAddingToQuote(prev => {
                const newSet = new Set(prev);
                newSet.delete(productId);
                return newSet;
            });
        }
    };

    // Fonctions pour la sélection multiple
    const toggleProductSelection = (productId: string) => {
        const newSelected = new Set(selectedProducts);
        if (newSelected.has(productId)) {
            newSelected.delete(productId);
        } else {
            newSelected.add(productId);
        }
        setSelectedProducts(newSelected);
    };

    const handleBulkAddToQuote = async () => {
        if (!user) {
            showToast('Veuillez vous connecter pour ajouter au devis', 'error');
            return;
        }

        let addedCount = 0;
        let failedCount = 0;

        for (const productId of selectedProducts) {
            const product = products.find(p => p.id === productId);
            if (product) {
                try {
                    const userId = user.uid || user.id;
                    const quantity = getQuantity(productId);
                    const productName = typeof product.name === 'string' ? product.name : 'Produit';
                    const translatedName = translateProductNameSmart(productName);

                    // Utiliser le prix standardisé pour les calculs
                    const unitPrice = getStandardizedPrice(product.price);

                    const request = {
                        productId: productId,
                        productName: translatedName,
                        quantity: quantity,
                        unitPrice: unitPrice,
                        supplierName: typeof product.supplier === 'object' ? product.supplier.name : (product.supplier || 'Fournisseur inconnu'),
                        supplierId: typeof product.supplier === 'object' ? product.supplier.id : (product.supplier || 'unknown'),
                        image: product.image || '',
                        category: product.category
                    };

                    const response = await quoteService.addToQuote(userId, request);

                    if (response.success) {
                        addedCount++;
                    } else {
                        failedCount++;
                    }
                } catch (error) {
                    failedCount++;
                }
            }
        }

        setSelectedProducts(new Set());
        setBulkMode(false);

        if (addedCount > 0) {
            showToast(`${addedCount} produit(s) ajouté(s) au devis${failedCount > 0 ? ` (${failedCount} échec(s))` : ''}`, 'success', 'cart');

            // Notifier le dashboard
            window.dispatchEvent(new CustomEvent('quoteUpdated', {
                detail: {
                    action: 'bulk_add',
                    count: addedCount,
                    userId: user.uid || user.id
                }
            }));

            localStorage.setItem('lastQuoteUpdate', Date.now().toString());
        } else {
            showToast('Aucun produit n\'a pu être ajouté au devis', 'error');
        }
    }; const selectAllProducts = () => {
        const allProductIds = new Set(filteredProducts.map(p => p.id!));
        setSelectedProducts(allProductIds);
    };

    const clearSelection = () => {
        setSelectedProducts(new Set());
    };

    // Calculer le total du devis actuel
    const quoteTotal = getTotalPrice();
    const quoteItemCount = getTotalItems();

    // Fonctions pour le modal de contact fournisseur
    const openContactModal = (product: ProductListItem) => {
        setContactProduct(product);
        setShowContactModal(true);
        document.body.style.overflow = 'hidden';
    };

    const closeContactModal = () => {
        setShowContactModal(false);
        setContactProduct(null);
        document.body.style.overflow = 'unset';
    };

    // Fermer avec la touche Échap
    React.useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && showQuickView) {
                closeQuickView();
            }
        };

        if (showQuickView) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [showQuickView]);

    // Fermer en cliquant en dehors du modal
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            closeQuickView();
        }
    };

    // Affichage du chargement
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <LoadingSpinner />
            </div>
        );
    }

    // Affichage des erreurs
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('erreur')}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        {t('ressayer')}</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Résumé du devis en cours */}
            {items && items.length > 0 && (
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Package size={24} />
                                <div>
                                    <div className="font-semibold">Devis en cours</div>
                                    <div className="text-sm opacity-90">
                                        {items.length} produit(s) • {quoteItemCount} unité(s)
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-bold">{quoteTotal.toFixed(2)}€</div>
                                <Link
                                    to="/dashboard"
                                    className="text-sm hover:underline opacity-90"
                                >
                                    Voir le devis →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* En-tête avec filtres */}
            <div className="bg-white dark:bg-gray-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                Produits B2B
                            </h1>
                            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                                <p className="text-gray-600 dark:text-gray-400">
                                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                                        {filteredProducts.length}
                                    </span> produits disponibles
                                    {filteredProducts.length !== products.length && (
                                        <span className="text-gray-500">
                                            {" "}sur {products.length} au total
                                        </span>
                                    )}
                                </p>
                                
                                {/* Statistiques rapides */}
                                <div className="flex items-center gap-3 text-xs">
                                    <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full">
                                        <Shield size={12} />
                                        {products.filter(p => p.supplier.verified).length} vérifiés
                                    </div>
                                    <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-full">
                                        <Package size={12} />
                                        {categories.length - 1} catégories
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                            {/* Tri rapide */}
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Trier par:
                                </label>
                                <select className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                    <option value="newest">Plus récents</option>
                                    <option value="price-asc">Prix croissant</option>
                                    <option value="price-desc">Prix décroissant</option>
                                    <option value="moq-asc">MOQ croissant</option>
                                    <option value="name">Nom A-Z</option>
                                </select>
                            </div>

                            {/* Mode sélection multiple */}
                            <button
                                onClick={() => {
                                    setBulkMode(!bulkMode);
                                    if (bulkMode) {
                                        setSelectedProducts(new Set());
                                    }
                                }}
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${bulkMode
                                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                                    }`}
                            >
                                {bulkMode ? <CheckSquare size={20} /> : <Square size={20} />}
                                {bulkMode ? 'Sélection active' : 'Sélection multiple'}
                            </button>

                            {/* Bouton filtres amélioré */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl transition-all duration-300 ${showFilters
                                        ? 'bg-blue-600 text-white shadow-lg scale-105'
                                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm hover:shadow-md'
                                    }`}
                                >
                                    <Filter size={20} />
                                    <span className="font-medium">
                                        {showFilters ? 'Masquer filtres' : 'Filtres avancés'}
                                    </span>
                                    {/* Indicateur de filtres actifs */}
                                    {(filters.category !== 'Toutes' || 
                                      filters.priceRange.min > 0 || 
                                      filters.priceRange.max < 1000 || 
                                      (filters.moqRange?.min || 0) > 0 || 
                                      (filters.moqRange?.max || 1000) < 1000) && (
                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse">
                                            <div className="absolute inset-0 bg-red-400 rounded-full animate-ping"></div>
                                        </div>
                                    )}
                                </button>
                                
                                {/* Compteur de filtres actifs */}
                                {(filters.category !== 'Toutes' || 
                                  filters.priceRange.min > 0 || 
                                  filters.priceRange.max < 1000 || 
                                  (filters.moqRange?.min || 0) > 0 || 
                                  (filters.moqRange?.max || 1000) < 1000) && (
                                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full shadow-lg">
                                        {[
                                            filters.category !== 'Toutes',
                                            filters.priceRange.min > 0 || filters.priceRange.max < 1000,
                                            (filters.moqRange?.min || 0) > 0 || (filters.moqRange?.max || 1000) < 1000
                                        ].filter(Boolean).length} actif(s)
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contrôles de sélection multiple */}
                    {bulkMode && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                        {selectedProducts.size} produit(s) sélectionné(s)
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={selectAllProducts}
                                            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                        >
                                            Tout sélectionner
                                        </button>
                                        <button
                                            onClick={clearSelection}
                                            className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                                        >
                                            Désélectionner
                                        </button>
                                    </div>
                                </div>
                                {selectedProducts.size > 0 && (
                                    <button
                                        onClick={handleBulkAddToQuote}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        <ShoppingCart size={18} />
                                        Ajouter au devis ({selectedProducts.size})
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Panneau de filtres modernisé avec animation */}
                    <div className={`transition-all duration-500 ease-in-out overflow-hidden ${showFilters ? 'max-h-[800px] opacity-100 mt-6' : 'max-h-0 opacity-0 mt-0'}`}>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-transform duration-300">
                            {/* En-tête des filtres */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-600 text-white rounded-lg">
                                            <Filter size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                Filtres avancés
                                            </h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Affinez votre recherche parmi {products.length} produits
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={clearFilters}
                                            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                        >
                                            Réinitialiser
                                        </button>
                                        <button
                                            onClick={() => setShowFilters(false)}
                                            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Contenu des filtres */}
                            <div className="p-6">
                                {/* Barre de recherche */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                                        <div className="flex items-center gap-2">
                                            <Search size={16} className="text-blue-600" />
                                            Recherche par nom de produit
                                        </div>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Rechercher un produit..."
                                            className="w-full px-4 py-3 pl-12 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all hover:border-blue-400"
                                        />
                                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                                    {/* Filtre par catégorie */}
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Package size={16} className="text-blue-600" />
                                                Catégorie
                                            </div>
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={filters.category}
                                                onChange={(e) => updateFilters({ category: e.target.value })}
                                                className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white appearance-none cursor-pointer transition-all hover:border-blue-400"
                                            >
                                                {categories.map(category => (
                                                    <option key={category} value={category}>
                                                        {category}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>
                                        </div>
                                        {filters.category !== 'Toutes' && (
                                            <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                                                <CheckSquare size={14} />
                                                Filtré par: {filters.category}
                                            </div>
                                        )}
                                    </div>

                                    {/* Filtre par prix */}
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-blue-600">€</span>
                                                Fourchette de prix
                                            </div>
                                        </label>
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        placeholder="Min"
                                                        value={filters.priceRange.min === 0 ? '' : filters.priceRange.min}
                                                        onChange={(e) => updateFilters({
                                                            priceRange: { ...filters.priceRange, min: e.target.value === '' ? 0 : Number(e.target.value) }
                                                        })}
                                                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all hover:border-blue-400"
                                                    />
                                                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">€</span>
                                                </div>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        placeholder="Max"
                                                        value={filters.priceRange.max === 1000 ? '' : filters.priceRange.max}
                                                        onChange={(e) => updateFilters({
                                                            priceRange: { ...filters.priceRange, max: e.target.value === '' ? 1000 : Number(e.target.value) }
                                                        })}
                                                        className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all hover:border-blue-400"
                                                    />
                                                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">€</span>
                                                </div>
                                            </div>
                                            {(filters.priceRange.min > 0 || filters.priceRange.max < 1000) && (
                                                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                                                    <CheckSquare size={14} />
                                                    Prix: {filters.priceRange.min}€ - {filters.priceRange.max}€
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Filtre par MOQ */}
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-2 mb-2">
                                                <ShoppingCart size={16} className="text-blue-600" />
                                                Quantité minimum (MOQ)
                                            </div>
                                        </label>
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <input
                                                    type="number"
                                                    placeholder="Min"
                                                    value={(filters.moqRange?.min || 0) === 0 ? '' : (filters.moqRange?.min || 0)}
                                                    onChange={(e) => updateFilters({
                                                        moqRange: { ...filters.moqRange, min: e.target.value === '' ? 0 : Number(e.target.value) }
                                                    })}
                                                    className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all hover:border-blue-400"
                                                />
                                                <input
                                                    type="number"
                                                    placeholder="Max"
                                                    value={(filters.moqRange?.max || 1000) === 1000 ? '' : (filters.moqRange?.max || 1000)}
                                                    onChange={(e) => updateFilters({
                                                        moqRange: { ...filters.moqRange, max: e.target.value === '' ? 1000 : Number(e.target.value) }
                                                    })}
                                                    className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white transition-all hover:border-blue-400"
                                                />
                                            </div>
                                            {((filters.moqRange?.min || 0) > 0 || (filters.moqRange?.max || 1000) < 1000) && (
                                                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                                                    <CheckSquare size={14} />
                                                    MOQ: {filters.moqRange?.min || 0} - {filters.moqRange?.max || 1000}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Filtres rapides */}
                                    <div className="space-y-3">
                                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Star size={16} className="text-blue-600" />
                                                Filtres rapides
                                            </div>
                                        </label>
                                        <div className="space-y-2">
                                            {/* Fournisseurs vérifiés */}
                                            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    id="verified-suppliers"
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                                />
                                                <label htmlFor="verified-suppliers" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                                    <Shield size={14} className="text-green-500" />
                                                    Fournisseurs vérifiés
                                                </label>
                                            </div>

                                            {/* Produits en promotion */}
                                            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    id="on-sale"
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                                />
                                                <label htmlFor="on-sale" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                                    <span className="text-red-500">%</span>
                                                    En promotion
                                                </label>
                                            </div>

                                            {/* MOQ bas */}
                                            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    id="low-moq"
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                                />
                                                <label htmlFor="low-moq" className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                                    <Package size={14} className="text-blue-500" />
                                                    MOQ ≤ 50 unités
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Résumé des filtres actifs */}
                                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Résultats filtrés:
                                            </span>
                                            <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm font-semibold">
                                                {filteredProducts.length} produit(s)
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={clearFilters}
                                                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm"
                                            >
                                                Effacer filtres
                                            </button>
                                            <button
                                                onClick={() => setShowFilters(false)}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                            >
                                                Appliquer
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grille de produits */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => {
                        const quantity = getQuantity(product.id!);
                        const hasDiscount = product.discount && quantity >= product.discount.minQty;
                        const isProductInQuote = getItemQuantity(product.id!) > 0;

                        // S'assurer que le nom est une chaîne
                        const productName = typeof product.name === 'string' ? product.name : 'Produit';
                        const translatedName = translateProductNameSmart(productName);

                        return (
                            <div
                                key={product.id}
                                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border overflow-hidden group relative ${bulkMode && selectedProducts.has(product.id!)
                                    ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                                    : isProductInQuote
                                        ? 'border-green-500 dark:border-green-600'
                                        : 'border-gray-200 dark:border-gray-700'
                                    }`}
                            >
                                {/* Checkbox pour sélection multiple */}
                                {bulkMode && (
                                    <div className="absolute top-4 left-4 z-10">
                                        <button
                                            onClick={() => toggleProductSelection(product.id!)}
                                            className={`p-2 rounded-full transition-all duration-300 ${selectedProducts.has(product.id!)
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-white/90 text-gray-600 hover:bg-blue-50'
                                                }`}
                                        >
                                            {selectedProducts.has(product.id!) ? (
                                                <CheckSquare size={20} />
                                            ) : (
                                                <Square size={20} />
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* Badge devis */}
                                {isProductInQuote && (
                                    <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 z-10">
                                        <ShoppingCart size={12} />
                                        Dans le devis
                                    </div>
                                )}

                                {/* Image du produit */}
                                <div className="relative overflow-hidden">
                                    <ProductImage
                                        src={product.image}
                                        alt={translatedName}
                                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                                        loading="lazy"
                                        debug={false}
                                        category={product.category}
                                        productName={translatedName}
                                    />

                                    {/* Boutons en overlay - cachés en mode sélection */}
                                    {!bulkMode && (
                                        <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            <button
                                                onClick={() => {
                                                    toggleFavorite(product.id!);
                                                    const isFav = isFavorite(product.id!);
                                                    showToast(
                                                        isFav ? `${translatedName} retiré des favoris` : `${translatedName} ajouté aux favoris`,
                                                        'success',
                                                        'heart'
                                                    );
                                                }}
                                                className={`p-2 rounded-full transition-all duration-300 ${isFavorite(product.id!)
                                                    ? 'bg-red-500 text-white'
                                                    : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
                                                    }`}
                                            >
                                                <Heart size={18} fill={isFavorite(product.id!) ? 'currentColor' : 'none'} />
                                            </button>

                                            <button
                                                onClick={() => openQuickView(product)}
                                                className="p-2 bg-white text-gray-600 rounded-full hover:bg-blue-50 hover:text-blue-500 transition-all duration-300"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Badge de réduction */}
                                    {hasDiscount && (
                                        <div className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                                            -{typeof product.discount?.percentage === 'number' ? product.discount.percentage : 0}%
                                        </div>
                                    )}

                                    {/* Badge vérifié */}
                                    {product.supplier.verified && (
                                        <div className="absolute bottom-4 left-4 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                            <Shield size={12} />
                                            {t('vrifi')}                  </div>
                                    )}
                                </div>

                                {/* Contenu de la carte */}
                                <div className="p-6">
                                    {/* Titre et prix */}
                                    <div className="mb-4">
                                        <Link
                                            to={`/product/${product.id}`}
                                            className="block hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                        >
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                                {translatedName}
                                            </h3>
                                        </Link>

                                        <div className="flex items-center justify-between">
                                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                                {formatProductPrice(product.price)}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                MOQ: {typeof product.moq === 'number' ? product.moq : 1}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Informations fournisseur */}
                                    <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            {typeof product.supplier?.name === 'string' ? product.supplier.name : 'Fournisseur'}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <MapPin size={12} className="text-gray-400" />
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {typeof product.supplier?.location === 'string' ? product.supplier.location : 'Localisation inconnue'}
                                            </span>
                                            <div className="flex items-center gap-1 ml-auto">
                                                <Star size={12} className="text-yellow-400 fill-current" />
                                                <span className="text-xs text-gray-600 dark:text-gray-300">
                                                    {typeof product.supplier?.rating === 'number' ? product.supplier.rating : 4.5}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Prix unitaire */}
                                    <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Prix unitaire</span>
                                            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                {formatProductPrice(product.price)}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Boutons d'action */}
                                    <div className="space-y-2">
                                        {bulkMode ? (
                                            <button
                                                onClick={() => toggleProductSelection(product.id!)}
                                                className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${selectedProducts.has(product.id!)
                                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                                                    }`}
                                            >
                                                {selectedProducts.has(product.id!) ? (
                                                    <>
                                                        <CheckSquare size={18} />
                                                        Sélectionné
                                                    </>
                                                ) : (
                                                    <>
                                                        <Square size={18} />
                                                        Sélectionner
                                                    </>
                                                )}
                                            </button>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => handleAddToQuote(product)}
                                                    disabled={addingToQuote.has(product.id!)}
                                                    className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${addingToQuote.has(product.id!)
                                                        ? 'bg-gray-400 text-white cursor-not-allowed'
                                                        : isProductInQuote
                                                            ? 'bg-green-600 text-white hover:bg-green-700'
                                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                                        }`}
                                                >
                                                    <ShoppingCart size={18} />
                                                    {addingToQuote.has(product.id!)
                                                        ? 'Ajout en cours...'
                                                        : isProductInQuote
                                                            ? 'Déjà dans le devis'
                                                            : 'Ajouter au devis'
                                                    }
                                                </button>

                                                <button
                                                    onClick={() => openContactModal(product)}
                                                    className="w-full py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <MessageCircle size={16} />
                                                    {t('contacter')}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Message si aucun produit */}
                {filteredProducts.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                            <ShoppingCart size={64} className="mx-auto" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {t('aucun.produit.trouv')}               </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                            Essayez de modifier vos filtres ou de rechercher autre chose
                        </p>
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            {t('effacer.les.filtres')}              </button>
                    </div>
                )}
            </div>

            {/* Modal aperçu rapide */}
            {showQuickView && selectedProduct && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={handleBackdropClick}
                >
                    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {translateProductNameSmart(typeof selectedProduct.name === 'string' ? selectedProduct.name : 'Produit')}
                                </h2>
                                <button
                                    onClick={closeQuickView}
                                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <ProductImage
                                src={selectedProduct.image}
                                alt={translateProductNameSmart(typeof selectedProduct.name === 'string' ? selectedProduct.name : 'Produit')}
                                className="w-full h-64 object-cover rounded-lg mb-4"
                                loading="eager"
                                category={selectedProduct.category}
                                productName={translateProductNameSmart(typeof selectedProduct.name === 'string' ? selectedProduct.name : 'Produit')}
                            />

                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                {selectedProduct.description}
                            </p>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{t('prix.unitaire')}</span>
                                    <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                        {formatProductPrice(selectedProduct.price)}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{t('moq')}</span>
                                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                                        {typeof selectedProduct.moq === 'number' ? selectedProduct.moq : 1}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <Link
                                    to={`/product/${selectedProduct.id}`}
                                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold text-center hover:bg-blue-700 transition-colors"
                                    onClick={closeQuickView}
                                >
                                    {t('voir.dtails')}               </Link>
                                <button
                                    onClick={() => handleAddToQuote(selectedProduct)}
                                    disabled={selectedProduct && addingToQuote.has(selectedProduct.id!)}
                                    className={`flex-1 py-3 rounded-lg font-semibold transition-colors ${selectedProduct && addingToQuote.has(selectedProduct.id!)
                                        ? 'bg-gray-400 text-white cursor-not-allowed'
                                        : 'bg-green-600 text-white hover:bg-green-700'
                                        }`}
                                >
                                    {selectedProduct && addingToQuote.has(selectedProduct.id!)
                                        ? 'Ajout en cours...'
                                        : t('ajouter.au.devis')
                                    }
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de contact fournisseur */}
            <ContactSupplierModal
                isOpen={showContactModal}
                onClose={closeContactModal}
                product={contactProduct}
                quantity={contactProduct ? getQuantity(contactProduct.id!) : 0}
            />
        </div>
    );
};

export default ProductsPageB2B;
