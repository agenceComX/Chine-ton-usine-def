import React from 'react';
import { ExternalLink, Package } from 'lucide-react';

interface SearchSuggestionProps {
    suggestion: string;
    isProduct: boolean;
    onClick: () => void;
    className?: string;
}

const SearchSuggestion: React.FC<SearchSuggestionProps> = ({
    suggestion,
    isProduct,
    onClick,
    className = ''
}) => {
    return (
        <li
            className={`px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center justify-between transition-colors ${className}`}
            onClick={onClick}
        >
            <div className="flex items-center space-x-2">
                {isProduct ? (
                    <Package className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : (
                    <div className="w-4 h-4" />
                )}
                <span className={`text-gray-700 dark:text-gray-200 ${isProduct ? 'font-medium' : ''}`}>
                    {suggestion}
                </span>
            </div>
            {isProduct && (
                <div className="flex items-center space-x-1 text-xs text-green-600 dark:text-green-400">
                    <ExternalLink className="w-3 h-3" />
                    <span>Voir le produit</span>
                </div>
            )}
        </li>
    );
};

export default SearchSuggestion;
