import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoginModal from '../modals/LoginModal';
import ReportLostModal from '../modals/ReportLostModal';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAuth } = useAuth();
  const navigate = useNavigate();

  const [showLogin,    setShowLogin]    = useState(false);
  const [showReport,   setShowReport]   = useState(false);
  const [menuOpen,     setMenuOpen]     = useState(false);

  const handleReportClick = () => {
    if (!isAuth) { setShowLogin(true); return; }
    setShowReport(true);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🐾</span>
            <span className="logo-text">PetFinder</span>
          </Link>

          {/* Desktop nav */}
          <nav className="navbar-links">
            {isAuth && user?.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active admin-gold' : 'nav-link admin-gold'}>
                Panel Admin ⚙️
              </NavLink>
            )}
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>Inicio</NavLink>
            <NavLink to="/perdidas" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Mascotas perdidas</NavLink>
          </nav>

          {/* Desktop actions */}
          <div className="navbar-actions">
            <button className="btn btn-primary btn-sm" onClick={handleReportClick}>
              + Reportar pérdida
            </button>
            
            {isAuth ? (
              <div className="user-menu">
                {/* Enlace al perfil al hacer clic en el nombre o texto de perfil */}
                <NavLink to="/perfil" className={({ isActive }) => isActive ? 'user-profile-link active' : 'user-profile-link'}>
                  👤 Hola, {user.name.split(' ')[0]}
                </NavLink>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Salir</button>
              </div>
            ) : (
              <button className="btn btn-ghost btn-sm" onClick={() => setShowLogin(true)}>
                Iniciar sesión
              </button>
            )}
          </div>

          {/* Hamburger */}
          <button
            className={`hamburger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            <span /><span /><span />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="mobile-menu">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className="mobile-link">Inicio</NavLink>
            <NavLink to="/perdidas" onClick={() => setMenuOpen(false)} className="mobile-link">Mascotas perdidas</NavLink>
            
            {/* OPCIÓN DE PERFIL EN MÓVIL */}
            {isAuth && (
              <NavLink to="/perfil" onClick={() => setMenuOpen(false)} className="mobile-link">
                👤 Mi Historial y Perfil
              </NavLink>
            )}

            {isAuth && user?.role === 'admin' && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className="mobile-link" style={{color: '#d4a017', fontWeight: 'bold'}}>
                Panel de Administración ⚙️
              </NavLink>
            )}

            <hr className="divider" />
            
            <button className="btn btn-primary" style={{ width: '100%', marginBottom: '10px' }} onClick={handleReportClick}>
              + Reportar pérdida
            </button>

            {isAuth ? (
              <button className="btn btn-ghost" style={{ width: '100%' }} onClick={handleLogout}>
                Cerrar sesión ({user.name.split(' ')[0]})
              </button>
            ) : (
              <button className="btn btn-ghost" style={{ width: '100%' }} onClick={() => { setShowLogin(true); setMenuOpen(false); }}>
                Iniciar sesión
              </button>
            )}
          </div>
        )}
      </header>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => { setShowLogin(false); }}
          onRegister={() => { setShowLogin(false); navigate('/registro'); }}
        />
      )}
      {showReport && (
        <ReportLostModal onClose={() => setShowReport(false)} />
      )}
    </>
  );
}