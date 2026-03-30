import { Link } from 'react-router-dom';
import './PetCard.css';

const STATUS_LABEL = { 
  lost: 'Perdido', 
  sighted: 'Avistado', 
  adoption: 'En adopción',
  found: '¡En Casa!' 
};

const STATUS_CLASS = { 
  lost: 'badge-lost', 
  sighted: 'badge-sighted', 
  adoption: 'badge-adoption',
  found: 'badge-found'
};

const STATUS_DOT = { lost: '🔴', sighted: '🟡', adoption: '🔵', found: '🟢' };

export default function PetCard({ pet }) {
  const imgSrc = pet.image_url
    ? (pet.image_url.startsWith('http') ? pet.image_url : `http://localhost:4000${pet.image_url}`)
    : `https://placehold.co/400x300/EDE8DF/7C5C3E?text=${encodeURIComponent(pet.animal_type || 'Mascota')}`;

  const timeAgo = (dateStr) => {
    if (!dateStr) return 'Reciente';
    const diff = Date.now() - new Date(dateStr).getTime();
    const d = Math.floor(diff / 86400000);
    if (d === 0) return 'Hoy';
    if (d === 1) return 'Ayer';
    if (d < 7)   return `Hace ${d} días`;
    return new Date(dateStr).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  };

  // REGLA: Usamos el status real. Si no hay status, no mostramos etiqueta falsa.
  const currentStatus = pet.status;

  return (
    <Link to={`/mascotas/${pet.id}`} className="pet-card card">
      <div className="pet-card-img-wrap">
        <img src={imgSrc} alt={pet.name || pet.animal_type} className="pet-card-img" />
        
        <div className="pet-card-badges-container">
          {currentStatus && STATUS_LABEL[currentStatus] && (
  <span className={`badge-custom ${STATUS_CLASS[currentStatus]}`}>
    {STATUS_DOT[currentStatus]} {STATUS_LABEL[currentStatus]}
  </span>
)}

          {pet.shelter_id && (
            <span className="badge-custom badge-shelter">
              🏠 REFUGIO OFICIAL
            </span>
          )}
        </div>
      </div>

     <div className="pet-card-body">
  <div className="pet-card-header">
    <h3 className="pet-card-name">{pet.name || 'Sin nombre'}</h3>
    <span className="pet-card-type">{pet.animal_type}</span>
  </div>

  {pet.shelter_name ? (
    <p className="pet-card-shelter-info">🏢 {pet.shelter_name}</p>
  ) : (
    pet.breed && <p className="pet-card-breed">{pet.breed}{pet.color ? ` · ${pet.color}` : ''}</p>
  )}

  {/* CORRECCIÓN: Muestra la sucursal si existe, sino la ubicación manual */}
  {(pet.shelter_location_name || pet.location_name) && (
    <p className="pet-card-location">
      📍 {pet.shelter_location_name || pet.location_name}
    </p>
  )}
  
  <p className="pet-card-time">{timeAgo(pet.created_at)}</p>
</div>
    </Link>
  );
}