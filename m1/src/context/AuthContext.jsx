import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (email, password) => {
    // Mock authentication
    if (email === 'admin@transitops.com' && password === 'admin123') {
      const userData = {
        id: 'U001',
        name: 'Admin User',
        email: 'admin@transitops.com',
        role: 'Super Admin',
        avatar: null,
      };
      setUser(userData);
      return { success: true };
    }
    if (email === 'manager@transitops.com' && password === 'manager123') {
      const userData = {
        id: 'U002',
        name: 'Fleet Manager',
        email: 'manager@transitops.com',
        role: 'Fleet Manager',
        avatar: null,
      };
      setUser(userData);
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password' };
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
