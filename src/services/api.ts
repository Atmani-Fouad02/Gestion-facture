import axios from 'axios';
import { mockApiService } from './mock-api';

// Utiliser les variables d'environnement de Vite
const API_URL = import.meta.env.VITE_API_URL || 'https://api.yonetwork.ma';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

// Créer une instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour ajouter le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  response => response,
  error => {
    // Rediriger vers la page de connexion si le token est expiré (401)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Services API
export const authService = {
  // Service d'authentification
  login: async (email: string, password: string) => {
    if (USE_MOCK_API) {
      return mockApiService.login(email, password);
    }
    
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    
    // Stocker le token dans localStorage
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  },
  
  // Vérifier si l'utilisateur est authentifié
  checkAuth: async () => {
    if (USE_MOCK_API) {
      return mockApiService.checkAuth();
    }
    
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  // Déconnexion
  logout: () => {
    if (USE_MOCK_API) {
      return mockApiService.logout();
    }
    
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    return { success: true };
  },
  
  // Récupérer l'utilisateur courant depuis le localStorage
  getCurrentUser: () => {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  },
  
  // Vérifier si un token existe dans le localStorage
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  }
};

// Services pour les factures
export const invoiceService = {
  getAll: async () => {
    const response = await api.get('/invoices');
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },
  
  create: async (invoiceData: any) => {
    const response = await api.post('/invoices', invoiceData);
    return response.data;
  },
  
  update: async (id: string, invoiceData: any) => {
    const response = await api.put(`/invoices/${id}`, invoiceData);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/invoices/${id}`);
    return response.data;
  }
};

export default api; 