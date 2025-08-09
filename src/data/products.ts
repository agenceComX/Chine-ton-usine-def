import { Product } from "../types";

// Mock product data - Nouveaux produits variés
export const products: Product[] = [];

// Helper function to get product by ID
export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id);
};

// Helper function to get products by category
export const getProductsByCategory = (category: string): Product[] => {
  if (category === "Toutes") return products;
  return products.filter(product => product.category === category);
};

// Helper function to get available categories
export const getCategories = (): string[] => {
  const categories = [...new Set(products.map(product => product.category))];
  return ["Toutes", ...categories];
};
