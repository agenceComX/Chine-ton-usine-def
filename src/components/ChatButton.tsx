import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface ChatButtonProps {
    onClick: () => void;
    hasUnreadMessages?: boolean;
}

const ChatButton: React.FC<ChatButtonProps> = ({ onClick, hasUnreadMessages = false }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <motion.button
            onClick={onClick}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 z-40 flex items-center justify-center group"
            style={{
                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
            }}
        >
            {/* Badge pour messages non lus */}
            {hasUnreadMessages && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-white"
                >
                    !
                </motion.div>
            )}

            {/* Icône animée */}
            <motion.div
                animate={{
                    rotate: isHovered ? 360 : 0,
                    scale: isHovered ? 1.2 : 1
                }}
                transition={{ duration: 0.3 }}
                className="relative"
            >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                </svg>
            </motion.div>

            {/* Effet de pulsation */}
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 0, 0.5]
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
            />

            {/* Tooltip */}
            <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{
                    opacity: isHovered ? 1 : 0,
                    x: isHovered ? 0 : 10
                }}
                className="absolute right-full mr-4 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap"
            >
                💬 Besoin d'aide ? Cliquez ici !
                {/* Flèche */}
                <div className="absolute top-1/2 -right-1 transform -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45" />
            </motion.div>

            {/* Particules flottantes */}
            {isHovered && (
                <>
                    {[...Array(6)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{
                                x: 0,
                                y: 0,
                                opacity: 1,
                                scale: 0
                            }}
                            animate={{
                                x: Math.cos(i * 60 * Math.PI / 180) * 40,
                                y: Math.sin(i * 60 * Math.PI / 180) * 40,
                                opacity: 0,
                                scale: 1
                            }}
                            transition={{
                                duration: 0.8,
                                ease: "easeOut"
                            }}
                            className="absolute w-2 h-2 bg-white rounded-full"
                        />
                    ))}
                </>
            )}
        </motion.button>
    );
};

export default ChatButton;
