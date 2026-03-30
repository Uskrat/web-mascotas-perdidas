import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="logo-text" style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', color: 'var(--clr-brown-dk)' }}>
            🐾 PetFinder
          </span>
          <p>Ayudando a reunir familias con sus mascotas.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Inicio</Link>
          <Link to="/perdidas">Mascotas perdidas</Link>
          <Link to="/buscar">Buscar</Link>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} PetFinder. Hecho con ❤️ para las mascotas.</p>
      </div>
    </footer>
  );
}
