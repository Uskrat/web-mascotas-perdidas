import { useEffect, useState } from 'react';
import api from '../services/api';
import PetFilters from '../components/pets/PetFilters'; 
import { DEPARTAMENTOS, PERU_UBICACIONES } from '../data/constants'; 
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import './AdminDashboard.css';

const STATUS_LABELS = {
  lost: 'Perdido',
  found: '¡En Casa!',
  adoption: 'En adopción',
  sighted: 'Avistado'
};

export default function AdminDashboardPage() {
  // ── ESTADOS DE NAVEGACIÓN ──────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('pets'); // pets, shelters, users

  // ── ESTADOS PARA MASCOTAS ───────────────────────────────────────────
  const [pets, setPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePetFilters, setActivePetFilters] = useState({});

  // ── ESTADOS PARA GESTIÓN (REFUGIOS Y TRABAJADORES) ──────────────────
  const [shelters, setShelters] = useState([]);
  const [filteredShelters, setFilteredShelters] = useState([]);
  const [shelterSearch, setShelterSearch] = useState('');
  
  const [users, setUsers] = useState([]); // Todos los usuarios del sistema
  const [userRoleFilter, setUserRoleFilter] = useState('all'); // all, staff, user

  const [showShelterForm, setShowShelterForm] = useState(false);
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  
  // Estados de formularios
  const [shelterForm, setShelterForm] = useState({ 
  name: '', departamento: '', location_name: '', address: '', contact_phone: '', image: null, 
  description: ''
});
  const [shelterPreview, setShelterPreview] = useState(null);
  
  const [workerForm, setWorkerForm] = useState({ 
    name: '', email: '', password: '', role: 'shelter_worker', shelter_id: '' 
  });

  const [showLocationForm, setShowLocationForm] = useState(false);
  const [selectedShelter, setSelectedShelter] = useState(null);
  const [locationForm, setLocationForm] = useState({
  departamento: '', location_name: '', address: '', contact_phone: ''
});

const [editingShelter, setEditingShelter] = useState(null);
const [editingUser, setEditingUser] = useState(null);

const [availableLocations, setAvailableLocations] = useState([]);
const [selectedLocations, setSelectedLocations] = useState([]);



  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Cargamos mascotas y refugios primero
      const [resPets, resShelters] = await Promise.all([
        api.get('/pets'),
        api.get('/shelters')
      ]);
      
      setPets(resPets.data);
      setFilteredPets(resPets.data);
      setShelters(resShelters.data);
      setFilteredShelters(resShelters.data);

      // Intentamos cargar usuarios por separado para que si falla el 404/500
      // no rompa la carga de las mascotas y refugios
      try {
        const resUsers = await api.get('/auth/all-users');
        setUsers(resUsers.data);
      } catch (uErr) {
        console.warn("Ruta de usuarios no disponible aún");
      }

    } catch (err) {
      console.error("Error cargando datos maestros:", err);
      alert("Error al conectar con el servidor. Revisa la terminal del backend.");
    } finally {
      setLoading(false);
    }
  };

  // ── LÓGICA DE FILTRADO DE MASCOTAS ──────────────────────────────────
  useEffect(() => {
    let result = pets;

    if (activePetFilters.name) {
      result = result.filter(p => 
        p.name?.toLowerCase().includes(activePetFilters.name.toLowerCase()) || 
        p.id.toString().includes(activePetFilters.name)
      );
    }
    if (activePetFilters.animal_type) {
      result = result.filter(p => {
        const type = p.animal_type?.toLowerCase();
        if (activePetFilters.animal_type === 'perro') return type === 'perro' || type === 'dog';
        if (activePetFilters.animal_type === 'gato') return type === 'gato' || type === 'cat';
        return type === activePetFilters.animal_type;
      });
    }
    if (activePetFilters.breed) {
      result = result.filter(p => p.breed?.toLowerCase().includes(activePetFilters.breed.toLowerCase()));
    }
    if (activePetFilters.color) {
      result = result.filter(p => p.color === activePetFilters.color);
    }
    if (activePetFilters.departamento) {
      result = result.filter(p => p.departamento === activePetFilters.departamento);
    }
    if (activePetFilters.location_name) {
      result = result.filter(p => p.location_name === activePetFilters.location_name);
    }
    if (activePetFilters.status) {
      result = result.filter(p => p.status === activePetFilters.status);
    }

    setFilteredPets(result);
  }, [activePetFilters, pets]);

  // ── LÓGICA DE FILTRADO DE REFUGIOS ──────────────────────────────────
  useEffect(() => {
    const result = shelters.filter(s => 
      s.name.toLowerCase().includes(shelterSearch.toLowerCase()) ||
      s.departamento?.toLowerCase().includes(shelterSearch.toLowerCase())
    );
    setFilteredShelters(result);
  }, [shelterSearch, shelters]);

  // ── PETICIONES API ──────────────────────────────────────────────────
  const fetchPets = async () => {
    try {
      const res = await api.get('/pets');
      setPets(res.data);
      setFilteredPets(res.data);
    } catch (err) { console.error("Error mascotas:", err); }
  };

  const fetchShelters = async () => {
    try {
      const res = await api.get('/shelters');
      setShelters(res.data);
      setFilteredShelters(res.data);
    } catch (err) { console.error("Error refugios:", err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/all-users');
      setUsers(res.data);
    } catch (err) { console.error("Error usuarios:", err); }
  };


const handleDeleteLocation = async (locationId) => {
  if (window.confirm("¿Estás seguro de eliminar esta sede?")) {
    try {
      // Llamamos a la ruta de eliminar sede que creamos en el backend
      await api.delete(`/shelters/locations/${locationId}`);
      alert("✅ Sede eliminada");
      
      // IMPORTANTE: Recargar los datos para que desaparezca de la lista visualmente
      loadData(); 
      
      // Opcional: Cerrar el formulario si quieres que el usuario vea el cambio en la tabla
      // setEditingShelter(null);
      // setShowShelterForm(false);
    } catch (err) {
      alert("Error al eliminar la sede");
    }
  }
};

  useAutoRefresh(fetchPets);

  // ── HANDLERS DE ELIMINACIÓN ────────────────────────────────────────
  const handleDeleteItem = async (type, id, name) => {
    if (window.confirm(`¿Estás seguro de eliminar a ${name}? Esta acción es permanente.`)) {
      try {
        if (type === 'pet') await api.delete(`/pets/${id}`);
        if (type === 'shelter') await api.delete(`/shelters/${id}`);
        if (type === 'user') await api.delete(`/auth/users/${id}`);
        
        alert("✅ Eliminado correctamente");
        loadData(); // Recargar todo
      } catch (err) {
        alert("Error al eliminar el registro.");
      }
    }
  };

  // --- EDICIÓN DE REFUGIOS ---
const handleUpdateShelter = async (e) => {
  e.preventDefault();
  try {
    const formData = new FormData();
    formData.append('name', shelterForm.name);
    formData.append('description', shelterForm.description);
    formData.append('contact_phone', shelterForm.contact_phone);
    formData.append('address', shelterForm.address);
    if (shelterForm.image) formData.append('image', shelterForm.image);

    await api.put(`/shelters/${editingShelter.id}`, formData);
    alert("✅ Refugio actualizado");
    setEditingShelter(null);
    setShowShelterForm(false);
    setShelterForm({ name: '', departamento: '', location_name: '', address: '', contact_phone: '', image: null, description: '' });
    fetchShelters();
  } catch (err) { alert("Error al actualizar refugio"); }
};

// --- EDICIÓN DE USUARIOS / STAFF ---
const handleUpdateUser = async (e) => {
  e.preventDefault();
  try {
    // Solo enviamos nombre, rol y shelter_id (la contraseña no se suele editar aquí por seguridad)
    await api.put(`/auth/users/${editingUser.id}`, {
      name: workerForm.name,
      role: workerForm.role,
      shelter_id: workerForm.shelter_id
    });
    alert("✅ Usuario actualizado");
    setEditingUser(null);
    setShowWorkerForm(false);
    setWorkerForm({ name: '', email: '', password: '', role: 'shelter_worker', shelter_id: '' });
    fetchUsers();
  } catch (err) { alert("Error al actualizar usuario"); }
};
  const handleAddLocation = async (e) => {
  e.preventDefault();
  try {
    await api.post(`/shelters/${selectedShelter.id}/locations`, locationForm);
    alert("📍 Sede añadida con éxito");
    setShowLocationForm(false);
    setLocationForm({ departamento: '', location_name: '', address: '', contact_phone: '' });
    loadData(); // Recargamos para que aparezca en el Home
  } catch (err) {
    alert("Error al añadir sede");
  }
};

  // ── HANDLERS DE FORMULARIO ─────────────────────────────────────────
  const handleShelterImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setShelterForm({ ...shelterForm, image: file });
      setShelterPreview(URL.createObjectURL(file));
    }
  };

  const handleShelterChange = async (shelterId) => {
  setWorkerForm(prev => ({ ...prev, shelter_id: shelterId }));
  setSelectedLocations([]); // Limpiar selección previa
  
  if (shelterId) {
    try {
      const response = await api.get(`/shelters/${shelterId}/locations`);
      setAvailableLocations(response.data);
    } catch (err) {
      setAvailableLocations([]);
    }
  } else {
    setAvailableLocations([]);
  }
};

  const handleCreateShelter = async (e) => {
  e.preventDefault();
  try {
    const formData = new FormData();
    formData.append('name', shelterForm.name);
    formData.append('contact_phone', shelterForm.contact_phone);
    formData.append('description', shelterForm.description);
    if (shelterForm.image) formData.append('image', shelterForm.image);

    // Nota: Ya no hacemos append de departamento ni location_name
    await api.post('/shelters', formData);
    
    alert("✅ Organización creada. Ahora añade sus sedes desde la tabla.");
    fetchShelters();
    closeAllForms(); // Usando la función de limpieza que creamos antes
  } catch (err) { 
    alert("Error al crear el refugio central."); 
  }
};

  const handleCreateWorker = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/create-worker', workerForm);
      alert("✅ Trabajador creado con éxito");
      fetchUsers();
      setWorkerForm({ name: '', email: '', password: '', role: 'shelter_worker', shelter_id: '' });
      setShowWorkerForm(false);
    } catch (err) { alert(err.response?.data?.message || "Error al crear trabajador"); }
  };

  if (loading) return <div className="container" style={{padding: '100px 0', textAlign: 'center'}}>Cargando infraestructura del sistema...</div>;

  // Función para limpiar todo y cerrar formularios
const closeAllForms = () => {
  setShowShelterForm(false);
  setShowWorkerForm(false);
  setShowLocationForm(false);
  setEditingShelter(null);
  setEditingUser(null);
  setShelterPreview(null);
  setAvailableLocations([]); // Muy importante limpiar esto
  setSelectedLocations([]);
  setShelterForm({ name: '', departamento: '', location_name: '', address: '', contact_phone: '', image: null, description: '' });
  setWorkerForm({ name: '', email: '', password: '', role: 'shelter_worker', shelter_id: '' });
};


  return (
    <div className="admin-page">
      <section className="admin-hero">
        <div className="container">
          <p className="hero-eyebrow">Panel Maestro de Control</p>
          <h1 className="hero-title">Gestión de <em>Infraestructura</em></h1>
          <p className="hero-subtitle">Administra refugios, personal y reportes activos del sistema.</p>
          
          <div className="admin-tabs-nav">
            <button className={`btn ${activeTab === 'pets' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('pets')}>🐾 Mascotas</button>
            <button className={`btn ${activeTab === 'shelters' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('shelters')}>🏘️ Refugios</button>
            <button className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveTab('users')}>👥 Usuarios</button>
          </div>
        </div>
      </section>

      <section className="container admin-content">
        
        {/* ── TAB: MASCOTAS ── */}
        {activeTab === 'pets' && (
          <div className="admin-card-table">
            <span className="stat-label">Mostrando <strong>{filteredPets.length}</strong> reportes activos</span>
            <div className="table-header">
              
              <PetFilters onFilter={(filters) => setActivePetFilters(filters)} showStatus={true} />
            </div>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Mascota</th>
                    <th>Especie</th>
                    <th>Estado</th>
                    <th>Ubicación</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPets.map(pet => (
  <tr key={pet.id} className="table-row">
    <td className="pet-info-cell">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <img 
          src={pet.image_url ? `http://localhost:4000${pet.image_url}` : 'https://placehold.co/50'} 
          alt={pet.name} 
          style={{ width: '45px', height: '45px', borderRadius: '8px', objectFit: 'cover' }} 
        />
        <div>
          <div style={{ fontWeight: '700' }}>{pet.name || 'N/A'}</div>
          <small style={{ color: '#64748b' }}>ID: {pet.id}</small>
        </div>
      </div>
    </td>
    <td>{pet.animal_type} <br/> <small>{pet.breed}</small></td>
    <td><span className={`badge-status ${pet.status}`}>{STATUS_LABELS[pet.status] || pet.status}</span></td>
    
    {/* COLUMNA DE UBICACIÓN ADAPTADA */}
    <td>
      <div style={{ fontWeight: '600', color: '#1e293b' }}>
        {/* Prioridad 1: Sede del refugio | Prioridad 2: Ciudad manual usuario | Prioridad 3: Departamento base */}
        {pet.shelter_location_name || pet.location_name || pet.departamento}
      </div>
      {/* Si hay una sede o ciudad específica, mostramos el departamento debajo como referencia técnica */}
      {(pet.shelter_location_name || pet.location_name) && (
        <small style={{ color: '#64748b', display: 'block', fontSize: '11px' }}>
          {pet.departamento}
        </small>
      )}
    </td>

    <td>
      <button onClick={() => handleDeleteItem('pet', pet.id, pet.name)} className="btn-action btn-delete-text">Eliminar</button>
    </td>
  </tr>
))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB: REFUGIOS ── */}
        {activeTab === 'shelters' && (
          <div className="admin-card-table" style={{ padding: '20px' }}>
            <div className="table-controls" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <input 
                className="form-input search-input" 
                placeholder="Buscar refugio..." 
                value={shelterSearch}
                onChange={e => setShelterSearch(e.target.value)}
                style={{ maxWidth: '350px' }}
              />
              <button className="btn btn-primary" onClick={() => {
                setEditingShelter(null);
                setShelterForm({ name: '', departamento: '', location_name: '', address: '', contact_phone: '', image: null, description: '' });
                setShowShelterForm(!showShelterForm);
              }}>
                {showShelterForm ? 'Cerrar Formulario' : '+ Añadir Refugio'}
              </button>
            </div>

            {/* FORMULARIO REFUGIO - VERSIÓN LIMPIA */}
{showShelterForm && (
  <form onSubmit={editingShelter ? handleUpdateShelter : handleCreateShelter} className={`admin-mini-form ${editingShelter ? 'form-editing' : ''}`}>
    <h3 className="form-title">{editingShelter ? `Editando: ${editingShelter.name}` : 'Registrar Nuevo Refugio'}</h3>
    
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '20px' }}>
      <div className="image-upload-preview">
        {shelterPreview ? <img src={shelterPreview} style={{ width: '100px', height: '100px', borderRadius: '12px', objectFit: 'cover' }} /> : <div className="no-img-placeholder">Logo</div>}
        <input type="file" onChange={handleShelterImageChange} style={{ fontSize: '11px', marginTop: '10px' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <input required placeholder="Nombre de la Organización" value={shelterForm.name} onChange={e => setShelterForm({...shelterForm, name: e.target.value})} className="form-input" style={{ gridColumn: 'span 2' }} />
        <input required placeholder="Teléfono Principal" value={shelterForm.contact_phone} onChange={e => setShelterForm({...shelterForm, contact_phone: e.target.value})} className="form-input" style={{ gridColumn: 'span 2' }} />
        
        {/* HEMOS ELIMINADO LOS SELECTS DE DEPARTAMENTO Y PROVINCIA AQUÍ */}

        <textarea placeholder="Descripción general de la organización..." value={shelterForm.description} onChange={e => setShelterForm({...shelterForm, description: e.target.value})} className="form-input" style={{ gridColumn: 'span 2', minHeight: '80px' }} />
      </div>
    </div>

    {/* ── AQUÍ VA LA SECCIÓN DE SEDES (SOLO SI ESTAMOS EDITANDO) ── */}
    {editingShelter && (
      <div className="locations-management" style={{ marginTop: '25px', padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <h4 style={{ fontSize: '14px', marginBottom: '12px', fontWeight: '700' }}>📍 Sedes Vinculadas</h4>
        
        {editingShelter.locations && editingShelter.locations.length > 0 ? (
          <div className="checkbox-grid" style={{ display: 'grid', gap: '10px' }}>
            {editingShelter.locations.map((loc) => (
              <div key={loc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <span style={{ fontSize: '13px' }}><strong>{loc.location_name}</strong> - {loc.address}</span>
                <button 
                  type="button" 
                  onClick={() => handleDeleteLocation(loc.id)} 
                  className="btn-action btn-delete-text" 
                  style={{ padding: '4px 8px', fontSize: '11px' }}
                >
                  Eliminar Sede
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '12px', color: '#64748b' }}>No hay sedes adicionales registradas para este refugio.</p>
        )}
      </div>
    )}

    {/* BOTONES DE ACCIÓN */}
    <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
      <button type="submit" className="btn btn-primary">
        {editingShelter ? 'Guardar Cambios' : 'Crear Refugio'}
      </button>
      {editingShelter && (
        <button type="button" className="btn btn-ghost" onClick={() => { setEditingShelter(null); setShowShelterForm(false); }}>
          Cancelar
        </button>
      )}
    </div>
  </form>
)}

            {/* FORMULARIO SEDE */}
            {showLocationForm && selectedShelter && (
              <div className="admin-mini-form" style={{ borderColor: '#ea580c', background: '#fffaf5' }}>
                <h4 className="form-title">📍 Nueva Sucursal para {selectedShelter.name}</h4>
                <form onSubmit={handleAddLocation} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <select required value={locationForm.departamento} onChange={e => setLocationForm({...locationForm, departamento: e.target.value, location_name: ''})} className="form-select">
                      <option value="">Departamento...</option>
                      {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select required value={locationForm.location_name} onChange={e => setLocationForm({...locationForm, location_name: e.target.value})} disabled={!locationForm.departamento} className="form-select">
                      <option value="">Provincia...</option>
                      {locationForm.departamento && PERU_UBICACIONES[locationForm.departamento].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <input required placeholder="Dirección exacta de la sede" value={locationForm.address} onChange={e => setLocationForm({...locationForm, address: e.target.value})} className="form-input" style={{ gridColumn: 'span 2' }} />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button type="submit" className="btn btn-primary">Registrar Sede</button>
                      <button type="button" className="btn btn-ghost" onClick={() => setShowLocationForm(false)}>Cerrar</button>
                    </div>
                </form>
              </div>
            )}

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Logo</th>
                    <th>Refugio</th>
                    <th>Sedes</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Dentro del tbody de Refugios */}
{filteredShelters.map(s => (
  <tr key={s.id} className="table-row">
    <td>
      <img src={s.image_url ? `http://localhost:4000${s.image_url}` : 'https://placehold.co/40'} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
    </td>
    <td>
      <strong>{s.name}</strong>
      {/* Mostramos el contacto principal del refugio */}
      <br/><small style={{color: '#64748b'}}>{s.contact_phone}</small>
    </td>
    <td>
      {/* Aquí mostramos cuántas sedes reales tiene y no un departamento fijo */}
      <span className="badge-custom" style={{ background: s.locations?.length > 0 ? '#dcfce7' : '#fee2e2', color: s.locations?.length > 0 ? '#15803d' : '#b91c1c' }}>
        {s.locations?.length || 0} Sedes registradas
      </span>
      {s.locations?.length > 0 && (
        <div style={{ fontSize: '10px', marginTop: '4px', color: '#64748b' }}>
          Principal: {s.locations[0].location_name}
        </div>
      )}
    </td>
    <td>
      <div className="btn-group">
        <button className="btn-action btn-edit" onClick={() => { setEditingShelter(s); setShelterForm({...s, image: null}); setShowShelterForm(true); }}>Editar</button>
        <button className="btn-action btn-location" onClick={() => { setSelectedShelter(s); setShowLocationForm(true); }}>+ Sede</button>
        <button onClick={() => handleDeleteItem('shelter', s.id, s.name)} className="btn-action btn-delete-text">Eliminar</button>
      </div>
    </td>
  </tr>
))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
  <div className="admin-card-table" style={{ padding: '20px' }}>
    <div className="user-filter-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div className="admin-tabs-nav" style={{margin: 0, padding: '2px'}}>
        <button className={`btn btn-sm ${userRoleFilter === 'all' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setUserRoleFilter('all')}>Todos</button>
        <button className={`btn btn-sm ${userRoleFilter === 'staff' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setUserRoleFilter('staff')}>Staff</button>
        <button className={`btn btn-sm ${userRoleFilter === 'user' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setUserRoleFilter('user')}>Usuarios</button>
      </div>
      <button className="btn btn-primary" onClick={() => {
        setEditingUser(null);
        setWorkerForm({ name: '', email: '', password: '', role: 'shelter_worker', shelter_id: '' });
        setAvailableLocations([]); // Limpiar sedes al abrir nuevo
        setShowWorkerForm(!showWorkerForm);
      }}>
        {showWorkerForm ? 'Cerrar' : '+ Nuevo Usuario'}
      </button>
    </div>

    {showWorkerForm && (
      <form onSubmit={editingUser ? handleUpdateUser : handleCreateWorker} className={`admin-mini-form ${editingUser ? 'form-editing' : ''}`}>
        <h3 className="form-title">{editingUser ? `Modificando a: ${editingUser.name}` : 'Registrar Nuevo Miembro de Staff'}</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <input required placeholder="Nombre completo" value={workerForm.name} onChange={e => setWorkerForm({...workerForm, name: e.target.value})} className="form-input" />
          <input required type="email" disabled={!!editingUser} placeholder="Email" value={workerForm.email} onChange={e => setWorkerForm({...workerForm, email: e.target.value})} className="form-input" />
          
          {!editingUser && (
            <input required type="password" placeholder="Contraseña" value={workerForm.password} onChange={e => setWorkerForm({...workerForm, password: e.target.value})} className="form-input" />
          )}

          <select required value={workerForm.role} onChange={e => setWorkerForm({...workerForm, role: e.target.value})} className="form-select">
            <option value="user">Ciudadano</option>
            <option value="shelter_worker">Trabajador</option>
            <option value="admin">Administrador</option>
          </select>

          {/* 1. SELECTOR DE REFUGIO CON LÓGICA DINÁMICA */}
          <select 
            value={workerForm.shelter_id} 
            onChange={(e) => handleShelterChange(e.target.value)} // <--- IMPORTANTE: Usamos la función handleShelterChange
            className="form-select" 
            style={{ gridColumn: 'span 2' }}
          >
            <option value="">Sin refugio (Admin Global)</option>
            {shelters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {/* 2. SECCIÓN DE SEDES CON CHECKBOXES (Aparece si el refugio tiene sedes) */}
        {availableLocations.length > 0 && (
          <div className="locations-selection" style={{ marginTop: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <label style={{ fontWeight: '700', fontSize: '13px', display: 'block', marginBottom: '10px' }}>
              📍 Sedes donde estará disponible:
            </label>
            <div className="checkbox-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
              {availableLocations.map((loc) => (
                <label key={loc.id} className="checkbox-item" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    value={loc.id}
                    checked={selectedLocations.includes(loc.id)}
                    onChange={(e) => {
                      const id = parseInt(e.target.value);
                      if (e.target.checked) {
                        setSelectedLocations([...selectedLocations, id]);
                      } else {
                        setSelectedLocations(selectedLocations.filter(item => item !== id));
                      }
                    }}
                  />
                  <span>{loc.location_name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
          <button type="submit" className="btn btn-primary">{editingUser ? 'Actualizar Usuario' : 'Crear Cuenta'}</button>
          {editingUser && <button type="button" className="btn btn-ghost" onClick={() => {setEditingUser(null); setShowWorkerForm(false);}}>Cancelar</button>}
        </div>
      </form>
    )}

    {/* TABLA DE USUARIOS */}
    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Usuario / Email</th>
            <th>Rol</th>
            <th>Refugio</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.filter(u => {
            if (userRoleFilter === 'staff') return u.role === 'admin' || u.role === 'shelter_worker';
            if (userRoleFilter === 'user') return u.role === 'user';
            return true;
          }).map(user => (
            <tr key={user.id} className="table-row">
              <td><strong>{user.name}</strong><br/><small>{user.email}</small></td>
              <td><span className={`badge-role ${user.role}`}>{user.role}</span></td>
              <td>{shelters.find(s => s.id === user.shelter_id)?.name || 'N/A'}</td>
              <td>
                <div className="btn-group">
                  <button className="btn-action btn-edit" onClick={() => {
                    setEditingUser(user);
                    setWorkerForm({ name: user.name, email: user.email, role: user.role, shelter_id: user.shelter_id || '' });
                    handleShelterChange(user.shelter_id); // Cargar sedes al editar
                    setShowWorkerForm(true);
                  }}>Editar</button>
                  <button onClick={() => handleDeleteItem('user', user.id, user.name)} className="btn-action btn-delete-text">Eliminar</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
      </section>
    </div>
  );
}