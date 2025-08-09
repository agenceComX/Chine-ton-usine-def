import { useState, useEffect } from 'react';

interface ChatState {
    isOpen: boolean;
    unreadCount: number;
    agentStatus: 'online' | 'offline' | 'busy';
    lastMessage?: string;
}

export const useChatSupport = () => {
    const [chatState, setChatState] = useState<ChatState>({
        isOpen: false,
        unreadCount: 0,
        agentStatus: 'online'
    });

    // Simulation du statut des agents
    useEffect(() => {
        const updateAgentStatus = () => {
            const hour = new Date().getHours();

            // Logique horaire : plus d'agents disponibles en journée
            if (hour >= 9 && hour <= 18) {
                setChatState(prev => ({
                    ...prev,
                    agentStatus: Math.random() > 0.3 ? 'online' : 'busy'
                }));
            } else if (hour >= 19 && hour <= 22) {
                setChatState(prev => ({
                    ...prev,
                    agentStatus: Math.random() > 0.6 ? 'online' : 'busy'
                }));
            } else {
                setChatState(prev => ({
                    ...prev,
                    agentStatus: 'offline'
                }));
            }
        };

        updateAgentStatus();
        const interval = setInterval(updateAgentStatus, 5 * 60 * 1000); // Vérifier toutes les 5 minutes

        return () => clearInterval(interval);
    }, []);

    // Messages proactifs
    useEffect(() => {
        const proactiveMessages = [
            "👋 Besoin d'aide pour votre recherche ?",
            "💡 Avez-vous trouvé ce que vous cherchiez ?",
            "🎯 Des questions sur nos services ?",
            "🚚 Besoin d'infos sur la livraison ?"
        ];

        // Afficher un message proactif après 30 secondes si le chat n'est pas ouvert
        const timer = setTimeout(() => {
            if (!chatState.isOpen) {
                const randomMessage = proactiveMessages[Math.floor(Math.random() * proactiveMessages.length)];
                setChatState(prev => ({
                    ...prev,
                    unreadCount: prev.unreadCount + 1,
                    lastMessage: randomMessage
                }));

                // Notification toast (optionnel)
                showNotification(randomMessage);
            }
        }, 30000);

        return () => clearTimeout(timer);
    }, [chatState.isOpen]);

    const openChat = () => {
        setChatState(prev => ({
            ...prev,
            isOpen: true,
            unreadCount: 0
        }));
    };

    const closeChat = () => {
        setChatState(prev => ({
            ...prev,
            isOpen: false
        }));
    };

    const showNotification = (message: string) => {
        // Notification navigateur (si autorisée)
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('ChineTonUsine Support', {
                body: message,
                icon: '/favicon.ico',
                badge: '/favicon.ico'
            });
        }
    };

    const requestNotificationPermission = async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        return false;
    };

    return {
        ...chatState,
        openChat,
        closeChat,
        requestNotificationPermission
    };
};
