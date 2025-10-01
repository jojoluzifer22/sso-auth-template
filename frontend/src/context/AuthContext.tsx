import React, { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import { checkLoginStatus } from '../api/auth';


interface AuthContextType {
    user:any;
    isAuthenticated : boolean;
    loading: boolean;
    login : (userData:any) => void;
    logout : () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{children: ReactNode}> = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyLogin = async () => {
            try {
                const data = await checkLoginStatus();
                if (data.loggedIn) {
                    setUser(data.user);
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.error('Failed to verify login on startup:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        verifyLogin();
    }, []);

    const login = (userData:any) => {
        setUser(userData);
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
      const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};