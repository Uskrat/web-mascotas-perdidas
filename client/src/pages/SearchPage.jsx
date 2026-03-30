import { useState } from 'react';
import { usePets } from '../hooks/usePets';
import PetGrid from '../components/pets/PetGrid';
import PetFilters from '../components/pets/PetFilters';

export default function SearchPage() {
  const [searched, setSearched] = useState(false);
  const { pets, loading, error, refetch } = usePets({});

  const handleFilter = (filters) => {
    setSearched(true);
    refetch(filters);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>🔍 Buscar mascota</h1>
          <p>Usa los filtros para buscar por raza, color, tipo o nombre. Útil si encontraste un animal.</p>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <PetFilters onFilter={handleFilter} showStatus={true} />
        {searched ? (
          <>
            <p style={{ fontSize: 13, color: 'var(--clr-muted)', marginBottom: 20 }}>
              {loading ? 'Buscando…' : `${pets.length} resultado${pets.length !== 1 ? 's' : ''} encontrado${pets.length !== 1 ? 's' : ''}`}
            </p>
            <PetGrid pets={pets} loading={loading} error={error} />
          </>
        ) : (
          <div className="empty-state">
            <div className="icon">🔎</div>
            <h3>Ingresa un filtro para buscar</h3>
            <p>Puedes buscar por nombre, raza, color o tipo de animal.</p>
          </div>
        )}
      </div>
    </>
  );
}
