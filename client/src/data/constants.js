export const RAZAS = {
  perro: ['Labrador', 'Poodle', 'Golden Retriever', 'Pastor Alemán', 'Chihuahua', 'Pitbull', 'Bulldog', 'Mestizo', 'Otro'],
  gato: ['Siamés', 'Persa', 'Bengala', 'Maine Coon', 'Ragdoll', 'Común Europeo', 'Otro'],
  ave: ['Canario', 'Perico', 'Loro', 'Cacatúa', 'Otro'],
  conejo: ['Cabeza de León', 'Enano', 'California', 'Otro'],
  otro: ['Desconocida'] // Para mantener la consistencia cuando eligen "Otro"
};

export const COLORES = [
  'Blanco', 'Negro', 'Marrón / Café', 'Gris', 
  'Canela / Crema', 'Manchado', 'Atigrado / Rayado', 'Naranja'
];

export const PERU_UBICACIONES = {
  "Lambayeque": ["Chiclayo", "Lambayeque", "Ferreñafe"],
  "Lima": ["Lima", "Callao", "Cañete", "Huaral", "Huacho"],
  "La Libertad": ["Trujillo", "Ascope", "Chepén", "Pacasmayo"],
  "Piura": ["Piura", "Sullana", "Talara", "Paita"],
  "Arequipa": ["Arequipa", "Camaná", "Islay"],
  "Cusco": ["Cusco", "Urubamba", "Calca"]
};

export const DEPARTAMENTOS = Object.keys(PERU_UBICACIONES);