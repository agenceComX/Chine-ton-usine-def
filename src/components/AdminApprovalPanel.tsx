import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Eye, Trash2 } from 'lucide-react';
import { productService, FirebaseProduct } from '../services/productService';
import { useToastContext } from '../context/useToastContext';
import { useLanguage } from '../context/LanguageContext';

const AdminApprovalPanel: React.FC = () => {
    const [pendingProducts, setPendingProducts] = useState<FirebaseProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const { success, error } = useToastContext();
    const { t } = useLanguage();

    useEffect(() => {
        loadPendingProducts();
    }, []);

    const loadPendingProducts = async () => {
        try {
            setLoading(true);
            const allProducts = await productService.getAllProducts();
            // Filtrer les produits en attente d'approbation
            const pending = allProducts.filter(product =>
                !product.isApproved && product.isActive
            );
            setPendingProducts(pending);
        } catch (err) {
            error('Erreur lors du chargement des produits en attente');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (productId: string, productName: string) => {
        try {
            await productService.approveProduct(productId);
            success(`Produit "${productName}" approuvé avec succès`);
            loadPendingProducts(); // Recharger la liste
        } catch (err) {
            error('Erreur lors de l\'approbation du produit');
            console.error(err);
        }
    };

    const handleReject = async (productId: string, productName: string) => {
        try {
            await productService.rejectProduct(productId);
            success(`Produit "${productName}" rejeté`);
            loadPendingProducts(); // Recharger la liste
        } catch (err) {
            error('Erreur lors du rejet du produit');
            console.error(err);
        }
    };

    const handleDelete = async (productId: string, productName: string) => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer "${productName}" ?`)) {
            try {
                await productService.deleteProduct(productId);
                success(`Produit "${productName}" supprimé`);
                loadPendingProducts(); // Recharger la liste
            } catch (err) {
                error('Erreur lors de la suppression du produit');
                console.error(err);
            }
        }
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'Date inconnue';
        try {
            return timestamp.toDate().toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return 'Date inconnue';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2">Chargement des produits en attente...</span>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                    <Clock className="mr-2 h-6 w-6 text-yellow-500" />
                    Produits en attente d'approbation
                </h2>
                <div className="flex items-center space-x-2">
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                        {pendingProducts.length} en attente
                    </span>
                    <button
                        onClick={loadPendingProducts}
                        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                    >
                        Actualiser
                    </button>
                </div>
            </div>

            {pendingProducts.length === 0 ? (
                <div className="text-center py-8">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Aucun produit en attente
                    </h3>
                    <p className="text-gray-500">
                        Tous les produits ont été traités !
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {pendingProducts.map((product) => (
                        <div key={product.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {product.name}
                                        </h3>
                                        <span className="ml-2 bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-medium">
                                            En attente
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
                                        <div>
                                            <strong>Fournisseur:</strong> {product.supplierName}
                                        </div>
                                        <div>
                                            <strong>Catégorie:</strong> {product.category}
                                        </div>
                                        <div>
                                            <strong>Prix:</strong> ${product.price}
                                        </div>
                                        <div>
                                            <strong>MOQ:</strong> {product.moq} pcs
                                        </div>
                                        <div>
                                            <strong>Ajouté le:</strong> {formatDate(product.createdAt)}
                                        </div>
                                        <div>
                                            <strong>ID:</strong> {product.id}
                                        </div>
                                    </div>

                                    {product.description && (
                                        <div className="mt-2">
                                            <strong className="text-sm text-gray-600 dark:text-gray-300">Description:</strong>
                                            <p className="text-sm text-gray-500 mt-1">{product.description}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col space-y-2 ml-4">
                                    <button
                                        onClick={() => handleApprove(product.id!, product.name)}
                                        className="flex items-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                                    >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Approuver
                                    </button>

                                    <button
                                        onClick={() => handleReject(product.id!, product.name)}
                                        className="flex items-center px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                                    >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Rejeter
                                    </button>

                                    <button
                                        onClick={() => handleDelete(product.id!, product.name)}
                                        className="flex items-center px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                                    >
                                        <Trash2 className="w-4 h-4 mr-1" />
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminApprovalPanel;
