// Script pour corriger l'incohérence des prix entre les pages

// Utilitaire pour standardiser l'affichage des prix
export const formatProductPrice = (price: any): string => {
    // Si c'est déjà un nombre en EUR (nos nouveaux produits)
    if (typeof price === 'number') {
        return `${price.toFixed(2)}€`;
    }

    // Si c'est un objet avec différentes devises (anciens produits)
    if (typeof price === 'object' && price) {
        // Priorité EUR > CNY converti > valeur par défaut
        if (price.eur) {
            return `${parseFloat(price.eur).toFixed(2)}€`;
        }
        if (price.cny) {
            // Conversion CNY vers EUR (taux approximatif 1 EUR = 7.2 CNY)
            const eurPrice = price.cny / 7.2;
            return `${eurPrice.toFixed(2)}€`;
        }
        if (price.unitCny) {
            const eurPrice = price.unitCny / 7.2;
            return `${eurPrice.toFixed(2)}€`;
        }
    }

    // Valeur par défaut si prix invalide
    return 'Prix N/A';
};

// Utilitaire pour obtenir le prix numérique standardisé
export const getStandardizedPrice = (price: any): number => {
    if (typeof price === 'number') {
        return price;
    }

    if (typeof price === 'object' && price) {
        if (price.eur) {
            return parseFloat(price.eur);
        }
        if (price.cny) {
            return price.cny / 7.2; // Conversion CNY vers EUR
        }
        if (price.unitCny) {
            return price.unitCny / 7.2;
        }
    }

    return 0;
};

export default { formatProductPrice, getStandardizedPrice };
