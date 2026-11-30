import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [role, setRole] = useState(localStorage.getItem('role') || null);
  const [loading, setLoading] = useState(true);

  // Fetch current user details on startup or token change
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
          setUser(data.role === 'admin' ? data.admin : data.user);
        } else {
          // Token invalid or expired
          logout();
        }
      } catch (err) {
        console.error('Error fetching current user:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const loginStudent = (jwtToken, studentData) => {
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('role', 'student');
    setToken(jwtToken);
    setRole('student');
    setUser(studentData);
  };

  const loginAdmin = (jwtToken, adminData) => {
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('role', 'admin');
    setToken(jwtToken);
    setRole('admin');
    setUser(adminData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    if (!token || role !== 'student') return;
    try {
      const res = await fetch('/api/student/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (err) {
      console.error('Failed to refresh profile:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        isAuthenticated: !!token && !!user,
        isStudent: role === 'student',
        isAdmin: role === 'admin',
        loginStudent,
        loginAdmin,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
