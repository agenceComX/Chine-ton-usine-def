import React from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { useCurrencyConversion, useBulkCurrencyConversion } from '../hooks/useCurrencyConversion';
import { UserCurrency } from '../types';

const CurrencyDemo: React.FC = () => {
    const { currency, setCurrency, currencyNames } = useCurrency();

    // Test de conversion simple
    const { formattedPrice: singlePrice, lastUpdate } = useCurrencyConversion(100); // 100 CNY

    // Test de conversion multiple
    const testAmounts = {
        small: 50,    // 50 CNY
        medium: 500,  // 500 CNY
        large: 5000,  // 5000 CNY
    };
    const { formattedPrices: bulkPrices } = useBulkCurrencyConversion(testAmounts);

    const handleCurrencyChange = (newCurrency: UserCurrency) => {
        console.log('🔄 Demo: Currency change initiated to', newCurrency);
        setCurrency(newCurrency);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                🔄 Démonstration de conversion automatique de devises
            </h2>

            {/* Sélecteur de devise */}
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Sélectionner une devise :
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(currencyNames).map(([code, name]) => (
                        <button
                            key={code}
                            onClick={() => handleCurrencyChange(code as UserCurrency)}
                            className={`p-3 rounded-lg border-2 transition-all duration-200 ${currency === code
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                                }`}
                        >
                            <div className="font-semibold">{code}</div>
                            <div className="text-sm text-gray-600">{name}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Devise actuelle */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800">
                    <strong>Devise actuelle :</strong> {currency} ({currencyNames[currency]})
                </p>
                <p className="text-blue-600 text-sm">
                    Dernière mise à jour : {new Date(lastUpdate).toLocaleTimeString()}
                </p>
            </div>

            {/* Test de conversion simple */}
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Conversion simple : 100 CNY
                </h3>
                <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                        {singlePrice}
                    </p>
                    <p className="text-gray-600 text-sm">
                        Prix converti automatiquement
                    </p>
                </div>
            </div>

            {/* Test de conversion multiple */}
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Conversions multiples
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-red-50 rounded-lg">
                        <h4 className="font-semibold text-red-800 mb-2">Petit prix</h4>
                        <p className="text-gray-600 text-sm">50 CNY =</p>
                        <p className="text-xl font-bold text-red-600">
                            {bulkPrices.small}
                        </p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg">
                        <h4 className="font-semibold text-yellow-800 mb-2">Prix moyen</h4>
                        <p className="text-gray-600 text-sm">500 CNY =</p>
                        <p className="text-xl font-bold text-yellow-600">
                            {bulkPrices.medium}
                        </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">Gros prix</h4>
                        <p className="text-gray-600 text-sm">5000 CNY =</p>
                        <p className="text-xl font-bold text-green-600">
                            {bulkPrices.large}
                        </p>
                    </div>
                </div>
            </div>

            {/* Instructions */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">
                    🧪 Instructions de test
                </h4>
                <ul className="list-disc list-inside text-yellow-700 text-sm space-y-1">
                    <li>Cliquez sur une devise différente ci-dessus</li>
                    <li>Observez la conversion automatique en temps réel</li>
                    <li>Vérifiez les logs dans la console du navigateur</li>
                    <li>Tous les prix se mettent à jour automatiquement</li>
                </ul>
            </div>
        </div>
    );
};

export default CurrencyDemo;
