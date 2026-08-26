import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 60000, // 60s para chamadas ao Claude
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: injeta JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nutriplan_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: trata erros globais
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const msg = error.response?.data?.error || 'Erro de conexão com o servidor';

    if (error.response?.status === 401) {
      localStorage.removeItem('nutriplan_token');
      localStorage.removeItem('nutriplan_user');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (error.response?.status !== 422) {
      toast.error(msg);
    }

    return Promise.reject(error);
  },
);

export default api;

// ── Auth ───────────────────────────────────────────────────────
export const authApi = {
  registrar: (data: { nome: string; email: string; senha: string; crn?: string }) =>
    api.post('/auth/registrar', data),
  login: (data: { email: string; senha: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── Paciente ───────────────────────────────────────────────────
export const pacienteApi = {
  criar: (data: object) => api.post('/paciente', data),
  listar: () => api.get('/paciente'),
  buscar: (id: string) => api.get(`/paciente/${id}`),
  atualizar: (id: string, data: object) => api.put(`/paciente/${id}`, data),
  desativar: (id: string) => api.delete(`/paciente/${id}`),
  exportar: (id: string) => api.get(`/paciente/${id}/exportar`),
  excluirDefinitivo: (id: string) => api.delete(`/paciente/${id}/excluir-definitivo`),
};

// ── Meta ───────────────────────────────────────────────────────
export const metaApi = {
  criar: (data: object) => api.post('/metas', data),
  listarPorPaciente: (pacienteId: string) => api.get(`/metas/paciente/${pacienteId}`),
  buscar: (id: string) => api.get(`/metas/${id}`),
  atualizar: (id: string, data: object) => api.put(`/metas/${id}`, data),
};

// ── Alimentos ──────────────────────────────────────────────────
export const alimentoApi = {
  salvar: (data: object) => api.post('/alimentos', data),
  listar: (planoId: string) => api.get(`/alimentos/${planoId}`),
};

// ── Alimentos TACO ─────────────────────────────────────────────
export const alimentoTacoApi = {
  buscar: (params?: { search?: string; categoria?: string }) =>
    api.get('/alimentos-taco', { params }),
};

// ── Dieta ──────────────────────────────────────────────────────
export const dietaApi = {
  gerar: (data: object) => api.post('/dieta', data),
  buscar: (id: string) => api.get(`/dieta/${id}`),
  listarPorPaciente: (pacienteId: string) => api.get(`/dieta/paciente/${pacienteId}`),
};

// ── Exportar ───────────────────────────────────────────────────
export const exportarApi = {
  pdf: async (planoId: string): Promise<void> => {
    const res = await api.get(`/exportar/pdf/${planoId}`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutriplan_${planoId}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  },
};
