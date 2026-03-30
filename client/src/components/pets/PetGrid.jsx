import PetCard from './PetCard';
import './PetGrid.css';

export default function PetGrid({ pets, loading, error }) {
  if (loading) return (
    <div className="spinner-wrap"><div className="spinner" /></div>
  );
  if (error) return (
    <div className="empty-state">
      <div className="icon">⚠️</div>
      <h3>Algo salió mal</h3>
      <p>{error}</p>
    </div>
  );
  if (!pets || pets.length === 0) return (
    <div className="empty-state">
      <div className="icon">🐾</div>
      <h3>Sin resultados</h3>
      <p>No se encontraron mascotas con esos filtros.</p>
    </div>
  );
  return (
    <div className="pet-grid">
      {pets.map((pet, i) => (
        <div key={pet.id} className="fade-in-up" style={{ animationDelay: `${i * 40}ms` }}>
          <PetCard pet={pet} />
        </div>
      ))}
    </div>
  );
}
