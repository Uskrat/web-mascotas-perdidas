import { useEffect, useState } from 'react';
import api from '../../services/api'; // Asegúrate de que la ruta a tu api sea correcta
import { petsService } from '../../services/petsService';
import { RAZAS, COLORES, PERU_UBICACIONES } from '../../data/constants'; 
import { useAuth } from '../../hooks/useAuth'; 
import './ReportLostModal.css';

const STEPS = ['Información básica', 'Detalles', 'Ubicación y contacto'];

const INITIAL = {
  status: 'lost', 
  animal_type: '', 
  name: '', 
  breed: '', 
  color: '',
  description: '', 
  special_notes: '', 
  contact_info: '', 
  location_id: '',
  departamento: '', 
  location_name: '', 
  lat: '', 
  lng: '', 
  image: null,
};

export default function ReportLostModal({ onClose, onCreated }) {
  const { user } = useAuth(); 
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // --- NUEVOS ESTADOS PARA SEDES ---
  const [availableLocations, setAvailableLocations] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);

  const isShelterStaff = user?.shelter_id != null;
  const isInstitutional = isShelterStaff && (form.status === 'adoption' || form.status === 'sighted');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Cargar sedes si es trabajador de refugio
  useEffect(() => {
    if (isShelterStaff && user.shelter_id) {
      api.get(`/shelters/${user.shelter_id}/locations`)
        .then(res => setAvailableLocations(res.data))
        .catch(err => console.error("Error cargando sedes:", err));
    }
  }, [isShelterStaff, user.shelter_id]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    set('image', file);
    setPreview(URL.createObjectURL(file));
  };

  const validateStep = () => {
    if (step === 0) {
      if (!form.animal_type) { setError('Selecciona el tipo de animal.'); return false; }
      if (!form.status) { setError('Selecciona el estado.'); return false; }
    }
    if (step === 1) {
      if (!form.color) { setError('Selecciona un color predominante.'); return false; }
    }
    if (step === 2) {
      if (isInstitutional) {
    // CAMBIO AQUÍ: Antes miraba selectedLocations.length
    if (!form.location_id) { 
      setError('Debes seleccionar la sede donde se encuentra la mascota.'); 
      return false; 
    }
      } else {
        if (!form.departamento || !form.location_name) { 
          setError('La ubicación (Departamento y Ciudad) es obligatoria.'); 
          return false; 
        }
        if (!form.contact_info) { 
          setError('Ingresa un número de contacto.'); 
          return false; 
        }
      }
    }
    setError('');
    return true;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => { setError(''); setStep(s => s - 1); };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    setError('');

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'image' && v) fd.append('image', v);
        else if (v !== '' && v !== null) fd.append(k, v);
      });

      if (isInstitutional) {
  fd.append('shelter_id', user.shelter_id);
  // CAMBIO AQUÍ: Mandamos el ID directamente
  fd.append('location_id', form.location_id); 
}
      
      await petsService.create(fd);
      setDone(true);
      if (onCreated) onCreated();
    } catch (err) {
      setError('Error al publicar el reporte.');
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box success-state">
        <div className="success-icon">🎉</div>
        <h2 className="modal-title">¡Reporte Publicado!</h2>
        <p className="success-text">
          {isInstitutional 
            ? 'La mascota se ha registrado y vinculado a las sedes seleccionadas.' 
            : 'Tu reporte ya es visible para toda la comunidad. ¡Gracias por ayudar!'}
        </p>
        <button className="btn btn-primary btn-lg full-width" onClick={onClose}>Entendido</button>
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box animation-slide-up">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Publicar Mascota</h2>
            <p className="modal-subtitle">Paso {step + 1} de 3: {STEPS[step]}</p>
          </div>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <div className="progress-container">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`progress-bar ${i <= step ? 'active' : ''}`} />
          ))}
        </div>

        <div className="modal-body">
          {/* PASOS 0 Y 1 SE MANTIENEN IGUAL... */}
          {step === 0 && (
            <div className="form-column">
              <div className="form-group">
                <label>¿Cuál es el objetivo? <span className="required">*</span></label>
                <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="lost">Busco a mi mascota (Perdido)</option>
                  <option value="sighted">La vi en la calle (Avistado)</option>
                  <option value="adoption">Dar en adopción</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tipo de animal <span className="required">*</span></label>
                <select className="form-select" value={form.animal_type} onChange={e => { set('animal_type', e.target.value); set('breed', ''); }}>
                  <option value="">Seleccionar...</option>
                  {Object.keys(RAZAS).map(esp => (
                    <option key={esp} value={esp}>{esp.charAt(0).toUpperCase() + esp.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Nombre de la mascota</label>
                <input className="form-input" placeholder="Ej: Firulais" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Foto de la mascota</label>
                <div className="image-upload-wrapper">
                  {preview && <img src={preview} alt="preview" className="image-preview" />}
                  <label className="btn-upload-custom">
                    {preview ? '🔄 Cambiar Imagen' : '📷 Subir Foto'}
                    <input type="file" accept="image/*" hidden onChange={handleImage} />
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="form-column">
              <div className="form-group">
                <label>Raza</label>
                <input list="razas-list" className="form-input" value={form.breed} onChange={e => set('breed', e.target.value)} disabled={!form.animal_type} />
                <datalist id="razas-list">
                  {RAZAS[form.animal_type]?.map(r => <option key={r} value={r} />)}
                </datalist>
              </div>
              <div className="form-group">
                <label>Color predominante <span className="required">*</span></label>
                <select className="form-select" value={form.color} onChange={e => set('color', e.target.value)}>
                  <option value="">Seleccionar...</option>
                  {COLORES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Descripción y señas particulares</label>
                <textarea className="form-textarea" rows="4" value={form.description} onChange={e => set('description', e.target.value)} />
              </div>
            </div>
          )}

          {/* ── PASO 2: UBICACIÓN (CORREGIDO) ── */}
          {step === 2 && (
  <div className="form-column animation-fade-in">
    {isInstitutional ? (
      /* 🏢 FLUJO PARA REFUGIOS/STAFF */
      <div className="institutional-location-selector">
        <div className="shelter-info-box" style={{ 
          background: '#eef2ff', 
          padding: '15px', 
          borderRadius: '12px', 
          marginBottom: '20px',
          border: '1px solid #c7d2fe',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '24px' }}>🏢</span>
          <div>
            <h4 style={{ margin: 0, color: '#3730a3', fontSize: '15px' }}>Ubicación Institucional</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#4338ca' }}>
              Selecciona en qué sedes de <strong>{user.shelter_name || 'tu refugio'}</strong> está disponible:
            </p>
          </div>
        </div>

        {availableLocations.length > 0 ? (
          <div className="checkbox-grid-modal" style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr', 
            gap: '10px',
            maxHeight: '250px',
            overflowY: 'auto',
            padding: '4px'
          }}>
            {availableLocations.map((loc) => (
  <label key={loc.id} className={`radio-item-modal ${form.location_id === loc.id ? 'selected' : ''}`}>
    <input 
      type="radio" 
      name="shelter_location" // El mismo nombre para que solo se pueda marcar uno
      value={loc.id}
      checked={form.location_id === loc.id}
      onChange={() => set('location_id', loc.id)} // Guardamos el ID único
    />
    <div className="loc-text">
      <strong>{loc.location_name}</strong>
      <small>{loc.address}</small>
    </div>
  </label>
))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px', background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
            <p style={{ color: '#b91c1c', fontSize: '13px', margin: 0 }}>
              ⚠️ No tienes sedes registradas. Ve al Panel de Admin para agregar sucursales a tu refugio.
            </p>
          </div>
        )}
      </div>
    ) : (
      /* 👤 FLUJO PARA USUARIOS NORMALES */
      <div className="citizen-location-selector">
        <div className="form-group">
          <label>Departamento <span className="required">*</span></label>
          <select 
            className="form-select" 
            value={form.departamento} 
            onChange={e => { set('departamento', e.target.value); set('location_name', ''); }}
          >
            <option value="">Seleccionar departamento...</option>
            {Object.keys(PERU_UBICACIONES).map(dep => <option key={dep} value={dep}>{dep}</option>)}
          </select>
        </div>

        <div className="form-group" style={{ marginTop: '15px' }}>
          <label>Ciudad / Provincia <span className="required">*</span></label>
          <select 
            className="form-select" 
            value={form.location_name} 
            onChange={e => set('location_name', e.target.value)} 
            disabled={!form.departamento}
          >
            <option value="">Seleccionar ciudad...</option>
            {form.departamento && PERU_UBICACIONES[form.departamento].map(prov => (
              <option key={prov} value={prov}>{prov}</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ marginTop: '15px' }}>
          <label>WhatsApp o Celular de contacto <span className="required">*</span></label>
          <input 
            className="form-input" 
            type="tel"
            placeholder="Ej: 987654321" 
            value={form.contact_info} 
            onChange={e => set('contact_info', e.target.value)} 
          />
          <small style={{ color: '#64748b', fontSize: '11px' }}>Este número será público para que te contacten si encuentran a la mascota.</small>
        </div>
      </div>
    )}
  </div>
)}
        </div>

        {error && <div className="error-message-modal">⚠️ {error}</div>}

        <div className="modal-footer">
          {step > 0 && <button className="btn btn-ghost" onClick={back}>Atrás</button>}
          <button className="btn btn-primary" onClick={step === 2 ? handleSubmit : next} disabled={loading}>
            {loading ? 'Publicando...' : step === 2 ? 'Finalizar Reporte' : 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  );
}