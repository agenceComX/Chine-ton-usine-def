import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ShoppingCart,
    Package,
    TrendingUp,
    Clock,
    Star,
    FileText,
    Bell,
    Trash2,
    X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { quoteService } from '../services/quoteService';
import { Quote } from '../types/quote';
import LoadingSpinner from '../components/LoadingSpinner';

// Types locaux pour les notifications
interface LocalNotification {
    id: string;
    title: string;
    message: string;
    type: 'success' | 'warning' | 'error' | 'info' | 'order' | 'payment' | 'shipment' | 'system';
    isRead: boolean;
    createdAt: Date;
    userId: string;
}

const ClientDashboard: React.FC = () => {
    const { user, loading: authLoading } = useAuth();

    const currentUser = user;

    const [quote, setQuote] = useState<Quote | null>(null);
    const [notificationsList, setNotificationsList] = useState<LocalNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingQuotes: 0,
        completedOrders: 0,
        totalSpent: 0
    });

    // Fonction pour recharger les données du devis
    const refreshQuoteData = async () => {
        if (!currentUser?.uid && !currentUser?.id) {
            console.log('❌ Pas d\'utilisateur pour le rafraîchissement');
            return;
        }

        const userId = currentUser.uid || currentUser.id;
        console.log('🔄 Rechargement des données du devis pour:', userId);

        try {
            const freshQuote = await quoteService.getCurrentQuote(userId);
            console.log('📦 Devis rechargé:', freshQuote);
            setQuote(freshQuote);
        } catch (error) {
            console.error('❌ Erreur lors du rechargement du devis:', error);
        } finally {
            setLoading(false);
        }
    };

    // Charger les données au démarrage
    useEffect(() => {
        if (!currentUser?.uid && !currentUser?.id) {
            console.log('❌ Pas d\'utilisateur connecté');
            setLoading(false);
            return;
        }

        console.log('🚀 Initialisation du tableau de bord pour:', currentUser.email || currentUser.id);

        const loadData = async () => {
            try {
                setLoading(true);
                await refreshQuoteData();

                // Charger les notifications (simulées pour l'instant)
                try {
                    setNotificationsList([]);
                } catch (error) {
                    console.log('⚠️ Erreur lors du chargement des notifications:', error);
                    setNotificationsList([]);
                }

                // Charger les statistiques
                setStats({
                    totalOrders: 12,
                    pendingQuotes: 3,
                    completedOrders: 9,
                    totalSpent: 15420
                });

            } catch (error) {
                console.error('❌ Erreur lors du chargement des données:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();

        // Event listeners pour la synchronisation
        const handleQuoteUpdate = (_event: CustomEvent) => {
            console.log('🔄 Event quote update reçu');
            refreshQuoteData();
        };

        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === 'quote-updated') {
                console.log('🔄 Changement localStorage détecté');
                refreshQuoteData();
            }
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                console.log('🔄 Page redevenue visible, rechargement...');
                refreshQuoteData();
            }
        };

        const handleFocus = () => {
            console.log('🔄 Fenêtre refocusée, rechargement...');
            refreshQuoteData();
        };

        const handlePageLoad = () => {
            console.log('🔄 Page rechargée, actualisation des données...');
            refreshQuoteData();
        };

        // Ajouter les event listeners
        window.addEventListener('quote-update', handleQuoteUpdate as EventListener);
        window.addEventListener('storage', handleStorageChange);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('focus', handleFocus);
        window.addEventListener('load', handlePageLoad);

        return () => {
            window.removeEventListener('quote-update', handleQuoteUpdate as EventListener);
            window.removeEventListener('storage', handleStorageChange);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('load', handlePageLoad);
        };
    }, [currentUser]);

    // Fonction pour supprimer un élément du devis
    const handleRemoveItem = async (itemId: string) => {
        if (!currentUser?.uid && !currentUser?.id) {
            console.log('❌ Pas d\'utilisateur pour supprimer l\'élément');
            return;
        }

        const userId = currentUser.uid || currentUser.id;
        console.log('🗑️ Suppression de l\'élément:', itemId);

        try {
            const result = await quoteService.removeFromQuote(userId, itemId);
            if (result.success) {
                await refreshQuoteData();
            } else {
                console.error('❌ Erreur lors de la suppression:', result.message);
            }
        } catch (error) {
            console.error('❌ Erreur lors de la suppression:', error);
        }
    };

    // Fonction pour vider le devis
    const handleClearQuote = async () => {
        if (!currentUser?.uid && !currentUser?.id) {
            console.log('❌ Pas d\'utilisateur pour vider le devis');
            return;
        }

        const userId = currentUser.uid || currentUser.id;
        console.log('🗑️ Vidage du devis');

        try {
            const result = await quoteService.clearQuote(userId);
            if (result.success) {
                await refreshQuoteData();
            } else {
                console.error('❌ Erreur lors du vidage:', result.message);
            }
        } catch (error) {
            console.error('❌ Erreur lors du vidage:', error);
        }
    };

    if (authLoading || loading) {
        return <LoadingSpinner message="Chargement du tableau de bord..." />;
    }

    if (!currentUser) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                        Connexion requise
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Veuillez vous connecter pour accéder au tableau de bord
                    </p>
                    <Link
                        to="/login"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Se connecter
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Tableau de bord
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Bienvenue {currentUser.email || 'Utilisateur'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                                <ShoppingCart className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Commandes totales</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.totalOrders}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Devis en cours</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.pendingQuotes}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                                <Package className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Commandes livrées</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.completedOrders}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex items-center">
                            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div className="ml-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total dépensé</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.totalSpent.toLocaleString()}€
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                                    <FileText className="w-5 h-5 mr-2" />
                                    Devis actuel
                                </h2>
                            </div>

                            <div className="p-6">
                                {!quote || quote.items.length === 0 ? (
                                    <div className="text-center py-8">
                                        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                            Aucun devis en cours
                                        </h3>
                                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                                            Commencez par ajouter des produits à votre devis
                                        </p>
                                        <Link
                                            to="/products"
                                            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                        >
                                            Parcourir les produits
                                        </Link>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                                Devis #{quote.id.slice(-8)}
                                            </h3>
                                            <div className="flex items-center space-x-2">
                                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                                    {quote.items.length} article(s)
                                                </span>
                                                <button
                                                    onClick={handleClearQuote}
                                                    className="px-2 py-1 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                    title="Vider le devis"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            {quote.items.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                    <div className="flex items-center space-x-3">
                                                        <img
                                                            src={item.image || 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop&auto=format'}
                                                            alt={item.productName}
                                                            className="w-12 h-12 rounded-lg object-cover"
                                                        />
                                                        <div>
                                                            <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                                {item.productName}
                                                            </h4>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                {item.supplierName}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            Quantité: {item.quantity}
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                                {item.totalPrice.toFixed(2)}€
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {item.unitPrice.toFixed(2)}€/unité
                                                            </p>
                                                        </div>
                                                        <button
                                                            onClick={() => handleRemoveItem(item.id)}
                                                            className="p-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                            title="Supprimer cet article"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                                    Total
                                                </span>
                                                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                                    {quote.totalAmount.toFixed(2)}€
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex space-x-3">
                                            <Link
                                                to="/products"
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 px-4 rounded-lg transition-colors"
                                            >
                                                Ajouter des produits
                                            </Link>
                                            <Link
                                                to="/quotes"
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white text-center py-2 px-4 rounded-lg transition-colors"
                                            >
                                                Finaliser le devis
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center">
                                    <Bell className="w-5 h-5 mr-2" />
                                    Notifications récentes
                                </h2>
                            </div>
                            <div className="p-6">
                                {notificationsList.length === 0 ? (
                                    <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                                        Aucune notification
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {notificationsList.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`p-3 rounded-lg border-l-4 ${notification.type === 'success'
                                                    ? 'border-green-400 bg-green-50 dark:bg-green-900/20'
                                                    : notification.type === 'warning'
                                                        ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
                                                        : notification.type === 'error'
                                                            ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                                                            : 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                                                    }`}
                                            >
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                                                    {notification.title}
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                    {notification.message}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                                    {notification.createdAt.toLocaleDateString()}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                Actions rapides
                            </h3>
                            <div className="space-y-3">
                                <Link
                                    to="/products"
                                    className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                    <ShoppingCart className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3" />
                                    <span className="text-gray-900 dark:text-gray-100">Parcourir les produits</span>
                                </Link>
                                <Link
                                    to="/quotes"
                                    className="flex items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                                >
                                    <FileText className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" />
                                    <span className="text-gray-900 dark:text-gray-100">Mes devis</span>
                                </Link>
                                <Link
                                    to="/suppliers"
                                    className="flex items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                                >
                                    <Star className="w-5 h-5 text-purple-600 dark:text-purple-400 mr-3" />
                                    <span className="text-gray-900 dark:text-gray-100">Fournisseurs favoris</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;
