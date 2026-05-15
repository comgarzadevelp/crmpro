import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Obtener la sesión activa al cargar
        const initializeAuth = async () => {
            const { data: { session }, error } = await supabase.auth.getSession();
            
            if (error) {
                console.error('Error obteniendo sesión:', error);
            }

            if (session?.user) {
                await fetchUserProfile(session.user);
            } else {
                setLoading(false);
            }
        };

        initializeAuth();

        // 2. Suscribirse a cambios de autenticación (Login/Logout)
        const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log(`🛡️ Auth Event: ${event}`);
            if (session?.user) {
                await fetchUserProfile(session.user);
            } else {
                setUser(null);
                setRole(null);
                setLoading(false);
            }
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    // Extraer el rol desde la base de datos (RLS lo permite para el propio usuario)
    const fetchUserProfile = async (currentUser) => {
        try {
            const { data: perfil, error } = await supabase
                .from('perfiles_usuarios')
                .select('rol')
                .eq('id', currentUser.id)
                .single();

            if (error) throw error;

            setUser(currentUser);
            setRole(perfil.rol);
        } catch (error) {
            console.error('Error crítico al obtener perfil de seguridad:', error);
            setUser(null);
            setRole(null);
        } finally {
            setLoading(false);
        }
    };

    // Función segura de Login
    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    // Función segura de Logout
    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    };

    const value = {
        user,
        role,
        loading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
