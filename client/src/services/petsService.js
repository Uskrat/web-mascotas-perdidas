import api from './api';

export const petsService = {
  getAll:   (params) => api.get('/pets', { params }),
  getById:  (id)     => api.get(`/pets/${id}`),
  create:   (data)   => api.post('/pets', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:   (id, data) => api.put(`/pets/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove:   (id)     => api.delete(`/pets/${id}`),
};
