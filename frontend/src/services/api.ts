import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 30000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('defensa_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('defensa_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
};

export const agentsApi = {
  getAll: () => api.get('/agents'),
  getById: (id: string) => api.get(`/agents/${id}`),
  getStats: () => api.get('/agents/stats/overview'),
  getTasks: (id: string) => api.get(`/agents/${id}/tasks`),
  submitTask: (id: string, data: Record<string, unknown>) => api.post(`/agents/${id}/task`, data),
};

export const missionsApi = {
  getAll: (params?: Record<string, string>) => api.get('/missions', { params }),
  getById: (id: string) => api.get(`/missions/${id}`),
  create: (data: Record<string, unknown>) => api.post('/missions', data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/missions/${id}`, data),
  triggerWorkflow: (id: string) => api.post(`/missions/${id}/trigger-workflow`),
};

export const alertsApi = {
  getAll: (params?: Record<string, string>) => api.get('/alerts', { params }),
  getById: (id: string) => api.get(`/alerts/${id}`),
  create: (data: Record<string, unknown>) => api.post('/alerts', data),
  acknowledge: (id: string) => api.patch(`/alerts/${id}/acknowledge`),
  resolve: (id: string) => api.patch(`/alerts/${id}/resolve`),
  simulateLogistics: () => api.post('/alerts/simulate/logistics'),
};

export const tasksApi = {
  getAll: (params?: Record<string, string>) => api.get('/tasks', { params }),
  getById: (id: string) => api.get(`/tasks/${id}`),
  getReasoning: (id: string) => api.get(`/tasks/${id}/reasoning`),
};

export const reportsApi = {
  getAll: () => api.get('/reports'),
  getById: (id: string) => api.get(`/reports/${id}`),
  approve: (id: string) => api.patch(`/reports/${id}/approve`),
};

export const logsApi = {
  getAll: (params?: Record<string, string | number>) => api.get('/logs', { params }),
  getByAgent: (agentId: string) => api.get(`/logs/agent/${agentId}`),
  getByMission: (missionId: string) => api.get(`/logs/mission/${missionId}`),
};

export const recommendationsApi = {
  getAll: (params?: Record<string, string>) => api.get('/recommendations', { params }),
  getById: (id: string) => api.get(`/recommendations/${id}`),
  approve: (id: string) => api.post(`/recommendations/${id}/approve`),
  reject: (id: string) => api.post(`/recommendations/${id}/reject`),
  implement: (id: string) => api.post(`/recommendations/${id}/implement`),
};

export default api;
