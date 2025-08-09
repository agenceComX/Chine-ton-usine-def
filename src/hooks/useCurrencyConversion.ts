import { useState, useEffect } from 'react';
import { UserCurrency } from '../types';
import { convertCurrency, formatPrice } from '../data/exchangeRates';
import { useCurrency } from '../context/CurrencyContext';

// Hook personnalisé pour la conversion automatique de devises
export const useCurrencyConversion = (amountCNY: number) => {
    const { currency } = useCurrency();
    const [convertedAmount, setConvertedAmount] = useState<number>(0);
    const [formattedPrice, setFormattedPrice] = useState<string>('');
    const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

    // Conversion automatique quand le montant ou la devise change
    useEffect(() => {
        const newAmount = convertCurrency(amountCNY, currency);
        const newFormattedPrice = formatPrice(newAmount, currency);

        setConvertedAmount(newAmount);
        setFormattedPrice(newFormattedPrice);
        setLastUpdate(Date.now());

        console.log(`💱 Currency conversion: ${amountCNY} CNY → ${newAmount} ${currency} (${newFormattedPrice})`);
    }, [amountCNY, currency]);

    // Écouter les événements de changement de devise pour forcer la mise à jour
    useEffect(() => {
        const handleCurrencyChange = (event: CustomEvent) => {
            console.log('🔄 Currency change event received:', event.detail);
            const newAmount = convertCurrency(amountCNY, currency);
            const newFormattedPrice = formatPrice(newAmount, currency);

            setConvertedAmount(newAmount);
            setFormattedPrice(newFormattedPrice);
            setLastUpdate(Date.now());
        };

        window.addEventListener('currencyChanged', handleCurrencyChange as EventListener);

        return () => {
            window.removeEventListener('currencyChanged', handleCurrencyChange as EventListener);
        };
    }, [amountCNY, currency]);

    return {
        convertedAmount,
        formattedPrice,
        currency,
        lastUpdate
    };
};

// Hook pour convertir plusieurs montants à la fois
export const useBulkCurrencyConversion = (amounts: { [key: string]: number }) => {
    const { currency } = useCurrency();
    const [convertedAmounts, setConvertedAmounts] = useState<{ [key: string]: number }>({});
    const [formattedPrices, setFormattedPrices] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        const newAmounts: { [key: string]: number } = {};
        const newFormattedPrices: { [key: string]: string } = {};

        Object.entries(amounts).forEach(([key, amountCNY]) => {
            const convertedAmount = convertCurrency(amountCNY, currency);
            newAmounts[key] = convertedAmount;
            newFormattedPrices[key] = formatPrice(convertedAmount, currency);
        });

        setConvertedAmounts(newAmounts);
        setFormattedPrices(newFormattedPrices);
    }, [amounts, currency]);

    // Écouter les événements de changement de devise
    useEffect(() => {
        const handleCurrencyChange = () => {
            const newAmounts: { [key: string]: number } = {};
            const newFormattedPrices: { [key: string]: string } = {};

            Object.entries(amounts).forEach(([key, amountCNY]) => {
                const convertedAmount = convertCurrency(amountCNY, currency);
                newAmounts[key] = convertedAmount;
                newFormattedPrices[key] = formatPrice(convertedAmount, currency);
            });

            setConvertedAmounts(newAmounts);
            setFormattedPrices(newFormattedPrices);
        };

        window.addEventListener('currencyChanged', handleCurrencyChange);

        return () => {
            window.removeEventListener('currencyChanged', handleCurrencyChange);
        };
    }, [amounts, currency]);

    return {
        convertedAmounts,
        formattedPrices,
        currency
    };
};
