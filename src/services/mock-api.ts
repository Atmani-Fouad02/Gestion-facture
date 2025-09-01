// Mock API pour tester l'authentification sans API réelle
// Utilisez cette API simulée pendant le développement local

// Interface pour l'utilisateur
export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
}

// Interface pour la réponse d'authentification
export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}

// Interface pour la vérification d'authentification
export interface AuthCheckResponse {
  authenticated: boolean;
  user: Omit<User, 'password'>;
}

// Utilisateurs de test
const USERS: User[] = [
  {
    id: 1,
    name: "Fouad Atmani",
    email: "faoud@gmail.com",
    password: "12"
  },
  {
    id: 2,
    name: "Aziza Dahmani",
    email: "aziza@gmail.com",
    password: "13"
  },
  {
    id: 2,
    name: "Moussa Gbamou",
    email: "moussa@gmail.com",
    password: "moussa1234"
  }
];

// Simuler le délai réseau
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API Service
export default class MockApiService {
  isInitialized: boolean;
  token: string | null;
  currentUser: Omit<User, 'password'> | null;

  constructor() {
    this.isInitialized = false;
    this.token = localStorage.getItem('auth_token');
    const userJson = localStorage.getItem('user');
    this.currentUser = userJson ? JSON.parse(userJson) : null;
    
    // Initialiser la session si un token existe
    if (this.token) {
      this.isInitialized = true;
    }
  }

  // Simuler le login
  async login(email: string, password: string): Promise<AuthResponse> {
    await delay(800); // Simuler latence réseau
    
    const user = USERS.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('Identifiants invalides');
    }
    
    // Créer un faux token JWT
    const token = `mock_jwt_token_${Date.now()}_${user.id}`;
    
    // Stocker les informations de session
    localStorage.setItem('auth_token', token);
    
    const userInfo = {
      id: user.id,
      name: user.name,
      email: user.email
    };
    
    localStorage.setItem('user', JSON.stringify(userInfo));
    
    this.token = token;
    this.currentUser = userInfo;
    this.isInitialized = true;
    
    return {
      token,
      user: userInfo
    };
  }

  // Vérifier si l'utilisateur est authentifié
  async checkAuth(): Promise<AuthCheckResponse> {
    await delay(300);
    
    if (!this.token) {
      throw new Error('Non authentifié');
    }
    
    if (!this.currentUser) {
      throw new Error('Utilisateur non trouvé');
    }
    
    return {
      authenticated: true,
      user: this.currentUser
    };
  }

  // Déconnexion
  async logout(): Promise<{ success: boolean }> {
    await delay(300);
    
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    
    this.token = null;
    this.currentUser = null;
    this.isInitialized = false;
    
    return { success: true };
  }

  // Ajouter token aux headers
  getAuthHeaders(): Record<string, string> {
    return this.token ? {
      'Authorization': `Bearer ${this.token}`
    } : {};
  }
}

// Créer et exporter une instance
export const mockApiService = new MockApiService(); 