import { useState } from 'react';
import { usePets } from '../hooks/usePets';
import PetGrid from '../components/pets/PetGrid';
import PetFilters from '../components/pets/PetFilters';

export default function LostPetsPage() {
  const [params, setParams] = useState({}); 
  
  const { pets, loading, error } = usePets(params);

  const handleFilter = (filters) => {
    const cleanParams = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v !== "")
    );
    
    if (JSON.stringify(cleanParams) !== JSON.stringify(params)) {
      setParams(cleanParams);
    }
  };

  return (
    <div className="lost-pets-page">
      <section className="search-hero">
        <div className="container">
          <h1 className="hero-title">Mascotas <em>Reportadas</em></h1>
          <PetFilters onFilter={handleFilter} />
        </div>
      </section>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div className="results-header">
          <span className="stat-label">
            {loading ? 'Sincronizando...' : `${pets.length} resultados encontrados`}
          </span>
        </div>
        <PetGrid pets={pets} loading={loading} error={error} />
      </div>
    </div>
  );
}