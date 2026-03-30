import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, isAuth, loading } = useAuth();

  if (loading) return <div>Cargando...</div>;

  // Si no está logueado o no es admin, fuera.
  if (!isAuth || user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}