import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = () => {
  const { authState } = useContext(AuthContext);

  if (!authState.isInitialized) {
    // If auth state is not yet initialized, show a loading indicator
    // or a blank screen. This prevents a flash of the login page on reload.
    return <div>Loading...</div>;
  }

  if (!authState.isAuthenticated) {
    // If initialization is complete and user is not authenticated, redirect to login.
    // The `replace` prop is important to avoid breaking browser history.
    return <Navigate to="/login" replace />;
  }

  // If initialized and authenticated, render the child route's element.
  return <Outlet />;
};

export default ProtectedRoute;
