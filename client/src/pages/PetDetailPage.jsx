import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { petsService } from '../services/petsService';
import { useAuth } from '../hooks/useAuth';
import './PetDetailPage.css';

// 1. Configuración de etiquetas consistente con PetCard
const STATUS_LABEL = { 
  lost: 'Perdido', 
  found: '¡En Casa!', 
  adoption: 'En adopción', 
  sighted: 'Avistado' 
};

const STATUS_CLASS = { 
  lost: 'badge-lost', 
  found: 'badge-found', 
  adoption: 'badge-adoption', 
  sighted: 'badge-sighted' 
};

// Flujo lógico de estados (Corregido según tu nueva estructura)
const NEXT_STATUSES = {
  lost:     ['found', 'adoption'],
  sighted:  ['lost', 'found'],
  adoption: ['found', 'lost'],
  found:    ['lost'],
};

export default function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    petsService.getById(id)
      .then(res => setPet(res.data))
      .catch(() => setError('No se encontró la mascota.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('¿Eliminar esta publicación?')) return;
    setDeleting(true);
    try {
      await petsService.remove(id);
      navigate('/perdidas');
    } catch {
      alert('Error al eliminar.');
      setDeleting(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
  if (!window.confirm(`¿Cambiar estado a "${STATUS_LABEL[newStatus]}"?`)) return;
  setUpdating(true);
  try {
    const formData = new FormData();
    
    // 1. Enviamos el NUEVO estado
    formData.append('status', newStatus);

    // 2. RECONSTRUCCIÓN: Enviamos los datos actuales para que el SQL no los borre
    formData.append('animal_type', pet.animal_type || '');
    formData.append('name', pet.name || '');
    formData.append('breed', pet.breed || '');
    formData.append('color', pet.color || '');
    formData.append('description', pet.description || '');
    formData.append('special_notes', pet.special_notes || '');
    formData.append('departamento', pet.departamento || '');
    formData.append('location_name', pet.location_name || '');
    formData.append('contact_info', pet.contact_info || '');
    
    // Si tienes coordenadas, también van para no perder el mapa
    if (pet.lat) formData.append('lat', pet.lat);
    if (pet.lng) formData.append('lng', pet.lng);

    // 3. Enviamos la actualización al servidor
    await petsService.update(id, formData);

    // 4. Actualizamos el estado local para que la interfaz cambie al instante
    setPet(prev => ({ ...prev, status: newStatus }));
    
    alert(`✅ Mascota marcada como: ${STATUS_LABEL[newStatus]}`);
  } catch (err) {
    console.error("Error al actualizar estado:", err);
    alert('Error al cambiar el estado.');
  } finally {
    setUpdating(false);
  }
};

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  if (error || !pet) return (
    <div className="container" style={{ paddingTop: 80 }}>
      <div className="empty-state">
        <div className="icon">🐾</div>
        <h3>Mascota no encontrada</h3>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>Ir al inicio</Link>
      </div>
    </div>
  );

  const imgSrc = pet.image_url
    ? (pet.image_url.startsWith('http') ? pet.image_url : `http://localhost:4000${pet.image_url}`)
    : `https://placehold.co/600x400/EDE8DF/7C5C3E?text=${encodeURIComponent(pet.animal_type || 'Mascota')}`;

  const isOwner = user && (user.id === pet.user_id || user.role === 'admin' || (user.shelter_id && user.shelter_id === pet.shelter_id));

  const whatsappLink = `https://wa.me/${(pet.contact_info || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    '¡Hola! Vi a ' + (pet.name || 'esta mascota') + ' en PetFinder...\n'
  )}`;

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 80 }}>
      <Link to="/perdidas" className="back-link">← Volver al listado</Link>

      <div className="detail-grid fade-in-up">
        {/* Lógica de Imagen y Badges Dobles */}
        <div className="detail-img-wrap" style={{ position: 'relative' }}>
          <img src={imgSrc} alt={pet.name} className="detail-img" />
          
{/* CONTENEDOR DE ETIQUETAS DOBLES (Sincronizado con tu CSS) */}
<div style={{ 
  position: 'absolute', 
  top: 20, 
  left: 20, 
  display: 'flex', 
  flexDirection: 'column', 
  gap: 8,
  zIndex: 10 
}}>
  {/* CAMBIO CLAVE: Usamos 'badge-custom' en lugar de 'badge' */}
  <span className={`badge-custom ${STATUS_CLASS[pet.status] || 'badge-lost'}`} style={{ position: 'static' }}>
    {STATUS_LABEL[pet.status] || 'Perdido'}
</span>

  {pet.shelter_id && (
    <span className="badge-custom badge-shelter" style={{ position: 'static' }}>
      🏠 Refugio Oficial
    </span>
  )}
</div>
        </div>

        <div className="detail-info">
          <div className="detail-header">
            <h1 className="display-title detail-name">{pet.name || 'Sin nombre'}</h1>
            <span className="pet-type-pill">{pet.animal_type}</span>
          </div>

          {pet.shelter_name && (
            <div className="shelter-tag" style={{ color: '#4f46e5', fontWeight: 'bold', marginBottom: 15 }}>
              🏢 Publicado por: {pet.shelter_name}
            </div>
          )}

          <div className="detail-facts">
  {pet.breed && <div className="fact"><span className="fact-label">Raza</span><span>{pet.breed}</span></div>}
  {pet.color && <div className="fact"><span className="fact-label">Color</span><span>{pet.color}</span></div>}
  
  {/* CORRECCIÓN: Ubicación inteligente */}
  {(pet.shelter_location_name || pet.location_name) && (
    <div className="fact">
      <span className="fact-label">Ubicación</span>
      <span>📍 {pet.shelter_location_name || pet.location_name}</span>
    </div>
  )}
</div>

<div className="author-info" style={{ marginTop: -10, marginBottom: 20 }}>
  {pet.shelter_name ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <small style={{ color: '#64748b', fontSize: '13px' }}>
        ✍️ Gestionado por: <strong>{pet.owner_name || 'Staff'}</strong>
      </small>
    </div>
  ) : (
    <p style={{ color: '#64748b', fontSize: '14px' }}>
      👤 Reportado por: <strong>{pet.owner_name || 'Usuario anónimo'}</strong>
    </p>
  )}
</div>

          {pet.description && (
            <div className="detail-section">
              <h3 className="detail-section-title">Descripción</h3>
              <p className="detail-text">{pet.description}</p>
            </div>
          )}

          <div className="contact-box">
            <p className="contact-label">📞 Información de contacto</p>
            <p className="contact-value">{pet.contact_info}</p>
            <a href={whatsappLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ marginTop: 12 }}>
              💬 Escribir por WhatsApp
            </a>
          </div>

          {isOwner && (
  <div style={{ marginTop: 24, padding: '20px', background: '#f9f6f2', borderRadius: '12px' }}>
    <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: '#7C5C3E', textTransform: 'uppercase' }}>
      Panel de Gestión:
    </p>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {NEXT_STATUSES[pet.status]?.map(s => (
        <button 
          key={s} 
          className={`btn btn-sm ${s === 'found' ? 'btn-success' : 'btn-secondary'}`} 
          onClick={() => handleStatusChange(s)} 
          disabled={updating}
        >
          {updating ? '...' : (s === 'found' ? '✅ ¡Encontró a su dueño!' : `Marcar ${STATUS_LABEL[s]}`)}
        </button>
      ))}
      <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={deleting}>
        {deleting ? '...' : '🗑 Eliminar'}
      </button>
    </div>
  </div>
)}
        </div>
      </div>
    </div>
  );
}