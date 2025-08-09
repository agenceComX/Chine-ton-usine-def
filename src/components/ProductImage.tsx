import React, { useState, useEffect } from 'react';
import { Package, AlertCircle, Check } from 'lucide-react';
import { getPlaceholderImage } from '../utils/placeholderImages';
import { getAlternativeImageUrl, getReliableFallbackImage } from '../utils/alternativeImages';

interface ProductImageProps {
    src: string;
    alt: string;
    className?: string;
    loading?: 'lazy' | 'eager';
    debug?: boolean;
    category?: string;
    productName?: string;
}

const ProductImage: React.FC<ProductImageProps> = ({
    src,
    alt,
    className = '',
    loading = 'lazy',
    debug = false,
    category = '',
    productName = ''
}) => {
    const [imageError, setImageError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [debugInfo, setDebugInfo] = useState<string>('');
    const [attemptIndex, setAttemptIndex] = useState(0);

    useEffect(() => {
        if (debug) {
            setDebugInfo(`URL: ${src?.substring(0, 50)}...`);
        }
    }, [src, debug]);

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const img = e.target as HTMLImageElement;

        if (debug) {
            console.log('❌ Erreur de chargement d\'image:', img.src);
            console.log('❌ Tentative:', attemptIndex);
        }

        // Essayer des sources alternatives avant le fallback SVG
        if (attemptIndex < 3) {
            const newAttemptIndex = attemptIndex + 1;
            setAttemptIndex(newAttemptIndex);

            // Essayer une source alternative
            const altUrl = getAlternativeImageUrl(productName, category, newAttemptIndex);
            if (altUrl !== img.src) {
                img.src = altUrl;
                return;
            }
        }

        // Essayer une image de fallback fiable
        if (!img.src.includes('placeholder') && !img.src.includes('dummyimage') && !img.src.startsWith('data:')) {
            img.src = getReliableFallbackImage(category);
            return;
        }

        // Finalement, utiliser le placeholder SVG
        if (!img.src.startsWith('data:')) {
            img.src = getPlaceholderImage(category);
            return;
        }

        setImageError(true);
        setIsLoading(false);
    };

    const handleImageLoad = () => {
        if (debug) {
            console.log('✅ Image chargée avec succès:', src);
        }
        setIsLoading(false);
    };

    // Vérifier si l'URL est valide
    const isValidUrl = (url: string) => {
        if (!url || typeof url !== 'string' || url.trim() === '') {
            if (debug) console.log('❌ URL invalide ou vide:', url);
            return false;
        }
        try {
            new URL(url);
            return true;
        } catch {
            if (debug) console.log('❌ URL malformée:', url);
            return false;
        }
    };

    if (imageError || !src || !isValidUrl(src)) {
        return (
            <div className={`${className} bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 relative`}>
                <div className="text-center p-4">
                    <AlertCircle size={32} className="text-red-400 dark:text-red-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Image non disponible</p>
                    {debug && (
                        <div className="mt-2 text-xs text-red-600 dark:text-red-400 break-all">
                            {debugInfo}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="relative">
            {isLoading && (
                <div className={`${className} bg-gray-200 dark:bg-gray-700 animate-pulse flex items-center justify-center absolute inset-0 z-10`}>
                    <Package size={32} className="text-gray-400 dark:text-gray-500" />
                </div>
            )}
            <img
                src={src}
                alt={alt}
                className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
                onError={handleImageError}
                onLoad={handleImageLoad}
                loading={loading}
                referrerPolicy="no-referrer"
            />
            {debug && !isLoading && !imageError && (
                <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs flex items-center">
                    <Check size={12} className="mr-1" />
                    OK
                </div>
            )}
        </div>
    );
};

export default ProductImage;
