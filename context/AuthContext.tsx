import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, deleteUser, onAuthStateChanged, signInAnonymously, signOut } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../firebaseConfig';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signInAnonymously: () => Promise<void>;
    logout: () => Promise<void>;
    deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signInAnonymously: async () => { },
    logout: async () => { },
    deleteAccount: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
            if (!user) {
                signInAnonymously(auth).catch((error) => {
                    console.error("Auto sign-in failed", error);
                });
            }
        });

        return unsubscribe;
    }, []);

    const signIn = async () => {
        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("Error signing in anonymously:", error);
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out:", error);
            throw error;
        }
    };

    const deleteAccount = async () => {
        try {
            // 1. Yerel veritabanını ve AsyncStorage'ı temizle
            try {
                const { dbService } = require('../services/database.service');
                await dbService.clearAll();
                await AsyncStorage.clear();
                console.log("Local data cleared successfully");
            } catch (e) {
                console.error("Error clearing local data:", e);
            }

            // 2. Firebase hesabını sil
            if (auth.currentUser) {
                await deleteUser(auth.currentUser);
                console.log("Firebase account deleted successfully");
            }
        } catch (error) {
            console.error("Error deleting account:", error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signInAnonymously: signIn, logout, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    );
}
