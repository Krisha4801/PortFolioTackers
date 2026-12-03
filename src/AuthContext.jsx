import { useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('portfolioToken')));
  useEffect(() => {
    if (!localStorage.getItem('portfolioToken')) return;
    api.me().then(({ data }) => setUser(data.user)).catch(() => localStorage.removeItem('portfolioToken')).finally(() => setLoading(false));
  }, []);
  const value = useMemo(() => ({
    user, loading,
    async signIn(credentials) { const { data } = await api.login(credentials); localStorage.setItem('portfolioToken', data.token); setUser(data.user); },
    async signUp(details) { const { data } = await api.register(details); localStorage.setItem('portfolioToken', data.token); setUser(data.user); },
    signOut() { localStorage.removeItem('portfolioToken'); setUser(null); }
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
