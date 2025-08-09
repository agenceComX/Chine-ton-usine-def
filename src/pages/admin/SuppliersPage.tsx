import React, { useState, useEffect } from 'react';
import { Package, Search, Eye, Pencil, Trash2, Plus, MapPin, Star, TrendingUp } from 'lucide-react';
import Button from '../../components/Button';
import AdminLayout from '../../layouts/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import SupplierService, { Supplier } from '../../services/supplierService';
import CreateSupplierModal from '../../components/CreateSupplierModal';

const SuppliersPage: React.FC = () => {
  const { t } = useLanguage();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Load suppliers from Firebase
  const loadSuppliers = async () => {
    setLoading(true);
    setError('');
    try {
      const suppliersData = await SupplierService.getAllSuppliers();
      setSuppliers(suppliersData);
      console.log('✅ Fournisseurs chargés depuis Firebase:', suppliersData.length);
    } catch (err: unknown) {
      console.error('Erreur lors du chargement des fournisseurs:', err);
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des fournisseurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  // Créer un nouveau fournisseur
  const handleCreateSupplier = async (supplierData: Omit<Supplier, 'id'>) => {
    try {
      setLoading(true);
      setError(''); // Clear any previous errors

      console.log('🏭 Début de la création du fournisseur dans la page...', supplierData);

      const supplierId = await SupplierService.createSupplier(supplierData);
      console.log('✅ Fournisseur créé avec l\'ID:', supplierId);

      await loadSuppliers(); // Recharger la liste
      console.log('✅ Liste des fournisseurs rechargée');

      setShowCreateModal(false);
      console.log('✅ Modal fermé, création terminée avec succès');

    } catch (err: unknown) {
      console.error('❌ Erreur lors de la création:', err);
      setError(err instanceof Error ? err.message : 'Erreur lors de la création du fournisseur');
      // Ne pas fermer le modal en cas d'erreur pour permettre à l'utilisateur de corriger
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un fournisseur
  const handleDeleteSupplier = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) {
      try {
        setLoading(true);
        await SupplierService.deleteSupplier(id);
        await loadSuppliers(); // Recharger la liste
        console.log('✅ Fournisseur supprimé avec succès');
      } catch (err: unknown) {
        console.error('❌ Erreur lors de la suppression:', err);
        setError(err instanceof Error ? err.message : 'Erreur lors de la suppression du fournisseur');
      } finally {
        setLoading(false);
      }
    }
  };

  // Filter suppliers
  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === '' || supplier.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100',
      suspended: 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const texts = {
      active: 'Actif',
      pending: 'En attente',
      suspended: 'Suspendu'
    };
    return texts[status as keyof typeof texts] || status;
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={14}
        className={i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}
      />
    ));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {t('gestion.des.fournisseurs')}       </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Gérez tous les fournisseurs de la plateforme
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus size={16} />
            Nouveau fournisseur</Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('total')}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{suppliers.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('actifs')}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {suppliers.filter(s => s.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('en.attente')}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {suppliers.filter(s => s.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-red-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('suspendus')}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {suppliers.filter(s => s.status === 'suspended').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder={t('rechercher.par.nom.email.ou.localisation')}
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-600 dark:placeholder-gray-400"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <select
                value={statusFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">{t('tous.les.statuts')}</option>
                <option value="active">{t('actif')}</option>
                <option value="pending">{t('en.attente')}</option>
                <option value="suspended">{t('suspendu')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Suppliers Grid */}
        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Chargement...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSuppliers.map((supplier) => (
              <div key={supplier.id} className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="h-12 w-12 rounded-lg bg-gradient-to-r from-red-400 to-red-600 flex items-center justify-center">
                        {supplier.image ? (
                          <img src={supplier.image} alt={supplier.name} className="h-8 w-8" />
                        ) : (
                          <span className="text-white font-medium text-lg">
                            {supplier.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {supplier.name}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          {renderStars(supplier.rating)}
                          <span className="text-xs text-gray-500 ml-1">{supplier.rating}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(supplier.status)}`}>
                      {getStatusText(supplier.status)}
                    </span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <MapPin size={14} className="mr-1" />
                    {supplier.location}
                  </div>

                  {/* Specialties */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {supplier.specialties.slice(0, 3).map((specialty, index) => (
                        <span
                          key={index}
                          className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded"
                        >
                          {specialty}
                        </span>
                      ))}
                      {supplier.specialties.length > 3 && (
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded">
                          +{supplier.specialties.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{supplier.totalProducts}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{t('produits')}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{supplier.totalOrders}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{t('commandes')}</p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Rejoint le {formatDate(supplier.joinedDate)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => console.log('View supplier:', supplier)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => console.log('Edit supplier:', supplier)}
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(supplier.id)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-600">{error}</p>
          </div>
        )}
      </div>

      {/* Modal de création */}
      <CreateSupplierModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateSupplier}
        loading={loading}
      />
    </AdminLayout>
  );
};

export default SuppliersPage;
