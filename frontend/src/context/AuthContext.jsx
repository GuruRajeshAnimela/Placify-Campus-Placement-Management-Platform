import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/clients';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('placify_token'));
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('placify_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [universities, setUniversities] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState(() => {
    try {
      const raw = localStorage.getItem('placify_portal_university');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token));

  const fetchUniversities = useCallback(async () => {
    try {
      const res = await authApi.get('/api/universities');
      const list = res.data || [];
      setUniversities(list);
      setSelectedUniversity((prev) => {
        if (prev && list.some((u) => u.id === prev.id)) return prev;
        const velTech = list.find((u) => u.code === 'VELTECH') || list[0] || null;
        if (velTech) {
          localStorage.setItem('placify_portal_university', JSON.stringify(velTech));
        }
        return velTech;
      });
    } catch {
      // Backend might still be booting
    }
  }, []);

  useEffect(() => {
    fetchUniversities();
  }, [fetchUniversities]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    authApi
      .get('/api/auth/me')
      .then((res) => {
        if (!mounted) return;
        setUser(res.data);
        localStorage.setItem('placify_user', JSON.stringify(res.data));
        if (res.data?.university) {
          setSelectedUniversity(res.data.university);
          localStorage.setItem('placify_portal_university', JSON.stringify(res.data.university));
        }
      })
      .catch(() => {
        if (!mounted) return;
        localStorage.removeItem('placify_token');
        localStorage.removeItem('placify_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [token]);

  const persistAuth = (authData) => {
    localStorage.setItem('placify_token', authData.token);
    localStorage.setItem('placify_user', JSON.stringify(authData.user));
    if (authData.user?.university) {
      localStorage.setItem('placify_portal_university', JSON.stringify(authData.user.university));
      setSelectedUniversity(authData.user.university);
    }
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (email, password, universityId) => {
    const res = await authApi.post('/api/auth/login', { email, password, universityId });
    persistAuth(res.data);
    return res.data.user;
  };

  const registerStudent = async (payload) => {
    const res = await authApi.post('/api/auth/register/student', payload);
    persistAuth(res.data);
    return res.data.user;
  };

  const registerRecruiter = async (payload) => {
    const res = await authApi.post('/api/auth/register/recruiter', payload);
    persistAuth(res.data);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('placify_token');
    localStorage.removeItem('placify_user');
    setToken(null);
    setUser(null);
  };

  const choosePortalUniversity = (uni) => {
    setSelectedUniversity(uni);
    if (uni) {
      localStorage.setItem('placify_portal_university', JSON.stringify(uni));
    }
  };

  const activeUniversity = user?.university || selectedUniversity;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        universities,
        activeUniversity,
        selectedUniversity,
        choosePortalUniversity,
        fetchUniversities,
        login,
        registerStudent,
        registerRecruiter,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
