import { useState, useEffect, useCallback } from 'react';
import { petsService } from '../services/petsService';

export function usePets(initialParams = {}) {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Usamos una función que NO dependa de 'params' externos en su definición de useCallback
  const fetchPets = useCallback(async (searchParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await petsService.getAll(searchParams);
      setPets(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar mascotas.');
    } finally {
      setLoading(false);
    }
  }, []); // El array vacío aquí es CLAVE: la función nunca cambia de identidad

  // 2. Solo disparamos la carga inicial o cuando cambien los parámetros
  // Convertimos el objeto a String para que React sepa si realmente cambió el contenido
  const paramsKey = JSON.stringify(initialParams);

  useEffect(() => {
    fetchPets(initialParams);
  }, [paramsKey, fetchPets]);

  return { 
    pets, 
    loading, 
    error, 
    refetch: () => fetchPets(initialParams) 
  };
}