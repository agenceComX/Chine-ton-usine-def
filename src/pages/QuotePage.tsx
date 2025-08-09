import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { quoteService } from '../services/quoteService';
import { Quote } from '../types/quote';
import LoadingSpinner from '../components/LoadingSpinner';

const QuotePage: React.FC = () => {
    const { user } = useAuth();
    const [quote, setQuote] = useState<Quote | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadQuote = async () => {
            if (!user) {
                setError('Vous devez être connecté pour voir votre devis');
                setLoading(false);
                return;
            }

            try {
                const currentQuote = await quoteService.getCurrentQuote(user.uid || '');
                setQuote(currentQuote);
            } catch (err) {
                console.error('Erreur lors du chargement du devis:', err);
                setError('Erreur lors du chargement du devis');
            } finally {
                setLoading(false);
            }
        };

        loadQuote();
    }, [user]);

    const handleRemoveItem = async (itemId: string) => {
        if (!user) return;

        try {
            const response = await quoteService.removeFromQuote(user.uid || '', itemId);
            if (response.success && response.quote) {
                setQuote(response.quote);
            } else {
                setError(response.message || 'Erreur lors de la suppression');
            }
        } catch (err) {
            console.error('Erreur lors de la suppression:', err);
            setError('Erreur lors de la suppression');
        }
    };

    const handleClearQuote = async () => {
        if (!user || !confirm('Êtes-vous sûr de vouloir vider votre devis ?')) return;

        try {
            const response = await quoteService.clearQuote(user.uid || '');
            if (response.success && response.quote) {
                setQuote(response.quote);
            } else {
                setError(response.message || 'Erreur lors du vidage du devis');
            }
        } catch (err) {
            console.error('Erreur lors du vidage du devis:', err);
            setError('Erreur lors du vidage du devis');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">Erreur</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
                    <Link to="/products" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                        Retour aux produits
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* En-tête */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center">
                        <Link to="/products" className="mr-4 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-400" />
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Mon Devis</h1>
                    </div>
                    {quote && quote.items.length > 0 && (
                        <button
                            onClick={handleClearQuote}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center transition-colors"
                        >
                            <Trash2 size={16} className="mr-2" />
                            Vider le devis
                        </button>
                    )}
                </div>

                {/* Contenu du devis */}
                {!quote || quote.items.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                            Votre devis est vide
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Commencez par ajouter des produits à votre devis
                        </p>
                        <Link
                            to="/products"
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                            Parcourir les produits
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Liste des produits */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                    Produits ({quote.items.length})
                                </h2>
                            </div>
                            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                {quote.items.map((item) => (
                                    <div key={item.id} className="p-6 flex items-center space-x-4">
                                        {/* Image du produit */}
                                        <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.productName}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>

                                        {/* Informations du produit */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 truncate">
                                                {item.productName}
                                            </h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Fournisseur: {item.supplierName}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Catégorie: {item.category}
                                            </p>
                                        </div>

                                        {/* Quantité et prix */}
                                        <div className="text-right">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <span className="text-sm text-gray-500 dark:text-gray-400">Quantité:</span>
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {item.quantity}
                                                </span>
                                            </div>
                                            <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                                                {item.totalPrice.toFixed(2)} CNY
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {item.unitPrice.toFixed(2)} CNY/unité
                                            </div>
                                        </div>

                                        {/* Bouton supprimer */}
                                        <button
                                            onClick={() => handleRemoveItem(item.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                            title="Supprimer du devis"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Résumé du devis */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                                Résumé du devis
                            </h2>
                            <div className="space-y-2">
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Nombre d'articles:</span>
                                    <span>{quote.items.length}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Quantité totale:</span>
                                    <span>{quote.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                                </div>
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                            Total:
                                        </span>
                                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                            {quote.totalAmount.toFixed(2)} CNY
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-6 flex space-x-4">
                                <button className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors">
                                    Envoyer la demande de devis
                                </button>
                                <Link
                                    to="/products"
                                    className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Continuer les achats
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuotePage;
