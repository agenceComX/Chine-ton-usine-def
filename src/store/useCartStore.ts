import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
    category?: string;
    description?: string;
}

interface CartStore {
    items: CartItem[];
    isOpen: boolean;
    totalItems: number;
    totalPrice: number;

    // Actions
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    clearCart: () => void;
    toggleCart: () => void;
    openCart: () => void;
    closeCart: () => void;
}

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,
            totalItems: 0,
            totalPrice: 0,

            addItem: (newItem) => {
                set((state) => {
                    const existingItem = state.items.find(item => item.id === newItem.id);

                    let updatedItems;
                    if (existingItem) {
                        // Si le produit existe déjà, augmenter la quantité
                        updatedItems = state.items.map(item =>
                            item.id === newItem.id
                                ? { ...item, quantity: item.quantity + 1 }
                                : item
                        );
                    } else {
                        // Sinon, ajouter le nouveau produit
                        updatedItems = [...state.items, { ...newItem, quantity: 1 }];
                    }

                    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
                    const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

                    return {
                        items: updatedItems,
                        totalItems,
                        totalPrice,
                        isOpen: true // Ouvrir le panier après ajout
                    };
                });
            },

            removeItem: (id) => {
                set((state) => {
                    const updatedItems = state.items.filter(item => item.id !== id);
                    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
                    const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

                    return {
                        items: updatedItems,
                        totalItems,
                        totalPrice
                    };
                });
            },

            updateQuantity: (id, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(id);
                    return;
                }

                set((state) => {
                    const updatedItems = state.items.map(item =>
                        item.id === id ? { ...item, quantity } : item
                    );
                    const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
                    const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

                    return {
                        items: updatedItems,
                        totalItems,
                        totalPrice
                    };
                });
            },

            clearCart: () => {
                set({
                    items: [],
                    totalItems: 0,
                    totalPrice: 0,
                    isOpen: false
                });
            },

            toggleCart: () => {
                set((state) => ({ isOpen: !state.isOpen }));
            },

            openCart: () => {
                set({ isOpen: true });
            },

            closeCart: () => {
                set({ isOpen: false });
            }
        }),
        {
            name: 'cart-storage', // nom de la clé dans localStorage
        }
    )
);
