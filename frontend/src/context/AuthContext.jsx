import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    isInitialized: false, // New flag
    user: null,
  });

  useEffect(() => {
    let isAuthenticated = false;
    let user = null;

    if (authState.token) {
      try {
        const decoded = jwtDecode(authState.token);
        if (decoded.exp * 1000 > Date.now()) {
          isAuthenticated = true;
          user = decoded.user;
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    // Mark as initialized after the check
    setAuthState(prevState => ({
      ...prevState,
      isAuthenticated,
      user,
      isInitialized: true,
    }));
  }, [authState.token]);

  const login = (token) => {
    localStorage.setItem('token', token);
    const decoded = jwtDecode(token);
    setAuthState({
      token: token,
      isAuthenticated: true,
      isInitialized: true,
      user: decoded.user,
    });
    return decoded.user.role; // Return the user's role
  };

  const logout = () => {
    localStorage.removeItem('token');
    setAuthState({
      token: null,
      isAuthenticated: false,
      isInitialized: true,
      user: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        authState,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
