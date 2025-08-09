import { Product } from '../types';
import { products as initialProducts } from '../data/products';
import { productService, FirebaseProduct } from './productService';

const STORAGE_KEY = 'global_products_list';

/**
 * Service centralisé de gestion des produits
 * Permet de synchroniser les produits entre la gestion fournisseur et la découverte
 * Intégré avec Firebase pour la persistance
 */
class ProductsService {
  private static instance: ProductsService;
  private listeners: Array<() => void> = [];

  static getInstance(): ProductsService {
    if (!ProductsService.instance) {
      ProductsService.instance = new ProductsService();
    }
    return ProductsService.instance;
  }

  /**
   * Écouter les changements dans la liste des produits
   */
  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    // Retourner une fonction pour se désabonner
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notifier tous les listeners d'un changement
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener();
      } catch (error) {
        console.error('Erreur lors de la notification d\'un listener:', error);
      }
    });
  }

  /**
   * Obtenir tous les produits (initiaux + Firebase)
   */
  async getAllProducts(): Promise<Product[]> {
    try {
      // Récupérer les produits approuvés depuis Firebase
      const firebaseProducts = await productService.getAllApprovedProducts();

      // Convertir les produits Firebase en format Product standard
      const convertedFirebaseProducts = Array.isArray(firebaseProducts)
        ? firebaseProducts.map(this.convertFirebaseToProduct)
        : [];

      // Combiner avec les produits initiaux
      const allProducts = [...convertedFirebaseProducts, ...initialProducts];

      // Supprimer les doublons par ID
      const uniqueProducts = allProducts.filter((product, index, self) =>
        self.findIndex(p => p.id === product.id) === index
      );

      console.log(`✅ ${uniqueProducts.length} produits chargés (${convertedFirebaseProducts.length} depuis Firebase, ${initialProducts.length} initiaux)`);

      this.saveProducts(uniqueProducts);
      return uniqueProducts;
    } catch (error) {
      console.error('❌ Erreur lors du chargement des produits Firebase, utilisation des produits par défaut:', error);

      // En cas d'erreur Firebase, utiliser les produits par défaut
      const savedProducts = this.getLocalProducts();
      return savedProducts.length > 0 ? savedProducts : initialProducts;
    }
  }

  /**
   * Obtenir les produits depuis le localStorage (synchrone)
   */
  getLocalProducts(): Product[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsedProducts = JSON.parse(saved);
        if (Array.isArray(parsedProducts) && parsedProducts.length > 0) {
          return parsedProducts;
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des produits locaux:', error);
    }
    return initialProducts;
  }

  /**
   * Convertir un produit Firebase en Product standard
   */
  private convertFirebaseToProduct(firebaseProduct: FirebaseProduct): Product {
    return {
      id: firebaseProduct.id || '',
      name: firebaseProduct.name,
      category: firebaseProduct.category,
      price: firebaseProduct.price,
      moq: firebaseProduct.moq,
      images: firebaseProduct.images,
      description: firebaseProduct.description,
      specifications: firebaseProduct.specifications,
      tags: firebaseProduct.tags,
      certifiedCE: firebaseProduct.certifiedCE || false, // Valeur par défaut
      // Ajouter des métadonnées spécifiques Firebase
      supplier: {
        id: firebaseProduct.supplierId,
        name: firebaseProduct.supplierName,
        verified: firebaseProduct.isApproved,
        location: 'Chine' // Valeur par défaut
      }
    } as Product;
  }

  /**
   * Ajouter un nouveau produit via Firebase
   */
  async addProductToFirebase(productData: Partial<Product>, supplierId: string, supplierName: string): Promise<string> {
    try {
      const productId = await productService.addProduct(productData, supplierId, supplierName);

      // Recharger la liste des produits pour inclure le nouveau
      await this.getAllProducts();

      console.log('✅ Produit ajouté à Firebase:', productId);
      return productId;
    } catch (error) {
      console.error('❌ Erreur lors de l\'ajout du produit à Firebase:', error);
      throw error;
    }
  }
  /**
   * Sauvegarder la liste complète des produits
   */
  saveProducts(products: Product[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
      // Notifier tous les composants d'un changement
      this.notifyListeners();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des produits globaux:', error);
    }
  }

  /**
   * Forcer la mise à jour avec les produits par défaut (inclut nouvelles données)
   */
  resetToDefaults(): void {
    console.log('🔄 ProductsService: Force la mise à jour avec les produits par défaut');
    if (initialProducts && Array.isArray(initialProducts) && initialProducts.length > 0) {
      this.saveProducts(initialProducts);
      console.log('✅ ProductsService: Produits mis à jour avec', initialProducts.length, 'produits avec prix en EUR');
    } else {
      console.error('❌ ProductsService: Impossible de réinitialiser - pas de produits par défaut');
    }
  }

  /**
   * Vider le localStorage et forcer l'utilisation des produits par défaut
   */
  clearAndUseDefaults(): void {
    console.log('🗑️ ProductsService: Suppression du localStorage et utilisation des produits par défaut');
    try {
      localStorage.removeItem(STORAGE_KEY);
      this.resetToDefaults();
    } catch (error) {
      console.error('❌ ProductsService: Erreur lors de la suppression du localStorage:', error);
    }
  }

  /**
   * Ajouter un nouveau produit
   */
  async addProduct(product: Product): Promise<void> {
    const currentProducts = await this.getAllProducts();
    const updatedProducts = [product, ...currentProducts];
    this.saveProducts(updatedProducts);
  }

  /**
   * Mettre à jour un produit existant
   */
  async updateProduct(productId: string, updatedProduct: Partial<Product>): Promise<void> {
    const currentProducts = await this.getAllProducts();
    const updatedProducts = currentProducts.map(p =>
      p.id === productId ? { ...p, ...updatedProduct } : p
    );
    this.saveProducts(updatedProducts);
  }

  /**
   * Forcer la réinitialisation avec les produits par défaut
   */
  forceReset(): void {
    localStorage.removeItem(STORAGE_KEY);
    console.log('🔄 ProductsService: localStorage effacé, réinitialisation forcée');
    this.saveProducts(initialProducts);
  }
  /**
   * Supprimer un produit
   */
  async deleteProduct(productId: string): Promise<void> {
    const currentProducts = await this.getAllProducts();
    const updatedProducts = currentProducts.filter(p => p.id !== productId);
    this.saveProducts(updatedProducts);
  }

  /**
   * Obtenir les produits d'un fournisseur spécifique
   * (pour la gestion côté fournisseur)
   */
  async getSupplierProducts(supplierId?: string): Promise<Product[]> {
    const allProducts = await this.getAllProducts();

    // Si pas de supplierId spécifié, retourner tous les produits pour la démo
    if (!supplierId) {
      return allProducts;
    }

    // Filtrer par supplierId si disponible dans les données
    return allProducts.filter(product =>
      (product as any).supplierId === supplierId
    );
  }

  /**
   * Obtenir un produit par son ID (recherche dans tous les produits)
   */
  async getProductById(id: string): Promise<Product | undefined> {
    const allProducts = await this.getAllProducts();
    return allProducts.find(product => product.id === id);
  }

  /**
   * Réinitialiser aux produits par défaut
   */
  resetToDefault(): void {
    this.saveProducts(initialProducts);
  }

  /**
   * Synchroniser les données des fournisseurs avec la base globale
   */
  async syncSupplierProducts(supplierProducts: Product[]): Promise<void> {
    try {
      const allProducts = await this.getAllProducts();

      // Récupérer les IDs des produits du fournisseur
      const supplierProductIds = supplierProducts.map(p => p.id);

      // Garder les produits qui ne viennent pas du fournisseur
      const otherProducts = Array.isArray(allProducts) ? allProducts.filter(p => !supplierProductIds.includes(p.id)) : [];

      // Combiner avec les nouveaux produits du fournisseur
      const syncedProducts = [...supplierProducts, ...otherProducts];

      this.saveProducts(syncedProducts);
    } catch (error) {
      console.error('❌ Erreur lors de la synchronisation des produits:', error);
      // En cas d'erreur, sauvegarder seulement les produits du fournisseur
      this.saveProducts(supplierProducts);
    }
  }
}

export const productsService = ProductsService.getInstance();
