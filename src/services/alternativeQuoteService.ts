// Service de devis alternatif - approche directe et simple
import { getFirestore, collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';

export interface SimpleQuoteItem {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    supplierName: string;
    addedAt: string; // ISO string pour éviter les problèmes de timestamp
}

export interface SimpleQuote {
    id: string;
    userId: string;
    items: SimpleQuoteItem[];
    totalAmount: number;
    status: string;
    createdAt: string;
    updatedAt: string;
}

class AlternativeQuoteService {
    private db = getFirestore();

    // Méthode ultra-simple sans index - récupère tout et filtre côté client
    async getAllUserQuotesSimple(userId: string): Promise<SimpleQuote[]> {
        try {
            console.log('🔍 [ALT SIMPLE] Recherche simplifiée pour userId:', userId);

            const quotesRef = collection(this.db, 'quotes');
            // Requête la plus simple possible
            const querySnapshot = await getDocs(quotesRef);
            console.log('📊 [ALT SIMPLE] Nombre total de documents:', querySnapshot.docs.length);

            const quotes: SimpleQuote[] = [];

            querySnapshot.docs.forEach((doc, index) => {
                const data = doc.data();

                // Filtrer côté client
                if (data.userId === userId) {
                    console.log(`📄 [ALT SIMPLE] Devis utilisateur trouvé ${quotes.length + 1}:`, {
                        id: doc.id,
                        userId: data.userId,
                        status: data.status,
                        itemsCount: data.items?.length || 0,
                        totalAmount: data.totalAmount
                    });

                    // Conversion simple des données
                    const quote: SimpleQuote = {
                        id: doc.id,
                        userId: data.userId || '',
                        items: this.convertItems(data.items || []),
                        totalAmount: data.totalAmount || 0,
                        status: data.status || 'draft',
                        createdAt: this.convertTimestamp(data.createdAt),
                        updatedAt: this.convertTimestamp(data.updatedAt)
                    };

                    quotes.push(quote);
                }
            });

            // Trier côté client par date de mise à jour (plus récent en premier)
            quotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

            console.log('✅ [ALT SIMPLE] Devis utilisateur trouvés:', quotes.length);
            return quotes;

        } catch (error) {
            console.error('❌ [ALT SIMPLE] Erreur lors de la récupération des devis:', error);
            return [];
        }
    }

    // Méthode directe pour récupérer tous les devis d'un utilisateur
    async getAllUserQuotes(userId: string): Promise<SimpleQuote[]> {
        try {
            console.log('🔍 [ALT] Recherche de tous les devis pour userId:', userId);

            const quotesRef = collection(this.db, 'quotes');
            // Simplifier la requête pour éviter les problèmes d'index
            const q = query(
                quotesRef,
                where('userId', '==', userId),
                limit(20)
            );

            const querySnapshot = await getDocs(q);
            console.log('📊 [ALT] Nombre total de devis trouvés:', querySnapshot.docs.length);

            const quotes: SimpleQuote[] = [];

            querySnapshot.docs.forEach((doc, index) => {
                const data = doc.data();
                console.log(`📄 [ALT] Devis ${index + 1}:`, {
                    id: doc.id,
                    userId: data.userId,
                    status: data.status,
                    itemsCount: data.items?.length || 0,
                    totalAmount: data.totalAmount
                });

                // Conversion simple des données
                const quote: SimpleQuote = {
                    id: doc.id,
                    userId: data.userId || '',
                    items: this.convertItems(data.items || []),
                    totalAmount: data.totalAmount || 0,
                    status: data.status || 'draft',
                    createdAt: this.convertTimestamp(data.createdAt),
                    updatedAt: this.convertTimestamp(data.updatedAt)
                };

                quotes.push(quote);
            });

            // Trier côté client par date de mise à jour (plus récent en premier)
            quotes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

            console.log('✅ [ALT] Devis convertis:', quotes.length);
            return quotes;

        } catch (error) {
            console.error('❌ [ALT] Erreur lors de la récupération des devis:', error);
            return [];
        }
    }

    // Récupérer seulement les devis avec des items
    async getQuotesWithItems(userId: string): Promise<SimpleQuote[]> {
        const allQuotes = await this.getAllUserQuotes(userId);
        const quotesWithItems = allQuotes.filter(quote => quote.items && quote.items.length > 0);

        console.log('📦 [ALT] Devis avec items:', quotesWithItems.length);
        quotesWithItems.forEach((quote, index) => {
            console.log(`📋 [ALT] Devis ${index + 1} - Items:`, quote.items.length, 'Total:', quote.totalAmount);
        });

        return quotesWithItems;
    }

    // Récupérer le devis en cours (draft avec le plus d'items)
    async getCurrentQuoteAlternative(userId: string): Promise<SimpleQuote | null> {
        try {
            const allQuotes = await this.getAllUserQuotes(userId);
            const draftQuotes = allQuotes.filter(quote => quote.status === 'draft');

            console.log('📝 [ALT] Devis en mode draft:', draftQuotes.length);

            if (draftQuotes.length === 0) {
                console.log('⚠️ [ALT] Aucun devis draft trouvé');
                return null;
            }

            // Prendre le devis avec le plus d'items, ou le plus récent
            const bestQuote = draftQuotes.reduce((best, current) => {
                if (current.items.length > best.items.length) return current;
                if (current.items.length === best.items.length &&
                    new Date(current.updatedAt) > new Date(best.updatedAt)) return current;
                return best;
            });

            console.log('🎯 [ALT] Meilleur devis sélectionné:', {
                id: bestQuote.id,
                items: bestQuote.items.length,
                total: bestQuote.totalAmount
            });

            return bestQuote;

        } catch (error) {
            console.error('❌ [ALT] Erreur getCurrentQuoteAlternative:', error);
            return null;
        }
    }

    private convertItems(items: any[]): SimpleQuoteItem[] {
        if (!Array.isArray(items)) return [];

        return items.map((item, index) => ({
            id: item.id || `item_${index}_${Date.now()}`,
            productId: item.productId || '',
            productName: item.productName || item.name || 'Produit sans nom',
            quantity: item.quantity || 0,
            unitPrice: item.unitPrice || item.price || 0,
            totalPrice: item.totalPrice || (item.quantity * item.unitPrice) || 0,
            supplierName: item.supplierName || item.supplier || 'Fournisseur inconnu',
            addedAt: this.convertTimestamp(item.addedAt)
        }));
    }

    private convertTimestamp(timestamp: any): string {
        if (!timestamp) return new Date().toISOString();

        if (timestamp.toDate) {
            return timestamp.toDate().toISOString();
        }

        if (timestamp instanceof Date) {
            return timestamp.toISOString();
        }

        if (typeof timestamp === 'string') {
            return timestamp;
        }

        return new Date().toISOString();
    }

    // Statistiques simples
    async getQuoteStats(userId: string): Promise<{
        totalQuotes: number;
        draftQuotes: number;
        totalItems: number;
        totalValue: number;
    }> {
        const allQuotes = await this.getAllUserQuotes(userId);

        const stats = {
            totalQuotes: allQuotes.length,
            draftQuotes: allQuotes.filter(q => q.status === 'draft').length,
            totalItems: allQuotes.reduce((sum, q) => sum + q.items.length, 0),
            totalValue: allQuotes.reduce((sum, q) => sum + q.totalAmount, 0)
        };

        console.log('📊 [ALT] Statistiques:', stats);
        return stats;
    }
}

export const alternativeQuoteService = new AlternativeQuoteService();
export default alternativeQuoteService;
