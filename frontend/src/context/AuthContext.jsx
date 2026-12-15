import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('findit_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('findit_token')));
  const [sessionMessage, setSessionMessage] = useState('');

  const logout = (reason = '') => {
    localStorage.removeItem('findit_token');
    localStorage.removeItem('findit_user');
    setUser(null);
    if (reason) setSessionMessage(reason);
  };

  useEffect(() => {
    const handleExpired = () => {
      logout('Your session expired. Please log in again.');
    };
    window.addEventListener('findit:session-expired', handleExpired);
    return () => window.removeEventListener('findit:session-expired', handleExpired);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('findit_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('findit_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        logout();
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('findit_token', token);
    localStorage.setItem('findit_user', JSON.stringify(userData));
    setUser(userData);
    setSessionMessage('');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionMessage,
        clearSessionMessage: () => setSessionMessage(''),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
