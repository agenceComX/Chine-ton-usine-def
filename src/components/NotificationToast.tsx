import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotificationToastProps {
    message: string;
    isVisible: boolean;
    onClose: () => void;
    type?: 'info' | 'success' | 'warning' | 'error';
}

const NotificationToast: React.FC<NotificationToastProps> = ({
    message,
    isVisible,
    onClose,
    type = 'info'
}) => {
    const icons = {
        info: '💬',
        success: '✅',
        warning: '⚠️',
        error: '❌'
    };

    const colors = {
        info: 'from-blue-500 to-blue-600',
        success: 'from-green-500 to-green-600',
        warning: 'from-yellow-500 to-yellow-600',
        error: 'from-red-500 to-red-600'
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: -100, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -100, scale: 0.9 }}
                    className="fixed top-4 right-4 z-50 max-w-sm"
                >
                    <div className={`bg-gradient-to-r ${colors[type]} text-white px-6 py-4 rounded-xl shadow-2xl border border-white/20`}>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">{icons[type]}</span>
                            <div className="flex-1">
                                <p className="text-sm font-medium">{message}</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Barre de progression */}
                        <motion.div
                            initial={{ width: '100%' }}
                            animate={{ width: '0%' }}
                            transition={{ duration: 5, ease: 'linear' }}
                            className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-b-xl"
                            onAnimationComplete={onClose}
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default NotificationToast;
