import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));

  // Restore the login after a page refresh
  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api.get('/users/profile')
      .then((res) => setUser(res.data))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.assign('/');
  };

  if (!ready) return <p className="loading">Loading...</p>;
  return <AuthContext.Provider value={{ user, setUser, login, logout }}>{children}</AuthContext.Provider>;
}
