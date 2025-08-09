import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit, Trash2, Search, Filter, Clock, CheckCircle } from 'lucide-react';
import Button from '../../components/Button';
import ProductModal from '../../components/ProductModal';
import SupplierLayout from '../../layouts/SupplierLayout';
import { useToastContext } from '../../context/useToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { products } from '../../data/products';
import { Product } from '../../types';
import { productsService } from '../../services/productsService';
import { productService, FirebaseProduct } from '../../services/productService';
import { supplierAuthService } from '../../services/supplierAuthService';
import { getProductName } from '../../utils/productUtils';

const STORAGE_KEY = 'supplier_products_list';

const SupplierProductsPage: React.FC = () => {
  const { t, language } = useLanguage();

  // États pour gérer les produits
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [firebaseProducts, setFirebaseProducts] = useState<FirebaseProduct[]>([]);
  const [isLoadingFirebase, setIsLoadingFirebase] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all'); // all, approved, pending
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { success, error } = useToastContext();

  // Obtenir les informations du fournisseur
  const currentSupplier = supplierAuthService.getCurrentSupplier();

  // Charger les produits depuis localStorage et Firebase
  useEffect(() => {
    loadAllProducts();
  }, []);

  const loadAllProducts = async () => {
    try {
      // Charger les produits locaux
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedProducts = JSON.parse(saved);
        if (Array.isArray(parsedProducts)) {
          setProductsList(parsedProducts);
        }
      } else {
        setProductsList(products);
      }

      // Charger les produits Firebase du fournisseur
      if (currentSupplier?.id) {
        setIsLoadingFirebase(true);
        try {
          const fbProducts = await productService.getSupplierProducts(currentSupplier.id);
          if (Array.isArray(fbProducts)) {
            setFirebaseProducts(fbProducts);
            console.log(`✅ ${fbProducts.length} produits Firebase chargés`);
          } else {
            console.warn('⚠️ Aucun produit Firebase retourné');
            setFirebaseProducts([]);
          }
        } catch (fbError) {
          console.error('❌ Erreur Firebase spécifique:', fbError);
          setFirebaseProducts([]);
          // Ne pas afficher d'erreur à l'utilisateur pour Firebase, juste utiliser les produits locaux
        }
      } else {
        console.log('ℹ️ Aucun fournisseur connecté, utilisation des produits locaux uniquement');
        setFirebaseProducts([]);
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement des produits:', err);
      // Utiliser les produits par défaut en cas d'erreur
      setProductsList(products);
      setFirebaseProducts([]);
    } finally {
      setIsLoadingFirebase(false);
    }
  };

  // Sauvegarder automatiquement dans localStorage ET synchroniser avec le service global
  useEffect(() => {
    const syncProducts = async () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(productsList));
        // Synchroniser avec le service global pour que les produits apparaissent dans la recherche
        await productsService.syncSupplierProducts(productsList);
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des produits:', error);
      }
    };

    syncProducts();
  }, [productsList]);

  // Combiner les produits locaux et Firebase pour l'affichage
  const allProducts = React.useMemo(() => {
    // Convertir les produits Firebase en format Product
    const convertedFirebaseProducts = firebaseProducts.map(fbProduct => ({
      id: fbProduct.id || '',
      name: fbProduct.name,
      category: fbProduct.category,
      price: fbProduct.price,
      moq: fbProduct.moq,
      images: fbProduct.images,
      description: fbProduct.description,
      specifications: fbProduct.specifications,
      tags: fbProduct.tags,
      certifiedCE: fbProduct.certifiedCE || false, // Propriété requise
      supplier: {
        id: fbProduct.supplierId,
        name: fbProduct.supplierName,
        verified: fbProduct.isApproved,
        location: 'Chine' // Valeur par défaut
      },
      // Métadonnées spécifiques Firebase
      isFirebaseProduct: true,
      isApproved: fbProduct.isApproved,
      createdAt: fbProduct.createdAt,
      supplierId: fbProduct.supplierId
    })) as (Product & { isFirebaseProduct?: boolean; isApproved?: boolean; createdAt?: any; supplierId?: string })[];

    // Combiner avec les produits locaux
    return [...convertedFirebaseProducts, ...productsList];
  }, [firebaseProducts, productsList]);

  // Filtrage des produits
  const filteredProducts = allProducts.filter(product => {
    const productName = getProductName(product, language);
    const matchesSearch = productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;

    // Filtrage par statut (pour les produits Firebase)
    let matchesStatus = true;
    if (selectedStatus !== 'all' && (product as any).isFirebaseProduct) {
      if (selectedStatus === 'approved') {
        matchesStatus = (product as any).isApproved === true;
      } else if (selectedStatus === 'pending') {
        matchesStatus = (product as any).isApproved === false;
      }
    } else if (selectedStatus !== 'all' && !(product as any).isFirebaseProduct) {
      // Les produits locaux sont considérés comme "approuvés"
      matchesStatus = selectedStatus === 'approved';
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = Array.from(new Set([...products.map(p => p.category), ...firebaseProducts.map(p => p.category)]));

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowAddModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowAddModal(true);
  };

  const handleSaveProduct = async (productData: any) => {
    try {
      if (!currentSupplier) {
        error('Erreur: informations du fournisseur non disponibles');
        return;
      }

      if (editingProduct) {
        // Modifier le produit existant
        if ((editingProduct as any).isFirebaseProduct) {
          // Modifier dans Firebase
          await productService.updateProduct(editingProduct.id, {
            name: productData.name,
            category: productData.category,
            description: {
              fr: productData.description,
              en: productData.description,
              es: productData.description,
              ar: productData.description,
              zh: productData.description,
              pt: productData.description,
              nl: productData.description
            },
            price: {
              cny: productData.price,
              unitCny: productData.price // Même valeur pour unitCny
            },
            moq: productData.minOrder,
            images: productData.images || [],
            specifications: {
              brand: productData.brand,
              origin: productData.origin,
              material: productData.material,
              modelNumber: productData.modelNumber
            }
          });

          // Recharger les produits Firebase
          await loadAllProducts();
          success(`${t('supplier.products.updateSuccess')} "${productData.name}"`);
        } else {
          // Modifier dans localStorage
          setProductsList(prev => prev.map(p =>
            p.id === editingProduct.id
              ? {
                ...p,
                name: productData.name,
                category: productData.category,
                images: productData.images || p.images,
                description: {
                  ...p.description,
                  fr: productData.description || (p.description as any).fr || ''
                }
              }
              : p
          ));
          success(`${t('supplier.products.updateSuccess')} "${productData.name}"`);
        }
      } else {
        // Créer un nouveau produit

        // Option 1: Sauvegarder dans Firebase (recommandé)
        const newFirebaseProduct = {
          name: productData.name,
          category: productData.category,
          description: {
            fr: productData.description,
            en: productData.description,
            es: productData.description,
            ar: productData.description,
            zh: productData.description,
            pt: productData.description,
            nl: productData.description
          },
          price: { cny: productData.price, unitCny: productData.price },
          moq: productData.minOrder || 1,
          images: productData.images && productData.images.length > 0
            ? productData.images
            : ['/api/placeholder/100/100'],
          specifications: {
            brand: productData.brand || 'Marque inconnue',
            origin: productData.origin || 'Origine inconnue',
            material: productData.material || 'Matériau non spécifié',
            modelNumber: productData.modelNumber || productData.sku || ''
          },
          tags: productData.tags || []
        };

        await productsService.addProductToFirebase(
          newFirebaseProduct,
          currentSupplier.id,
          currentSupplier.name
        );

        // Recharger les produits
        await loadAllProducts();

        success(`${t('supplier.products.addSuccess')} "${productData.name}" - En attente d'approbation`);

        // Option 2: Aussi sauvegarder localement pour la compatibilité
        const newLocalProduct: Product = {
          ...products[0], // Copier toute la structure existante
          id: `local_prod_${Date.now()}`,
          name: productData.name,
          category: productData.category,
          description: {
            ...(products[0].description as any),
            fr: productData.description || `Description de ${productData.name}`
          },
          images: productData.images && productData.images.length > 0
            ? productData.images
            : ['/api/placeholder/100/100'],
          moq: productData.minOrder || 1,
          price: {
            cny: productData.price || 0,
            unitCny: productData.price || 0
          },
          specifications: {
            ...(products[0].specifications || {}),
            brand: productData.brand || 'Marque inconnue',
            origin: productData.origin || 'Origine inconnue',
            material: productData.material || 'Matériau non spécifié',
            modelNumber: productData.modelNumber || productData.sku || ''
          }
        };

        setProductsList(prev => [newLocalProduct, ...prev]);
      }

      setShowAddModal(false);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde:', err);
      error('Erreur lors de la sauvegarde du produit');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm(t('supplier.products.deleteConfirm'))) {
      return;
    }

    try {
      // Vérifier si c'est un produit Firebase
      const productToDelete = allProducts.find(p => p.id === productId);

      if (productToDelete && (productToDelete as any).isFirebaseProduct) {
        // Supprimer de Firebase
        await productService.deleteProduct(productId);

        // Recharger les produits Firebase
        await loadAllProducts();
        success(t('supplier.products.deleteSuccess'));
      } else {
        // Supprimer du localStorage
        setProductsList(prev => prev.filter(p => p.id !== productId));
        success(t('supplier.products.deleteSuccess'));
      }
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      error('Erreur lors de la suppression du produit');
    }
  };

  const handleResetToDefault = () => {
    if (confirm('Êtes-vous sûr de vouloir restaurer les produits par défaut ? Tous vos produits ajoutés seront perdus.')) {
      setProductsList(products);
      localStorage.removeItem(STORAGE_KEY);
      // Réinitialiser aussi le service global
      productsService.resetToDefault();
      success(t('supplier.products.resetSuccess'));
    }
  };
  return (
    <SupplierLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">{t('supplier.products.title')}</h1>
          <div className="flex items-center justify-between">
            <p className="text-gray-600">{t('supplier.products.manage')}</p>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-sm text-green-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                {t('sauvegarde.automatique.active')}
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                Synchronisé avec l'onglet Découvrir
              </div>
            </div>
          </div>
        </div>      {/* Actions et filtres */}
        <div className="bg-white dark:bg-gray-700 rounded-lg shadow-sm border p-4 mb-6">        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-300" size={16} />
              <input
                type="text"
                placeholder={t('supplier.products.search') || 'Rechercher un produit...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-600 dark:placeholder-gray-400"
              />
            </div>
          </div>
          <div className="w-full sm:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">{t('search.filter.allCategories')}</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-48">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-500 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">Tous les statuts</option>
              <option value="approved">✅ Approuvés</option>
              <option value="pending">⏳ En attente</option>
            </select>
          </div>
        </div>

          {isLoadingFirebase && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
                <span className="text-blue-700">Chargement des produits depuis Firebase...</span>
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Button onClick={handleAddProduct} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {t('supplier.products.add')}
            </Button>          <Button
              onClick={handleResetToDefault}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              {t('supplier.products.resetDefault')}
            </Button>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Package className="w-8 h-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('total.produits')}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{allProducts.length}</p>
                <p className="text-xs text-gray-500">
                  {firebaseProducts.length} Firebase + {productsList.length} Locaux
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approuvés</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {firebaseProducts.filter(p => p.isApproved).length + productsList.length}
                </p>
                <p className="text-xs text-green-600">Visibles publiquement</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {firebaseProducts.filter(p => !p.isApproved).length}
                </p>
                <p className="text-xs text-yellow-600">Validation admin requise</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Filter className="w-8 h-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('en.stock')}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{Math.floor(allProducts.length * 0.8)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des produits */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border">        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('supplier.products.title')} ({filteredProducts.length})
          </h2>
        </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('produit')}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('category')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('price')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('actions')}</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">                      <img
                        className="h-10 w-10 rounded-lg object-cover"
                        src={product.images?.[0] || '/api/placeholder/100/100'}
                        alt={getProductName(product, language)}
                      /><div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {getProductName(product, language)}
                          </div>
                          <div className="text-sm text-gray-500">
                            MOQ: {product.moq} pcs
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      ¥{product.price.cny} CNY
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {(product as any).isFirebaseProduct ? (
                        (product as any).isApproved ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Approuvé
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            <Clock className="w-3 h-3 mr-1" />
                            En attente
                          </span>
                        )
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          📱 Local
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">                      <button
                        onClick={() => handleEditProduct(product)}
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal d'ajout/édition */}      <ProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          product={editingProduct}
          onSave={handleSaveProduct}
        />
      </div>
    </SupplierLayout>
  );
};

export default SupplierProductsPage;
