import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../store/store';  // Changed from @/store/store

const ProtectedRoute: React.FC = () => {
    const { isAuthenticated } = useAppSelector((state) => state.auth);

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;