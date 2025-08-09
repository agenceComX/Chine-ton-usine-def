import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Globe, ChevronDown, User, LogOut, Settings, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useQuery } from '../../hooks/useSupabase';
import { Quote, Company, Appointment } from '../../types';
import Button from '../ui/Button';

const Header: React.FC = () => {
    const { language, setLanguage, t } = useLanguage();
    const { user, logout } = useAuth(); // Utilisation du contexte d'authentification

    // Log de débogage pour l'état de l'utilisateur
    console.log('Header user state:', user);

    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [notifications, setNotifications] = useState<any[]>([]);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    // Fetch data for notifications
    const { data: quotes } = useQuery<Quote>('quotes', {
        filter: { status: 'pending' },
        orderBy: { column: 'created_at', ascending: false }
    });
    const { data: companies } = useQuery<Company>('companies');
    const { data: appointments } = useQuery<Appointment>('appointments', {
        filter: { status: 'pending' },
        orderBy: { column: 'created_at', ascending: false }
    });

    // Format time ago
    const formatTimeAgo = (date: Date): string => {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'À l\'instant';
        if (diffMins < 60) return `il y a ${diffMins} min`;
        if (diffHours < 24) return `il y a ${diffHours}h`;
        return `il y a ${diffDays}j`;
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setNotificationsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Update notifications when data changes
    useEffect(() => {
        const allNotifications = [
            ...(quotes?.map((quote: Quote) => ({
                id: quote.id,
                type: 'quote',
                date: new Date(quote.created_at),
                message: `Nouveau devis en attente pour ${companies?.find((c: Company) => c.id === quote.company_id)?.name}`,
            })) || []),
            ...(appointments?.map((appointment: Appointment) => ({
                id: appointment.id,
                type: 'appointment',
                date: new Date(appointment.created_at),
                message: `Nouvelle demande de rendez-vous de ${companies?.find((c: Company) => c.id === appointment.company_id)?.name}`,
            })) || []),
        ].sort((a, b) => b.date.getTime() - a.date.getTime());

        setNotifications(allNotifications);
    }, [quotes, appointments, companies]);

    const toggleProfile = () => {
        setProfileOpen(!profileOpen);
        if (notificationsOpen) setNotificationsOpen(false);
    };

    const toggleNotifications = () => {
        setNotificationsOpen(!notificationsOpen);
        if (profileOpen) setProfileOpen(false);
    };

    const changeLanguage = (newLanguage: 'fr' | 'en' | 'ar') => {
        setLanguage(newLanguage);
        setProfileOpen(false);
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        }
    };

    return (
        <header className="bg-white shadow-sm py-3 px-4 md:px-6 fixed top-0 right-0 left-0 md:left-auto z-30">
            <div className="flex items-center justify-between">
                <div className="flex items-center md:w-1/3">
                    <div className="relative w-full max-w-xs hidden md:block">
                        <input
                            type="text"
                            placeholder={t('search')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    {/* Lien d'inscription */}
                    <Link to="/register">
                        <Button variant="outline" className="hidden md:flex items-center">
                            <UserPlus size={16} className="mr-2" />
                            {t('register')}
                        </Button>
                    </Link>

                    {/* Language selector */}
                    <div className="hidden md:flex items-center space-x-2">
                        <button
                            onClick={() => changeLanguage('fr')}
                            className={`px-2 py-1 text-sm rounded transition-colors ${language === 'fr' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                        >
                            FR
                        </button>
                        <button
                            onClick={() => changeLanguage('en')}
                            className={`px-2 py-1 text-sm rounded transition-colors ${language === 'en' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                        >
                            EN
                        </button>
                        <button
                            onClick={() => changeLanguage('ar')}
                            className={`px-2 py-1 text-sm rounded transition-colors ${language === 'ar' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                        >
                            AR
                        </button>
                    </div>

                    {/* Notifications dropdown - visible seulement si connecté */}
                    {user && user.id && (
                        <div className="relative" ref={notificationsRef}>
                            <button
                                onClick={toggleNotifications}
                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors relative"
                            >
                                <Bell size={20} />
                                {notifications.length > 0 && (
                                    <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
                                )}
                            </button>

                            {notificationsOpen && (
                                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-md shadow-lg py-2 z-50">
                                    <div className="px-4 py-2 border-b border-gray-200">
                                        <h3 className="font-semibold">{t('notifications')}</h3>
                                    </div>
                                    <div className="max-h-96 overflow-y-auto">
                                        {notifications.length > 0 ? (
                                            notifications.map(notification => (
                                                <div key={notification.id} className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                                                    <p className="text-sm">{notification.message}</p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {formatTimeAgo(notification.date)}
                                                    </p>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-3 text-gray-500 text-sm text-center">
                                                Aucune notification
                                            </div>
                                        )}
                                    </div>
                                    {notifications.length > 0 && (
                                        <div className="px-4 py-2 text-center border-t border-gray-200">
                                            <button
                                                onClick={() => {
                                                    setNotificationsOpen(false);
                                                    navigate('/notifications');
                                                }}
                                                className="text-sm text-blue-600 hover:text-blue-800"
                                            >
                                                {t('viewAll')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Profile dropdown - visible seulement si connecté */}
                    {user && user.id && (
                        <div className="relative">
                            <button
                                onClick={toggleProfile}
                                className="flex items-center space-x-2 focus:outline-none"
                            >
                                <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-200">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <User size={32} className="h-full w-full p-1 text-gray-500" />
                                    )}
                                </div>
                                <span className="hidden md:block text-sm font-medium text-gray-700">{user.name}</span>
                                <ChevronDown size={16} className="hidden md:block text-gray-500" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-200 rounded-md shadow-lg py-2 z-50">
                                    <div className="px-4 py-2 border-b border-gray-200">
                                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                    <div className="py-1">
                                        <button
                                            onClick={() => {
                                                setProfileOpen(false);
                                                navigate('/profile');
                                            }}
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                        >
                                            <User size={16} className="mr-3 text-gray-500" />
                                            {t('profile')}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setProfileOpen(false);
                                                navigate('/settings');
                                            }}
                                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                        >
                                            <Settings size={16} className="mr-3 text-gray-500" />
                                            {t('settings')}
                                        </button>
                                    </div>
                                    <div className="py-1 border-t border-gray-200">
                                        <div className="px-4 py-2">
                                            <p className="text-xs text-gray-500 mb-1">{t('language')}</p>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => changeLanguage('fr')}
                                                    className={`px-2 py-1 text-xs rounded ${language === 'fr' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                                                >
                                                    Français
                                                </button>
                                                <button
                                                    onClick={() => changeLanguage('en')}
                                                    className={`px-2 py-1 text-xs rounded ${language === 'en' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                                                >
                                                    English
                                                </button>
                                                <button
                                                    onClick={() => changeLanguage('ar')}
                                                    className={`px-2 py-1 text-xs rounded ${language === 'ar' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                                                >
                                                    العربية
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="py-1 border-t border-gray-200">
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
                                        >
                                            <LogOut size={16} className="mr-3" />
                                            {t('logout')}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bouton de connexion - visible seulement si NON connecté */}
                    {(!user || !user.id) && (
                        <div className="flex items-center space-x-2">
                            <Link to="/login">
                                <Button variant="outline" size="sm">
                                    Connexion
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
