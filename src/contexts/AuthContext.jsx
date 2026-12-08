
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import api from '../services/api';

const Ctx = createContext(null);

export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem('token'))
  );

  // Verifica se existe uma sessão ativa
  useEffect(() => {
    if (!localStorage.getItem('token')) return;

    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user || data);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Login
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', {
      email,
      password
    });

    if (!data.token) {
      throw new Error(
        'A API não retornou o token de autenticação.'
      );
    }

    localStorage.setItem('token', data.token);
    setUser(data.user);

    return data.user;
  };

  // Cadastro
  const register = async (payload) => {
    await api.post('/auth/register', payload);

    return login(payload.email, payload.password);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
