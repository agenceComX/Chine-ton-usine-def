import React, { useEffect, useState } from 'react';
import { useProducts } from '../hooks/useProducts';

const ImageDebugger: React.FC = () => {
    const { products, loading } = useProducts();
    const [debugInfo, setDebugInfo] = useState<any[]>([]);

    useEffect(() => {
        if (!loading && products.length > 0) {
            const debug = products.slice(0, 5).map((product, index) => ({
                index: index + 1,
                id: product.id,
                name: typeof product.name === 'string' ? product.name : 'Nom complexe',
                imageUrl: product.image,
                imageValid: !!product.image && product.image !== '',
                imageType: typeof product.image
            }));
            setDebugInfo(debug);
            console.log('🐛 Debug Info pour les 5 premiers produits:', debug);
        }
    }, [products, loading]);

    if (loading) {
        return <div className="p-4 bg-yellow-100 text-yellow-800">Chargement des produits...</div>;
    }

    return (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg max-w-md max-h-96 overflow-y-auto z-50">
            <h3 className="font-bold mb-2">🐛 Debug Images</h3>
            {debugInfo.map((info) => (
                <div key={info.id} className="mb-2 text-xs border-b border-gray-600 pb-2">
                    <div><strong>{info.index}. {info.name}</strong></div>
                    <div>ID: {info.id}</div>
                    <div className={info.imageValid ? 'text-green-400' : 'text-red-400'}>
                        Image: {info.imageValid ? '✅ Valide' : '❌ Invalide'}
                    </div>
                    <div>Type: {info.imageType}</div>
                    <div className="text-xs text-gray-300 break-all">
                        URL: {info.imageUrl ? info.imageUrl.substring(0, 50) + '...' : 'Aucune'}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ImageDebugger;
