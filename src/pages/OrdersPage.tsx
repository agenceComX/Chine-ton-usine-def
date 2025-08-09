import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Package, Clock, CheckCircle, XCircle, Eye, Download, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

interface Order {
    id: string;
    orderNumber: string;
    date: Date;
    status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    totalAmount: number;
    currency: string;
    supplier: {
        id: string;
        name: string;
        image?: string;
    };
    items: {
        id: string;
        productName: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
        image?: string;
    }[];
    shippingAddress: string;
    trackingNumber?: string;
}

const OrdersPage: React.FC = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    // Données simulées des commandes
    useEffect(() => {
        const loadOrders = async () => {
            // Simulation d'un appel API
            await new Promise(resolve => setTimeout(resolve, 1000));

            const mockOrders: Order[] = [
                {
                    id: '1',
                    orderNumber: 'ORD-2024-001',
                    date: new Date('2024-07-15'),
                    status: 'delivered',
                    totalAmount: 2680.50,
                    currency: 'CNY',
                    supplier: {
                        id: 'sup1',
                        name: 'Guangzhou Electronics Co.',
                        image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=64&h=64&fit=crop&crop=center'
                    },
                    items: [
                        {
                            id: 'item1',
                            productName: 'Smartphone 5G Premium',
                            quantity: 10,
                            unitPrice: 250.00,
                            totalPrice: 2500.00,
                            image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=80&h=80&fit=crop&crop=center'
                        },
                        {
                            id: 'item2',
                            productName: 'Écouteurs Bluetooth',
                            quantity: 5,
                            unitPrice: 36.10,
                            totalPrice: 180.50,
                            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop&crop=center'
                        }
                    ],
                    shippingAddress: 'Paris, France',
                    trackingNumber: 'TRK789456123'
                },
                {
                    id: '2',
                    orderNumber: 'ORD-2024-002',
                    date: new Date('2024-07-20'),
                    status: 'shipped',
                    totalAmount: 1250.00,
                    currency: 'CNY',
                    supplier: {
                        id: 'sup2',
                        name: 'Shenzhen Tech Solutions'
                    },
                    items: [
                        {
                            id: 'item3',
                            productName: 'Tablette Android 12"',
                            quantity: 5,
                            unitPrice: 250.00,
                            totalPrice: 1250.00,
                            image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=80&h=80&fit=crop&crop=center'
                        }
                    ],
                    shippingAddress: 'Lyon, France',
                    trackingNumber: 'TRK123789456'
                },
                {
                    id: '3',
                    orderNumber: 'ORD-2024-003',
                    date: new Date('2024-07-25'),
                    status: 'processing',
                    totalAmount: 3200.00,
                    currency: 'CNY',
                    supplier: {
                        id: 'sup3',
                        name: 'Beijing Manufacturing Ltd.'
                    },
                    items: [
                        {
                            id: 'item4',
                            productName: 'Ordinateur portable Gaming',
                            quantity: 2,
                            unitPrice: 1600.00,
                            totalPrice: 3200.00,
                            image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=80&h=80&fit=crop&crop=center'
                        }
                    ],
                    shippingAddress: 'Marseille, France'
                }
            ];

            setOrders(mockOrders);
            setLoading(false);
        };

        if (user) {
            loadOrders();
        } else {
            setLoading(false);
        }
    }, [user]);

    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'confirmed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            case 'processing':
                return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
            case 'shipped':
                return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
            case 'delivered':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
    };

    const getStatusText = (status: Order['status']) => {
        switch (status) {
            case 'pending':
                return 'En attente';
            case 'confirmed':
                return 'Confirmée';
            case 'processing':
                return 'En traitement';
            case 'shipped':
                return 'Expédiée';
            case 'delivered':
                return 'Livrée';
            case 'cancelled':
                return 'Annulée';
            default:
                return status;
        }
    };

    const getStatusIcon = (status: Order['status']) => {
        switch (status) {
            case 'pending':
                return <Clock className="w-4 h-4" />;
            case 'confirmed':
            case 'processing':
                return <Package className="w-4 h-4" />;
            case 'shipped':
            case 'delivered':
                return <CheckCircle className="w-4 h-4" />;
            case 'cancelled':
                return <XCircle className="w-4 h-4" />;
            default:
                return <Package className="w-4 h-4" />;
        }
    };

    const filteredOrders = statusFilter === 'all'
        ? orders
        : orders.filter(order => order.status === statusFilter);

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                        Accès non autorisé
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Veuillez vous connecter pour voir vos commandes
                    </p>
                    <Link
                        to="/login"
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        Se connecter
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* En-tête */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center">
                        <Link to="/client-dashboard" className="mr-4 p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors">
                            <ArrowLeft size={24} className="text-gray-600 dark:text-gray-400" />
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Mes Commandes</h1>
                    </div>
                </div>

                {/* Filtres */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-6 p-4">
                    <div className="flex items-center space-x-4">
                        <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filtrer par statut:</span>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                        >
                            <option value="all">Toutes les commandes</option>
                            <option value="pending">En attente</option>
                            <option value="confirmed">Confirmées</option>
                            <option value="processing">En traitement</option>
                            <option value="shipped">Expédiées</option>
                            <option value="delivered">Livrées</option>
                            <option value="cancelled">Annulées</option>
                        </select>
                    </div>
                </div>

                {/* Liste des commandes */}
                {filteredOrders.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                            Aucune commande trouvée
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            {statusFilter === 'all'
                                ? "Vous n'avez pas encore passé de commande"
                                : `Aucune commande avec le statut "${getStatusText(statusFilter as Order['status'])}"`
                            }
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
                        {filteredOrders.map((order) => (
                            <div key={order.id} className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                                {/* En-tête de la commande */}
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                {order.orderNumber}
                                            </h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Commandé le {order.date.toLocaleDateString()} • {order.supplier.name}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(order.status)}`}>
                                            {getStatusIcon(order.status)}
                                            <span className="ml-1">{getStatusText(order.status)}</span>
                                        </span>
                                        <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                                            <Eye className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Contenu de la commande */}
                                <div className="p-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        {/* Produits */}
                                        <div className="lg:col-span-2">
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Produits commandés</h4>
                                            <div className="space-y-3">
                                                {order.items.map((item) => (
                                                    <div key={item.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden flex-shrink-0">
                                                            {item.image && (
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.productName}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                                                {item.productName}
                                                            </h5>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                Quantité: {item.quantity} × {item.unitPrice.toFixed(2)} {order.currency}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                                {item.totalPrice.toFixed(2)} {order.currency}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Informations de livraison et total */}
                                        <div className="space-y-4">
                                            <div>
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Livraison</h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {order.shippingAddress}
                                                </p>
                                                {order.trackingNumber && (
                                                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                                                        Suivi: {order.trackingNumber}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
                                                <div className="flex justify-between text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                    <span>Total:</span>
                                                    <span>{order.totalAmount.toFixed(2)} {order.currency}</span>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="space-y-2">
                                                <button className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center">
                                                    <Download className="w-4 h-4 mr-2" />
                                                    Télécharger la facture
                                                </button>
                                                {order.status === 'shipped' && (
                                                    <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                                                        Suivre la livraison
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrdersPage;
