import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { login, logout } from '../../store/slices/authSlice';
import { mockApiService } from '../../services/mock-api';
import { RootState } from '../../store/store';

// Composant spinner pour l'état de chargement
const LoadingSpinner = () => (
  <div className="flex justify-center items-center min-h-screen">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600"></div>
  </div>
);

const PrivateRoute: React.FC = () => {
  const [isChecking, setIsChecking] = useState(true);
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        // Vérifier l'authentification avec mock API
        const response = await mockApiService.checkAuth();
        
        if (response && response.authenticated) {
          // Mettre à jour le state Redux si l'utilisateur est authentifié
          dispatch(login({
            user: response.user
          }));
        } else {
          // Déconnecter si non authentifié
          dispatch(logout());
        }
      } catch (error) {
        // En cas d'erreur, déconnecter l'utilisateur
        dispatch(logout());
      } finally {
        // Fin de la vérification
        setIsChecking(false);
      }
    };

    verifyAuth();
  }, [dispatch]);

  // Afficher un spinner pendant la vérification
  if (isChecking) {
    return <LoadingSpinner />;
  }

  // Rediriger vers login si non authentifié, sinon afficher le contenu protégé
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;