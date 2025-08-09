import React from 'react';
import { useAuth } from '../context/AuthContext';

const AuthDebugInfo: React.FC = () => {
    const { user, loading } = useAuth();

    // Seulement en mode développement
    if (process.env.NODE_ENV !== 'development') {
        return null;
    }

    // Fonction pour créer un utilisateur de test
    const createTestUser = () => {
        const testUser = {
            id: 'test-user-123',
            uid: 'test-user-123',
            email: 'test@example.com',
            name: 'Utilisateur Test',
            role: 'client' as const,
            permissions: ['read', 'write']
        };

        // Simuler la connexion en stockant dans localStorage
        localStorage.setItem('testUser', JSON.stringify(testUser));
        window.location.reload();
    };

    const removeTestUser = () => {
        localStorage.removeItem('testUser');
        window.location.reload();
    };

    return (
        <div className="fixed bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-xs max-w-xs z-50">
            <div className="font-bold mb-1">🔍 Auth Debug</div>
            <div>Loading: {loading ? 'Oui' : 'Non'}</div>
            <div>User: {user ? 'Connecté' : 'Non connecté'}</div>
            {user && (
                <>
                    <div>UID: {user.uid || 'N/A'}</div>
                    <div>ID: {user.id || 'N/A'}</div>
                    <div>Email: {user.email}</div>
                    <div>Role: {user.role}</div>
                </>
            )}

            <div className="mt-2 space-y-1">
                {!user ? (
                    <button
                        onClick={createTestUser}
                        className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs w-full"
                    >
                        🧪 Connexion Test
                    </button>
                ) : (
                    <button
                        onClick={removeTestUser}
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs w-full"
                    >
                        🚪 Déconnexion
                    </button>
                )}
            </div>
        </div>
    );
};

export default AuthDebugInfo;
