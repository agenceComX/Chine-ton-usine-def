import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot' | 'agent';
    timestamp: Date;
    type?: 'text' | 'options' | 'image';
    options?: string[];
}

interface ChatSupportProps {
    isOpen: boolean;
    onClose: () => void;
    onOpenCalculator?: () => void;
}

const ChatSupport: React.FC<ChatSupportProps> = ({ isOpen, onClose, onOpenCalculator }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [chatMode, setChatMode] = useState<'bot' | 'agent'>('bot');
    const [agentStatus] = useState<'online' | 'offline' | 'busy'>('online');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Messages de bienvenue
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setTimeout(() => {
                addBotMessage("👋 Bonjour ! Je suis votre assistant virtuel ChineTonUsine. Comment puis-je vous aider aujourd'hui ?", 'options', [
                    "💰 Questions sur les prix",
                    "🚚 Informations livraison",
                    "📦 Suivre ma commande",
                    "🤝 Parler à un agent",
                    "❓ Autres questions"
                ]);
            }, 500);
        }
    }, [isOpen]);

    // Auto-scroll vers le bas
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const addMessage = (text: string, sender: 'user' | 'bot' | 'agent', type: 'text' | 'options' = 'text', options?: string[]) => {
        const newMessage: Message = {
            id: Date.now().toString(),
            text,
            sender,
            timestamp: new Date(),
            type,
            options
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const addBotMessage = (text: string, type: 'text' | 'options' = 'text', options?: string[]) => {
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            addMessage(text, 'bot', type, options);
        }, 1000 + Math.random() * 1000); // Simulation temps de réponse
    };

    const handleSendMessage = () => {
        if (!inputText.trim()) return;

        addMessage(inputText, 'user');
        const userMessage = inputText.toLowerCase();
        setInputText('');

        // Simulation réponses bot
        handleBotResponse(userMessage);
    };

    const handleOptionClick = (option: string) => {
        addMessage(option, 'user');
        handleBotResponse(option.toLowerCase());
    };

    const handleBotResponse = (userInput: string) => {
        if (userInput.includes('prix') || userInput.includes('coût') || userInput.includes('💰')) {
            addBotMessage("💰 Pour les prix, tout dépend de plusieurs facteurs :\n\n• Quantité commandée\n• Mode de transport choisi\n• Pays de destination\n• Urgence de livraison\n\n🧮 Avez-vous essayé notre calculateur de coûts ? Il vous donnera une estimation précise !", 'options', [
                "🧮 Ouvrir le calculateur",
                "� Comparer des produits",
                "💬 Autres questions"
            ]);
        }
        else if (userInput.includes('livraison') || userInput.includes('transport') || userInput.includes('🚚')) {
            addBotMessage("🚚 Nos options de livraison :\n\n⚡ **Express (7-10 jours)** - 8€/kg\n📦 **Standard (15-20 jours)** - 5€/kg\n🐌 **Économique (25-35 jours)** - 3€/kg\n\n🌍 Livraison dans toute l'Europe avec suivi en temps réel !", 'options', [
                "🌍 Zones de livraison",
                "📍 Suivi de commande",
                "💬 Autres questions"
            ]);
        }
        else if (userInput.includes('commande') || userInput.includes('suivi') || userInput.includes('📦')) {
            addBotMessage("📦 Pour suivre votre commande, j'ai besoin de votre numéro de commande.\n\nFormat : CTU-XXXXXX-XXXX\n\n📱 Vous pouvez aussi utiliser notre système de suivi en temps réel avec notifications !", 'options', [
                "📱 Activer notifications",
                "📞 Contacter transporteur",
                "💬 Autres questions"
            ]);
        }
        else if (userInput.includes('agent') || userInput.includes('humain') || userInput.includes('🤝')) {
            handleAgentTransfer();
        }
        else if (userInput.includes('calculateur') || userInput.includes('🧮')) {
            addBotMessage("🧮 Parfait ! Le calculateur de coûts vous permettra d'estimer :\n\n• Coût des produits\n• Frais de transport\n• Droits de douane\n• Frais de service\n\n➡️ Je vais l'ouvrir pour vous !", 'options', [
                "✅ Ouvrir calculateur",
                "� Comparer des produits",
                "💬 Retour au menu"
            ]);
        }
        else if (userInput.includes('ouvrir calculateur') || userInput.includes('✅')) {
            if (onOpenCalculator) {
                onOpenCalculator();
                addBotMessage("🎉 Calculateur ouvert ! Vous pouvez maintenant estimer vos coûts d'import en remplissant le formulaire.");
            }
        }
        else {
            // Réponse générique avec suggestions
            addBotMessage("🤔 Je comprends votre question. Voici comment je peux vous aider :", 'options', [
                "💰 Questions prix & coûts",
                "🚚 Livraison & transport",
                "📦 Suivi de commande",
                "🤝 Parler à un agent",
                "📞 Nos coordonnées"
            ]);
        }
    };

    const handleAgentTransfer = () => {
        if (agentStatus === 'online') {
            setChatMode('agent');
            addMessage("🤝 Transfer vers un agent...", 'bot');
            setTimeout(() => {
                addMessage("👨‍💼 Bonjour ! Je suis Marc, votre conseiller dédié. Comment puis-je vous aider ?", 'agent');
            }, 2000);
        } else {
            addBotMessage(`😔 Nos agents sont actuellement ${agentStatus === 'busy' ? 'occupés' : 'hors ligne'}.\n\n📞 Vous pouvez :\n• Laisser un message\n• Nous appeler au +33 1 23 45 67 89\n• Envoyer un email à support@chinetonusine.fr`, 'options', [
                "✉️ Laisser un message",
                "📞 Nos coordonnées",
                "💬 Continuer avec le bot"
            ]);
        }
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={onClose}
                    />

                    {/* Chat Window */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed bottom-4 right-4 w-96 max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-2rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                        {chatMode === 'bot' ? '🤖' : '👨‍💼'}
                                    </div>
                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${agentStatus === 'online' ? 'bg-green-500' :
                                            agentStatus === 'busy' ? 'bg-yellow-500' : 'bg-gray-500'
                                        }`} />
                                </div>
                                <div>
                                    <h3 className="font-semibold">
                                        {chatMode === 'bot' ? 'Assistant IA' : 'Marc - Conseiller'}
                                    </h3>
                                    <p className="text-sm text-white/80">
                                        {chatMode === 'bot' ? 'Réponse immédiate' :
                                            agentStatus === 'online' ? 'En ligne' :
                                                agentStatus === 'busy' ? 'Occupé' : 'Hors ligne'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50">
                            <AnimatePresence>
                                {messages.map((message) => (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${message.sender === 'user'
                                                ? 'bg-blue-600 text-white'
                                                : message.sender === 'agent'
                                                    ? 'bg-green-100 text-green-900 border border-green-200'
                                                    : 'bg-white text-gray-900 border border-gray-200'
                                            }`}>
                                            <div className="whitespace-pre-line">
                                                {message.text}
                                            </div>

                                            {/* Options */}
                                            {message.type === 'options' && message.options && (
                                                <div className="mt-3 space-y-2">
                                                    {message.options.map((option, index) => (
                                                        <button
                                                            key={index}
                                                            onClick={() => handleOptionClick(option)}
                                                            className="block w-full text-left px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-sm"
                                                        >
                                                            {option}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            <div className={`text-xs mt-2 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                                                }`}>
                                                {formatTime(message.timestamp)}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {/* Typing Indicator */}
                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex justify-start"
                                >
                                    <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-gray-200 bg-white">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Tapez votre message..."
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                                <button
                                    onClick={handleSendMessage}
                                    disabled={!inputText.trim()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                </button>
                            </div>

                            <div className="flex justify-center mt-2">
                                <span className="text-xs text-gray-500">
                                    💡 Posez vos questions ou choisissez une option
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ChatSupport;
