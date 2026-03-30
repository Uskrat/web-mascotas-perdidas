import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api'; // Asegúrate de importar tu instancia de API
import { usePets } from '../hooks/usePets';
import { useAuth } from '../context/AuthContext';
import PetGrid from '../components/pets/PetGrid';
import ReportLostModal from '../components/modals/ReportLostModal';
import LoginModal from '../components/modals/LoginModal';
import './HomePage.css';

export default function HomePage() {
  const [params] = useState({ limit: 8 }); 
  const { pets: recentPets, loading, error, refetch } = usePets(params);
  
  // ── NUEVO ESTADO PARA REFUGIOS ──
  const [shelters, setShelters] = useState([]);
  const [loadingShelters, setLoadingShelters] = useState(true);

  const { isAuth } = useAuth();
  const [showReport, setShowReport] = useState(false);
  const [showLogin,  setShowLogin]  = useState(false);

  // ── CARGA DE REFUGIOS ──
  useEffect(() => {
    api.get('/shelters')
      .then(res => setShelters(res.data))
      .catch(err => console.error("Error cargando refugios:", err))
      .finally(() => setLoadingShelters(false));
  }, []);

  const handleAutoRefresh = useCallback(() => {
    if (!loading) refetch(params);
  }, [refetch, params, loading]);

  useEffect(() => {
    const onFocus = () => { if (document.visibilityState === 'visible') handleAutoRefresh(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [handleAutoRefresh]);

  const handleReport = () => {
    if (!isAuth) { setShowLogin(true); return; }
    setShowReport(true);
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="hero-eyebrow">🐾 Plataforma de mascotas</p>
            <h1 className="display-title hero-title">
              Ayuda a reunir<br />
              <em>familias</em> con<br />
              sus mascotas
            </h1>
            <p className="hero-subtitle">
              Reporta mascotas perdidas, encuentra animales extraviados y conecta con dueños o refugios en tu zona.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={handleReport}>
                + Reportar pérdida
              </button>
              <Link to="/perdidas" className="btn btn-ghost btn-lg">
                Buscar mascota
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card hero-card-1">
              <span className="hero-emoji">🐶</span>
              <div>
                <p className="hero-card-name">Rocky</p>
                <p className="hero-card-sub">Labrador · Miraflores</p>
              </div>
              <span className="badge badge-lost">Perdido</span>
            </div>
            <div className="hero-card hero-card-2">
              <span className="hero-emoji">🐱</span>
              <div>
                <p className="hero-card-name">Luna</p>
                <p className="hero-card-sub">Siamés · San Isidro</p>
              </div>
              <span className="badge badge-found">Encontrado</span>
            </div>
          </div>
        </div>
      </section>

      <section className="shelters-brands-section">
  <div className="container">
    <p className="brands-title">NUESTROS REFUGIOS ASOCIADOS</p>
    
    <div className="shelters-brands-grid">
      {loadingShelters ? (
        <div className="loading-dots">...</div>
      ) : (
        shelters.slice(0, 5).map(s => (
  <div key={s.id} className="shelter-brand-card">
    {/* El logo se queda solo en su cajita con overflow */}
    <div className="brand-logo-wrap">
      <img 
        src={s.image_url ? `http://localhost:4000${s.image_url}` : 'https://placehold.co/100'} 
        alt={s.name} 
      />
    </div>

    {/* EL TOOLTIP AHORA ESTÁ AQUÍ AFUERA (Hijo de shelter-brand-card) */}
    <div className="shelter-tooltip">
  <h5>{s.name}</h5>
  <p>{s.description || "Refugio colaborador oficial."}</p>
  
  <div className="tooltip-locations-list" style={{ marginTop: '10px', borderTop: '1px solid #eee', paddingTop: '8px' }}>
    <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--clr-orange)' }}>NUESTRAS SEDES:</span>
    {s.locations && s.locations.length > 0 ? (
      s.locations.map(loc => (
        <div key={loc.id} style={{ fontSize: '11px', marginBottom: '4px' }}>
          📍 <strong>{loc.departamento}</strong>: {loc.location_name}
        </div>
      ))
    ) : (
      <div style={{ fontSize: '11px' }}>📍 Sede central por confirmar</div>
    )}
  </div>
</div>

    <span className="brand-name-tag">{s.name}</span>
  </div>
        ))
      )}
    </div>
  </div>
</section>

      <section className="how-section">
        <div className="container">
          <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 40 }}>¿Cómo funciona?</h2>
          <div className="steps-grid">
            {[
              { icon: '📝', title: 'Regístrate', desc: 'Crea tu cuenta gratis en segundos.' },
              { icon: '📸', title: 'Publica el reporte', desc: 'Foto, descripción y ubicación de la mascota.' },
              { icon: '🔍', title: 'La comunidad ayuda', desc: 'Usuarios y refugios ven el boletín y te contactan.' },
              { icon: '🎉', title: '¡Reunión feliz!', desc: 'Marca como encontrada y cierra el reporte.' },
            ].map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-icon">{s.icon}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '64px 0', background: '#fff' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
            <h2 className="section-title">Actividad reciente</h2>
            <Link to="/perdidas" className="btn btn-ghost btn-sm">Ver todas →</Link>
          </div>
          <PetGrid pets={recentPets} loading={loading} error={error} />
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-inner">
          <h2 className="display-title" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: '#fff' }}>
            ¿Perdiste a tu mascota?
          </h2>
          <p style={{ color: 'rgba(255,255,255,.85)', fontSize: 17 }}>
            Publica el reporte ahora y llega a cientos de personas y refugios en tu zona.
          </p>
          <button className="btn btn-lg" style={{ background: '#fff', color: 'var(--clr-orange)', fontWeight: 'bold' }} onClick={handleReport}>
            Reportar ahora →
          </button>
        </div>
      </section>

      {showReport && (
        <ReportLostModal onClose={() => setShowReport(false)} onCreated={() => { setShowReport(false); refetch(params); }} />
      )}

      {showLogin && (
        <LoginModal onClose={() => setShowLogin(false)} onSuccess={() => setShowLogin(false)} onRegister={() => setShowLogin(false)} />
      )}
    </>
  );
}