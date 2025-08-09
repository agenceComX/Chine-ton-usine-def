// Mapping automatique des produits pour la recherche
// Généré automatiquement - Ne pas modifier manuellement

export interface ProductMapping {
  id: string;
  name: string;
  searchTerms: string[];
}

export const productMappings: ProductMapping[] = [
  {
    "id": "02oSF4GgwQdqamwvSG7x",
    "name": "Smartphone Android 12\"",
    "searchTerms": [
      "smartphone android 12\"",
      "smartphone",
      "android",
      "12\"",
      "smartphone",
      "android"
    ]
  },
  {
    "id": "05NB7N3pBV3hV3x8yIpw",
    "name": "Smartphone Android 12\"",
    "searchTerms": [
      "smartphone android 12\"",
      "smartphone",
      "android",
      "12\"",
      "smartphone",
      "android"
    ]
  },
  {
    "id": "15iGotdfqK3tOLTG5B94",
    "name": "Lunettes de Soleil Premium UV400",
    "searchTerms": [
      "lunettes de soleil premium uv400",
      "lunettes",
      "de",
      "soleil",
      "premium",
      "uv400",
      "lunettes",
      "soleil",
      "premium",
      "uv400"
    ]
  },
  {
    "id": "8836NVwKGnG73HZZ3jjy",
    "name": "Montre Connectée Smartwatch Pro X1",
    "searchTerms": [
      "montre connectée smartwatch pro x1",
      "montre",
      "connectée",
      "smartwatch",
      "pro",
      "x1",
      "montre",
      "connectée",
      "smartwatch"
    ]
  },
  {
    "id": "RiSsGCb7RLP4Dqhd3WGl",
    "name": "Powerbank 20000mAh Ultra-Compact",
    "searchTerms": [
      "powerbank 20000mah ultra-compact",
      "powerbank",
      "20000mah",
      "ultra-compact",
      "powerbank",
      "20000mah",
      "ultra-compact"
    ]
  },
  {
    "id": "aR33dIGSpdzc6iNEz9Py",
    "name": "Chargeur Sans Fil Rapide 15W",
    "searchTerms": [
      "chargeur sans fil rapide 15w",
      "chargeur",
      "sans",
      "fil",
      "rapide",
      "15w",
      "chargeur",
      "sans",
      "rapide"
    ]
  },
  {
    "id": "cqm1WqPMv2owflUGLcix",
    "name": "Écouteurs Bluetooth Pro 5.0",
    "searchTerms": [
      "écouteurs bluetooth pro 5.0",
      "écouteurs",
      "bluetooth",
      "pro",
      "5.0",
      "écouteurs",
      "bluetooth"
    ]
  },
  {
    "id": "vWLNL0zywvuEeMo7qGiA",
    "name": "Housse Téléphone Protection 360°",
    "searchTerms": [
      "housse téléphone protection 360°",
      "housse",
      "téléphone",
      "protection",
      "360°",
      "housse",
      "téléphone",
      "protection",
      "360°"
    ]
  }
];

// Fonction de recherche de produit par nom
export function findProductByName(searchQuery: string): ProductMapping | null {
  const query = searchQuery.toLowerCase().trim();
  
  // Recherche exacte d'abord
  for (const product of productMappings) {
    if (product.name.toLowerCase() === query) {
      return product;
    }
  }
  
  // Recherche partielle
  for (const product of productMappings) {
    if (product.searchTerms.some(term => term.includes(query) || query.includes(term))) {
      return product;
    }
  }
  
  return null;
}

// Fonction pour obtenir l'URL de la fiche produit
export function getProductDetailUrl(productId: string): string {
  return `/product/${productId}`;
}
