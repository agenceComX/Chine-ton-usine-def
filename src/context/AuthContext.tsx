import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { firebaseAuthService } from '../lib/auth/services/firebaseAuthService';
import { initializationService } from '../lib/services/initializationService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string, role?: UserRole) => Promise<{ user: User | null; error?: string }>;
  signInWithGoogle: () => Promise<{ user: User | null; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        console.log('🔄 Initialisation du contexte d\'authentification...');

        // Vérifier d'abord s'il y a un utilisateur de test en localStorage
        const testUserData = localStorage.getItem('testUser');
        if (testUserData) {
          try {
            const testUser = JSON.parse(testUserData);
            console.log('👤 Utilisateur de test trouvé:', testUser);
            if (mounted) {
              setUser(testUser);
              setLoading(false);
              return; // Sortir tôt si utilisateur de test
            }
          } catch (error) {
            console.error('❌ Erreur lors du parsing de l\'utilisateur de test:', error);
            localStorage.removeItem('testUser');
          }
        }

        // Initialisation simplifiée pour éviter les blocages
        console.log('⚠️ Service d\'initialisation automatique désactivé pour éviter les erreurs Auth');

        console.log('🔄 Vérification de l\'état du service Firebase...');

        // Simplification : on évite l'appel à checkHealth qui pourrait bloquer
        // const health = await firebaseAuthService.checkHealth();
        // console.log('✅ État du service Firebase:', health);

        // Indiquer que le chargement initial est terminé
        if (mounted) {
          console.log('✅ Chargement terminé, setLoading(false)');
          setLoading(false);
        }
      } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation:', error);
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
      }
    };

    // S'abonner aux changements d'état d'authentification Firebase
    const unsubscribe = firebaseAuthService.onAuthStateChanged(async (firebaseUser) => {
      if (mounted) {
        console.log('Changement d\'état Firebase détecté:', firebaseUser?.email || 'Déconnecté');
        if (firebaseUser) {
          // Récupérer les données utilisateur de Firestore
          try {
            const userData = await firebaseAuthService.getUserData(firebaseUser.uid);
            if (mounted) {
              setUser(userData);
            }
          } catch (error) {
            console.error("Erreur lors de la récupération des données utilisateur Firestore:", error);
            // Ne pas effacer l'utilisateur de test en cas d'erreur Firebase
            if (mounted && !user) {
              setUser(null);
            }
          }
        } else {
          // Déconnexion complète si pas d'utilisateur Firebase
          if (mounted) {
            console.log('AuthContext: Utilisateur Firebase non trouvé, mise à jour de l\'état local à null.');
            setUser(null);
          }
          console.log('Utilisateur déconnecté');
        }
      }
    });

    initAuth(); // Exécute l'initialisation sans attendre le premier onAuthStateChanged pour le loading state

    return () => {
      mounted = false;
      unsubscribe(); // Nettoyage de l'écouteur
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      console.log('AuthContext: Tentative de connexion...');
      const { user, error } = await firebaseAuthService.signIn(email, password);
      if (error) throw new Error(error);
      if (!user) throw new Error('Échec de la connexion');

      // L'écouteur onAuthStateChanged s'occupera de mettre à jour l'état 'user'
      console.log('AuthContext: Connexion réussie via le service, en attente de onAuthStateChanged.');
      return user;
    } catch (error) {
      console.error('Erreur de connexion dans le contexte:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string, role: UserRole = 'customer') => {
    try {
      console.log('Tentative d\'inscription depuis le contexte...');
      const result = await firebaseAuthService.signUp(email, password, name, role);

      console.log('Inscription depuis le contexte:', result.user ? 'réussie' : 'échouée');

      if (result.error) {
        return { user: null, error: result.error };
      } else if (result.user) {
        return { user: result.user, error: undefined };
      } else {
        return { user: null, error: 'Une erreur inattendue est survenue lors de l\'inscription.' };
      }
    } catch (error) {
      console.error('Erreur d\'inscription dans le contexte:', error);
      return { user: null, error: error instanceof Error ? error.message : 'Une erreur est survenue lors de l\'inscription' };
    }
  };

  const signInWithGoogle = async () => {
    try {
      console.log('Tentative de connexion Google depuis le contexte...');
      const result = await firebaseAuthService.signInWithGoogle();

      console.log('Connexion Google depuis le contexte:', result.user ? 'réussie' : 'échouée');

      if (result.error) {
        return { user: null, error: result.error };
      } else if (result.user) {
        // L'écouteur onAuthStateChanged s'occupera de mettre à jour l'état 'user'
        return { user: result.user, error: undefined };
      } else {
        return { user: null, error: 'Une erreur inattendue est survenue lors de la connexion Google.' };
      }
    } catch (error) {
      console.error('Erreur de connexion Google dans le contexte:', error);
      return { user: null, error: error instanceof Error ? error.message : 'Une erreur est survenue lors de la connexion Google' };
    }
  };

  const logout = async () => {
    try {
      console.log('AuthContext: Tentative de déconnexion...');
      await firebaseAuthService.signOut();
      // Forcer la mise à jour de l'état local immédiatement après la déconnexion
      setUser(null);
      console.log('AuthContext: Déconnexion réussie et état local mis à null.');
    } catch (error) {
      console.error('Erreur lors de la déconnexion dans le contexte:', error);
      // En cas d'erreur, on s'assure quand même de vider l'état local
      setUser(null);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    if (!user) return;

    try {
      console.log('Mise à jour de l\'utilisateur:', userData);
      const { error } = await firebaseAuthService.updateUser(user.id, userData);

      if (error) throw error;

      // Mettre à jour l'état local
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);

      console.log('Utilisateur mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
      throw error;
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;

    // Admin a toutes les permissions
    if (user.role === 'admin') return true;

    // Logique des permissions par rôle
    const rolePermissions: Record<UserRole, string[]> = {
      admin: ['*'],
      supplier: ['manage_products', 'view_products', 'manage_orders', 'view_orders'],
      customer: ['view_products', 'view_orders'],
      sourcer: ['view_products', 'manage_sourcing'],
      influencer: ['view_products', 'create_content', 'manage_influence']
    };

    return rolePermissions[user.role]?.includes(permission) || false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      signInWithGoogle,
      logout,
      updateUser,
      hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};