import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import LostPetsPage from './pages/LostPetsPage';
import PetDetailPage from './pages/PetDetailPage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyProfilePage from './pages/MyProfilePage'; // 1. IMPORTAMOS LA NUEVA PÁGINA
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/"           element={<HomePage />} />
          <Route path="/perdidas"   element={<LostPetsPage />} />
          <Route path="/mascotas/:id" element={<PetDetailPage />} />
          <Route path="/buscar"     element={<SearchPage />} />
          <Route path="/login"      element={<LoginPage />} />
          <Route path="/registro"   element={<RegisterPage />} />
          
          {/* 2. NUEVA RUTA DE PERFIL (Protegida para que solo entren logueados) */}
          <Route 
            path="/perfil" 
            element={
              <ProtectedRoute>
                <MyProfilePage />
              </ProtectedRoute>
            } 
          />

          {/* Ruta de Administración */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            } 
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}