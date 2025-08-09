import React from 'react';
import { Shield, Package, Users, BarChart3 } from 'lucide-react';
import AdminApprovalPanel from '../components/AdminApprovalPanel';
import { useLanguage } from '../context/LanguageContext';

const AdminDashboard: React.FC = () => {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Shield className="h-8 w-8 text-blue-600" />
                            <h1 className="ml-2 text-xl font-bold text-gray-900 dark:text-white">
                                Administration
                            </h1>
                        </div>
                        <div className="text-sm text-gray-500">
                            Gestion des produits et des fournisseurs
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {/* Stats rapides */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <Package className="h-8 w-8 text-blue-600" />
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Produits totaux
                                </p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    --
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <Package className="h-8 w-8 text-yellow-600" />
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    En attente
                                </p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    --
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <Users className="h-8 w-8 text-green-600" />
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Fournisseurs
                                </p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    --
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <div className="flex items-center">
                            <BarChart3 className="h-8 w-8 text-purple-600" />
                            <div className="ml-4">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Approuvés
                                </p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    --
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel d'approbation */}
                <AdminApprovalPanel />

                {/* Instructions */}
                <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-4">
                        📋 Instructions d'administration
                    </h3>
                    <div className="space-y-2 text-blue-700 dark:text-blue-300 text-sm">
                        <p><strong>Approuver:</strong> Le produit sera visible publiquement dans /products</p>
                        <p><strong>Rejeter:</strong> Le produit sera marqué comme rejeté (invisible)</p>
                        <p><strong>Supprimer:</strong> Le produit sera définitivement supprimé</p>
                        <p><strong>Actualiser:</strong> Recharge la liste des produits en attente</p>
                    </div>
                </div>

                {/* Actions rapides */}
                <div className="mt-6 bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        🚀 Actions rapides
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-left">
                            <h4 className="font-medium text-gray-900 dark:text-white">Tout approuver</h4>
                            <p className="text-sm text-gray-500 mt-1">Approuver tous les produits en attente</p>
                        </button>

                        <button className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-left">
                            <h4 className="font-medium text-gray-900 dark:text-white">Exporter les données</h4>
                            <p className="text-sm text-gray-500 mt-1">Télécharger la liste des produits</p>
                        </button>

                        <button className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-left">
                            <h4 className="font-medium text-gray-900 dark:text-white">Statistiques</h4>
                            <p className="text-sm text-gray-500 mt-1">Voir les statistiques détaillées</p>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
