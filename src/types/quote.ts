// Types pour le système de devis
export interface QuoteItem {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    supplierName: string;
    supplierId: string;
    addedAt: Date;
    image?: string;
    category?: string;
    specifications?: string;
}

export interface Quote {
    id: string;
    userId: string;
    items: QuoteItem[];
    totalAmount: number;
    status: 'draft' | 'sent' | 'approved' | 'rejected';
    createdAt: Date;
    updatedAt: Date;
    notes?: string;
}

export interface AddToQuoteRequest {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    supplierName: string;
    supplierId: string;
    image?: string;
    category?: string;
    specifications?: string;
}

export interface QuoteResponse {
    success: boolean;
    message: string;
    quote?: Quote;
    error?: string;
}
