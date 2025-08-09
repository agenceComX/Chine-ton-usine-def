import React from 'react';
import {
    Users,
    Gift,
    Star,
    Search,
    BarChart3
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface InfluencerSidebarProps {
    activeSection: string;
    setActiveSection: (section: string) => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

const InfluencerSidebar: React.FC<InfluencerSidebarProps> = ({ activeSection, setActiveSection, isOpen, setIsOpen }) => {
    const { t } = useLanguage();

    const menuItems = [
        { id: 'collaborations', label: t('influencer.dashboard.collaborations'), icon: <Users size={20} /> },
        { id: 'referral', label: t('influencer.dashboard.referral'), icon: <Gift size={20} /> },
        { id: 'stars', label: t('influencer.dashboard.stars'), icon: <Star size={20} /> },
        { id: 'search', label: t('influencer.dashboard.search'), icon: <Search size={20} /> },
        { id: 'stats', label: t('influencer.dashboard.stats'), icon: <BarChart3 size={20} /> }
    ];

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar - Style admin avec positionnement responsive */}
            <aside
                className={`
                    fixed lg:sticky top-0 left-0 w-64 z-30 flex flex-col 
                    bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-lg
                    transform transition-transform duration-300 lg:transform-none
                    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
                style={{ height: '100vh', alignSelf: 'flex-start' }}
            >
                <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
                    <span className="text-xl font-bold tracking-tight text-blue-600 dark:text-blue-400">{t('influencer.dashboard.title')}</span>
                </div>

                <nav className="flex-1 py-4 px-3 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                    <div className="space-y-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveSection(item.id);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 ${activeSection === item.id ? 'bg-blue-50 dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-semibold border-r-3 border-blue-600' : ''
                                    }`}
                            >
                                <span className="mr-3 text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform">{item.icon}</span>
                                <span className="truncate text-sm font-medium">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex-shrink-0">
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        Espace Influenceur
                    </div>
                </div>
            </aside>
        </>
    );
};

export default InfluencerSidebar;
