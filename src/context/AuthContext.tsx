import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Profile, AuthContextType, SignupData } from '../types';
import { supabase } from '../config/supabase';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          await loadProfile(session.user.id);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          await loadProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const login = async (phoneOrEmail: string, password: string, rememberMe: boolean = false) => {
    setLoading(true);
    try {
      let email = phoneOrEmail;

      if (!phoneOrEmail.includes('@')) {
        const cleanPhone = phoneOrEmail.replace(/[^0-9]/g, '');
        email = `${cleanPhone}@cabsee.app`;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || '' });
        await loadProfile(data.user.id);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const signup = async (data: SignupData, rememberMe: boolean = false) => {
    setLoading(true);
    try {
      if (data.userType === 'driver' && !data.vehicleRegistration) {
        throw new Error('Le numéro d\'immatriculation est obligatoire pour les chauffeurs');
      }

      if (!data.phone) {
        throw new Error('Le numéro de téléphone est obligatoire');
      }

      const cleanPhone = data.phone.replace(/[^0-9]/g, '');
      const emailToUse = data.email || `${cleanPhone}@cabsee.app`;

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: emailToUse,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            phone: data.phone,
            user_type: data.userType,
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Erreur lors de la création du compte');

      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.phone,
        user_type: data.userType,
        vehicle_registration: data.vehicleRegistration || null,
      });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        throw new Error(`Erreur lors de la création du profil: ${profileError.message}`);
      }

      setUser({ id: authData.user.id, email: authData.user.email || '' });
      await loadProfile(authData.user.id);
    } catch (error: any) {
      console.error('Signup error:', error);
      throw new Error(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.message || 'Erreur de connexion avec Google');
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    login,
    signup,
    loginWithGoogle,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};