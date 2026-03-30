import { useEffect, useState } from 'react';
import api from '../services/api';
import './MyProfilePage.css';

const STATUS_LABELS = {
  lost: 'Perdido',
  found: '¡En Casa!',
  adoption: 'En adopción',
  sighted: 'Avistado'
};

export default function MyProfilePage() {
  const [myPets, setMyPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── ESTADOS DE FILTROS Y PAGINACIÓN ──
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const petsPerPage = 10;

  useEffect(() => {
    fetchMyPets();
  }, []);

  // Lógica de filtrado (Reinicia a la página 1 cuando el usuario busca algo)
  useEffect(() => {
    const result = myPets.filter(pet => {
      const matchesSearch = (pet.name?.toLowerCase().includes(searchTerm.toLowerCase())) || 
                            (pet.id.toString().includes(searchTerm));
      const matchesStatus = statusFilter === 'all' || pet.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    setFilteredPets(result);
    setCurrentPage(1); 
  }, [searchTerm, statusFilter, myPets]);

  const fetchMyPets = async () => {
    try {
      const res = await api.get('/pets/my-pets');
      setMyPets(res.data);
      setFilteredPets(res.data);
    } catch (err) {
      console.error("Error al cargar historial:", err);
    } finally {
      setLoading(false);
    }
  };

  // ── CÁLCULOS DE PAGINACIÓN ──
  const indexOfLastPet = currentPage * petsPerPage;
  const indexOfFirstPet = indexOfLastPet - petsPerPage;
  const currentPets = filteredPets.slice(indexOfFirstPet, indexOfLastPet);
  const totalPages = Math.ceil(filteredPets.length / petsPerPage);

  const handleDelete = async (id, name) => {
    // EL "POR SI ACASO": Doble confirmación nativa
    const confirmFirst = window.confirm(`¿Estás seguro de que deseas eliminar el reporte de "${name || 'esta mascota'}"?`);
    if (!confirmFirst) return;

    const confirmSecond = window.confirm("⚠️ Esta acción es permanente y no se puede deshacer. ¿Confirmar eliminación?");
    if (!confirmSecond) return;

    try {
      // Llamada a tu API (ajusta la ruta si es necesario)
      await api.delete(`/pets/${id}`);
      
      // Actualizamos el estado local para que desaparezca de la vista de inmediato
      setMyPets(prev => prev.filter(p => p.id !== id));
      alert("✅ Reporte eliminado correctamente.");
    } catch (err) {
      console.error("Error al eliminar:", err);
      alert("No se pudo eliminar el reporte. Inténtalo de nuevo.");
    }
  };

  const formatFullDate = (dateStr) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(date);
  };

  if (loading) return <div className="loading-profile">Sincronizando bitácora personal...</div>;

  return (
    <div className="profile-page">
      <section className="profile-header">
        <div className="container">
          <h1>Mi Historial de Reportes</h1>
          <p>Control total sobre tus <strong>{myPets.length}</strong> publicaciones.</p>
        </div>
      </section>

      <section className="container profile-content">
        <div className="profile-filters">
          <div className="search-box">
            <input 
              type="text" 
              placeholder="🔍 Buscar por nombre o ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="filter-input"
            />
          </div>
          <div className="status-pills">
            <button className={`pill ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>Todos</button>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <button key={key} className={`pill ${statusFilter === key ? 'active' : ''}`} onClick={() => setStatusFilter(key)}>{label}</button>
            ))}
          </div>
        </div>

        {currentPets.length === 0 ? (
          <div className="empty-history">
            <span style={{fontSize: '50px'}}>🔎</span>
            <p>No se encontraron reportes en esta sección.</p>
          </div>
        ) : (
          <>
            <div className="history-list">
              {currentPets.map(pet => (
                <div key={pet.id} className="history-item-card animation-fade-in">
                  <div className="item-img-wrap">
                    <img src={pet.image_url ? `http://localhost:4000${pet.image_url}` : 'https://placehold.co/140'} alt={pet.name} />
                    <span className={`badge-status ${pet.status}`}>{STATUS_LABELS[pet.status] || pet.status}</span>
                  </div>
                  <div className="item-details">
                    <div className="item-main-info">
                      <h3>{pet.name || 'Sin nombre'}</h3>
                      <span className="item-id">ID: #{pet.id}</span>
                    </div>
                    <div className="item-meta">
                      <p>📅 <strong>Fecha:</strong> {formatFullDate(pet.created_at)}</p>
                      <p>📍 <strong>Lugar:</strong> {pet.departamento}, {pet.location_name}</p>
                      {pet.description && <p className="item-desc">📝 <em>"{pet.description}"</em></p>}
                    </div>
                  </div>
                  <div className="item-actions">
                     <span className="status-indicator">● Activo</span>
                     <button 
                  className="btn-delete-history"
                  onClick={() => handleDelete(pet.id, pet.name)}
                  title="Eliminar este reporte"
                >
                  🗑️ Eliminar
                </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ── NAVEGACIÓN DE PÁGINAS ── */}
            {totalPages > 1 && (
              <div className="pagination-wrapper">
                <button 
                  className="pagination-btn" 
                  disabled={currentPage === 1} 
                  onClick={() => setCurrentPage(prev => prev - 1)}
                >
                  Anterior
                </button>
                
                <div className="page-numbers">
                  {[...Array(totalPages)].map((_, i) => (
                    <button 
                      key={i} 
                      className={`page-num ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button 
                  className="pagination-btn" 
                  disabled={currentPage === totalPages} 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}