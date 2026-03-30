import { useState } from 'react';
import './PetFilters.css';
import { RAZAS, COLORES, DEPARTAMENTOS, PERU_UBICACIONES } from '../../data/constants';

export default function PetFilters({ onFilter, showStatus = true }) {
  const [f, setF] = useState({ 
    status: '', 
    animal_type: '', 
    color: '', 
    breed: '', 
    name: '',
    departamento: '', 
    location_name: '',
    source: '' 
  });

  const set = (key, val) => {
    setF(prev => {
      const newState = { ...prev, [key]: val };
      if (key === 'animal_type') newState.breed = '';
      if (key === 'departamento') newState.location_name = ''; 
      return newState;
    });
  };

  const apply = () => {
    let finalFilters = { ...f };

    if (f.status === 'only_shelters') {
      finalFilters.status = '';
      finalFilters.has_shelter = 'true';
    } else {
      delete finalFilters.has_shelter;
    }

    const clean = Object.fromEntries(
      Object.entries(finalFilters).filter(([k, v]) => v !== '' && v !== null)
    );

    console.log("Enviando filtros al backend:", clean); 
    onFilter(clean);
  };

  const reset = () => {
    const empty = { 
      status: '', 
      animal_type: '', 
      color: '', 
      breed: '', 
      name: '', 
      departamento: '', 
      location_name: '', 
      source: '' 
    };
    setF(empty);
    onFilter({});
  };

  return (
    <div className="pet-filters">
      <div className="filters-row">
        <input
          className="form-input filter-input-main"
          placeholder="🔍 Buscar por nombre…"
          value={f.name}
          onChange={e => set('name', e.target.value)}
          onKeyDown={e => e.key === 'Enter' && apply()}
        />

        {showStatus && (
          <select className="form-select filter-select" value={f.status} onChange={e => set('status', e.target.value)}>
            <option value="">Cualquier origen</option>
            <option value="lost">Perdidas</option>
            <option value="sighted">Avistamientos (En la calle)</option>
            <option value="adoption">Adopción (Global)</option>
            <option value="only_shelters">Ver solo Refugios Oficiales</option>
            <option value="found">¡Ya en casa!</option>
          </select>
        )}

        <select className="form-select filter-select" value={f.animal_type} onChange={e => set('animal_type', e.target.value)}>
          <option value="">Todas las especies</option>
          {Object.keys(RAZAS).map(especie => (
            <option key={especie} value={especie}>{especie}</option>
          ))}
        </select>

        <select className="form-select filter-select" value={f.departamento} onChange={e => set('departamento', e.target.value)}>
          <option value="">Departamento</option>
          {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        <select 
          className="form-select filter-select" 
          value={f.location_name} 
          onChange={e => set('location_name', e.target.value)}
          disabled={!f.departamento}
        >
          <option value="">Ciudad/Provincia</option>
          {f.departamento && PERU_UBICACIONES[f.departamento]?.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>

        <div className="filter-btns">
          <button className="btn btn-primary" onClick={apply}>Aplicar Filtros</button>
          <button className="btn btn-ghost" onClick={reset}>Limpiar</button>
        </div>
      </div>
    </div>
  );
}