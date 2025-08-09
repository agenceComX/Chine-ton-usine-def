import { Quote, QuoteItem, AddToQuoteRequest, QuoteResponse } from '../types/quote';
import { notificationService } from './notificationService';
import { db } from '../lib/firebaseClient';
import {
    collection,
    doc,
    setDoc,
    query,
    where,
    getDocs,
    limit,
    serverTimestamp
} from 'firebase/firestore';

// Collections Firebase
const QUOTES_COLLECTION = 'quotes';

class QuoteService {
    private generateId(): string {
        return 'quote_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    private generateItemId(): string {
        return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Convertir les timestamps Firebase en Date
    private convertTimestamps(quote: any): Quote {
        return {
            ...quote,
            createdAt: quote.createdAt?.toDate ? quote.createdAt.toDate() : new Date(quote.createdAt),
            updatedAt: quote.updatedAt?.toDate ? quote.updatedAt.toDate() : new Date(quote.updatedAt),
            items: quote.items?.map((item: any) => ({
                ...item,
                addedAt: item.addedAt?.toDate ? item.addedAt.toDate() : new Date(item.addedAt)
            })) || []
        };
    }

    // Obtenir le devis actuel depuis Firebase
    async getCurrentQuote(userId: string): Promise<Quote | null> {
        try {
            console.log('🔍 [getCurrentQuote] Début de la recherche du devis pour userId:', userId);

            // Chercher le devis en cours (status = 'draft') pour cet utilisateur
            const quotesRef = collection(db, QUOTES_COLLECTION);
            const q = query(
                quotesRef,
                where('userId', '==', userId),
                where('status', '==', 'draft'),
                limit(1)
            );

            console.log('📋 [getCurrentQuote] Exécution de la requête Firebase...');
            const querySnapshot = await getDocs(q);
            console.log('📊 [getCurrentQuote] Nombre de devis trouvés:', querySnapshot.docs.length);

            if (!querySnapshot.empty) {
                console.log('✅ [getCurrentQuote] Devis existant trouvé');
                // S'il y a plusieurs devis, prendre le plus récent
                let latestQuote = null;
                let latestTime = 0;

                querySnapshot.docs.forEach((doc, index) => {
                    console.log(`📄 [getCurrentQuote] Devis ${index + 1}:`, doc.id);
                    const data = doc.data();
                    console.log(`📄 [getCurrentQuote] Données du devis ${index + 1}:`, {
                        id: doc.id,
                        userId: data.userId,
                        status: data.status,
                        itemsCount: data.items?.length || 0,
                        updatedAt: data.updatedAt
                    });

                    const updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate().getTime() : 0;
                    if (updatedAt > latestTime) {
                        latestTime = updatedAt;
                        latestQuote = { id: doc.id, ...data };
                    }
                });

                if (latestQuote) {
                    console.log('🎯 [getCurrentQuote] Devis le plus récent sélectionné:', (latestQuote as any).id);
                    const convertedQuote = this.convertTimestamps(latestQuote);
                    console.log('🔄 [getCurrentQuote] Devis converti:', {
                        id: convertedQuote.id,
                        itemsCount: convertedQuote.items.length,
                        totalAmount: convertedQuote.totalAmount
                    });
                    return convertedQuote;
                }
            }

            console.log('⚠️ [getCurrentQuote] Aucun devis existant, création d\'un nouveau devis...');
            // Si aucun devis en cours, créer un nouveau devis
            const newQuoteId = this.generateId();
            console.log('🆕 [getCurrentQuote] Nouvel ID généré:', newQuoteId);

            const newQuote: Omit<Quote, 'id'> = {
                userId: userId,
                items: [],
                totalAmount: 0,
                status: 'draft',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            const quoteRef = doc(db, QUOTES_COLLECTION, newQuoteId);
            await setDoc(quoteRef, {
                ...newQuote,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            console.log('✅ [getCurrentQuote] Nouveau devis créé avec succès:', newQuoteId);
            const finalQuote = { id: newQuoteId, ...newQuote };
            console.log('📦 [getCurrentQuote] Retour du nouveau devis:', finalQuote);
            return finalQuote;
        } catch (error) {
            console.error('❌ [getCurrentQuote] Erreur lors de la récupération du devis:', error);
            if (error instanceof Error) {
                console.error('❌ [getCurrentQuote] Stack trace:', error.stack);
            }
            return null;
        }
    }

    // Ajouter un produit au devis
    async addToQuote(userId: string, request: AddToQuoteRequest): Promise<QuoteResponse> {
        try {
            // Obtenir ou créer le devis actuel
            const quote = await this.getCurrentQuote(userId);

            if (!quote) {
                return {
                    success: false,
                    message: 'Impossible de créer le devis',
                    error: 'Quote creation failed'
                };
            }

            // Vérifier si le produit existe déjà dans le devis
            const existingItemIndex = quote.items.findIndex(
                item => item.productId === request.productId
            );

            if (existingItemIndex >= 0) {
                // Mettre à jour la quantité
                const existingItem = quote.items[existingItemIndex];
                existingItem.quantity += request.quantity;
                existingItem.totalPrice = existingItem.quantity * existingItem.unitPrice;
                existingItem.addedAt = new Date();
            } else {
                // Ajouter un nouvel item
                const newItem: QuoteItem = {
                    id: this.generateItemId(),
                    productId: request.productId || '',
                    productName: request.productName || 'Produit sans nom',
                    quantity: request.quantity || 1,
                    unitPrice: request.unitPrice || 0,
                    totalPrice: (request.quantity || 1) * (request.unitPrice || 0),
                    supplierName: request.supplierName || 'Fournisseur inconnu',
                    supplierId: request.supplierId || '',
                    addedAt: new Date(),
                    image: request.image || '',
                    category: request.category || 'Non classé',
                    specifications: request.specifications || ''
                };

                console.log('➕ [addToQuote] Nouvel item créé:', newItem);
                quote.items.push(newItem);
            }

            // Recalculer le total
            quote.totalAmount = quote.items.reduce((total, item) => total + item.totalPrice, 0);
            quote.updatedAt = new Date();

            // Sauvegarder dans Firebase
            const quoteRef = doc(db, QUOTES_COLLECTION, quote.id);

            // Nettoyer les items pour éviter les valeurs undefined
            const cleanItems = quote.items.map(item => ({
                id: item.id || this.generateItemId(),
                productId: item.productId || '',
                productName: item.productName || '',
                quantity: item.quantity || 0,
                unitPrice: item.unitPrice || 0,
                totalPrice: item.totalPrice || 0,
                supplierName: item.supplierName || '',
                supplierId: item.supplierId || '',
                addedAt: item.addedAt || new Date(),
                image: item.image || '',
                category: item.category || '',
                specifications: item.specifications || ''
            }));

            console.log('💾 [addToQuote] Sauvegarde des items nettoyés:', cleanItems);

            await setDoc(quoteRef, {
                userId: quote.userId,
                items: cleanItems,
                totalAmount: quote.totalAmount || 0,
                status: quote.status || 'draft',
                createdAt: quote.createdAt || new Date(),
                updatedAt: serverTimestamp()
            }, { merge: true });

            // Créer une notification pour l'utilisateur
            await notificationService.createNotification({
                title: 'Produit ajouté au devis',
                message: `${request.productName} (${request.quantity} unités) a été ajouté à votre devis`,
                type: 'success',
                priority: 'medium',
                userId: userId,
                actionUrl: '/quotes',
                metadata: {
                    productId: request.productId,
                    quoteId: quote.id,
                    quantity: request.quantity
                }
            });

            // Créer une notification pour le fournisseur
            await this.notifySupplier(request);

            console.log(`✅ Devis mis à jour dans Firebase:`, quote.id);

            return {
                success: true,
                message: `${request.productName} ajouté au devis avec succès`,
                quote: quote
            };

        } catch (error) {
            console.error('Erreur lors de l\'ajout au devis:', error);
            return {
                success: false,
                message: 'Erreur lors de l\'ajout au devis',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    // Notifier le fournisseur d'une nouvelle demande de devis
    private async notifySupplier(request: AddToQuoteRequest): Promise<void> {
        try {
            // Créer une notification pour le fournisseur
            await notificationService.createNotification({
                title: 'Nouvelle demande de devis',
                message: `Demande pour ${request.productName} (${request.quantity} unités)`,
                type: 'order',
                priority: 'high',
                userId: request.supplierId, // ID du fournisseur
                actionUrl: `/supplier/quotes`,
                metadata: {
                    productId: request.productId,
                    productName: request.productName,
                    quantity: request.quantity,
                    supplierName: request.supplierName,
                    requestType: 'quote'
                }
            });

            console.log(`📧 Notification envoyée au fournisseur ${request.supplierName} pour ${request.productName}`);
        } catch (error) {
            console.error('Erreur lors de la notification du fournisseur:', error);
        }
    }

    // Supprimer un item du devis
    async removeFromQuote(userId: string, itemId: string): Promise<QuoteResponse> {
        try {
            const quote = await this.getCurrentQuote(userId);

            if (!quote) {
                return {
                    success: false,
                    message: 'Devis non trouvé',
                    error: 'Quote not found'
                };
            }

            const itemIndex = quote.items.findIndex(item => item.id === itemId);

            if (itemIndex === -1) {
                return {
                    success: false,
                    message: 'Produit non trouvé dans le devis',
                    error: 'Item not found'
                };
            }

            const removedItem = quote.items[itemIndex];
            quote.items.splice(itemIndex, 1);

            // Recalculer le total
            quote.totalAmount = quote.items.reduce((total, item) => total + item.totalPrice, 0);
            quote.updatedAt = new Date();

            // Sauvegarder dans Firebase
            const quoteRef = doc(db, QUOTES_COLLECTION, quote.id);
            await setDoc(quoteRef, {
                userId: quote.userId,
                items: quote.items,
                totalAmount: quote.totalAmount,
                status: quote.status,
                createdAt: quote.createdAt,
                updatedAt: serverTimestamp()
            }, { merge: true });

            console.log(`✅ Item supprimé du devis dans Firebase:`, quote.id);

            return {
                success: true,
                message: `${removedItem.productName} supprimé du devis`,
                quote: quote
            };

        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            return {
                success: false,
                message: 'Erreur lors de la suppression',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    // Vider le devis
    async clearQuote(userId: string): Promise<QuoteResponse> {
        try {
            const quote = await this.getCurrentQuote(userId);

            if (quote) {
                quote.items = [];
                quote.totalAmount = 0;
                quote.updatedAt = new Date();

                // Sauvegarder dans Firebase
                const quoteRef = doc(db, QUOTES_COLLECTION, quote.id);
                await setDoc(quoteRef, {
                    userId: quote.userId,
                    items: [],
                    totalAmount: 0,
                    status: quote.status,
                    createdAt: quote.createdAt,
                    updatedAt: serverTimestamp()
                }, { merge: true });

                console.log(`✅ Devis vidé dans Firebase:`, quote.id);
            }

            return {
                success: true,
                message: 'Devis vidé avec succès',
                quote: quote || undefined
            };

        } catch (error) {
            console.error('Erreur lors du vidage du devis:', error);
            return {
                success: false,
                message: 'Erreur lors du vidage du devis',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    // Obtenir le nombre d'items dans le devis
    async getQuoteItemCount(userId: string): Promise<number> {
        const quote = await this.getCurrentQuote(userId);
        return quote ? quote.items.length : 0;
    }

    // Récupérer tous les devis d'un utilisateur
    async getUserQuotes(userId: string): Promise<Quote[]> {
        try {
            const quotesRef = collection(db, QUOTES_COLLECTION);
            const q = query(
                quotesRef,
                where('userId', '==', userId)
            );

            const querySnapshot = await getDocs(q);
            const quotes: Quote[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                quotes.push(this.convertTimestamps({ id: doc.id, ...data }));
            });

            // Trier par date de mise à jour en JavaScript
            quotes.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

            return quotes;
        } catch (error) {
            console.error('Erreur lors de la récupération des devis:', error);
            return [];
        }
    }

    // Obtenir les statistiques des devis pour le tableau de bord
    async getQuoteStats(userId: string) {
        try {
            const quotes = await this.getUserQuotes(userId);

            return {
                totalQuotes: quotes.length,
                draftQuotes: quotes.filter(q => q.status === 'draft').length,
                sentQuotes: quotes.filter(q => q.status === 'sent').length,
                approvedQuotes: quotes.filter(q => q.status === 'approved').length,
                rejectedQuotes: quotes.filter(q => q.status === 'rejected').length,
                totalValue: quotes.reduce((sum, q) => sum + q.totalAmount, 0)
            };
        } catch (error) {
            console.error('Erreur lors du calcul des statistiques:', error);
            return {
                totalQuotes: 0,
                draftQuotes: 0,
                sentQuotes: 0,
                approvedQuotes: 0,
                rejectedQuotes: 0,
                totalValue: 0
            };
        }
    }
}

export const quoteService = new QuoteService();
